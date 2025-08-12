import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-05-28.basil',
});

export async function GET(request: NextRequest) {
  try {
    // Check if Stripe is properly configured
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: 'Stripe is not configured' },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Fetch the specific session with all detailed information
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items', 'line_items.data.price', 'line_items.data.price.product', 'customer']
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const metadata = session.metadata || {};
    
    // Determine order status based on payment and time
    let orderStatus = 'confirmed';
    const sessionTime = new Date(session.created * 1000);
    const now = new Date();
    const timeDiff = now.getTime() - sessionTime.getTime();
    const minutesPassed = Math.floor(timeDiff / (1000 * 60));

    if (session.payment_status === 'paid') {
      if (minutesPassed < 5) {
        orderStatus = 'confirmed';
      } else if (minutesPassed < 20) {
        orderStatus = 'preparing';
      } else if (minutesPassed < 30) {
        orderStatus = 'ready';
      } else {
        orderStatus = 'completed';
      }
    }

    // Data successfully retrieved from Stripe

    const order = {
      id: session.id,
      orderId: `TH-${session.id.slice(-6).toUpperCase()}`,
      customerName: metadata.customerName || session.customer_details?.name || 'Ukjent kunde',
      customerEmail: session.customer_email || session.customer_details?.email,
      customerPhone: metadata.customerPhone || session.customer_details?.phone,
      items: session.line_items?.data?.length || parseInt(metadata.itemCount || '1'),
      itemsDetails: session.line_items?.data?.map(item => {
        // The full customization details are in price.product.description!
        let itemName = item.description || 'Ukjent vare';
        
        // Check if price.product is a full Product object (not DeletedProduct)
        if (item.price?.product && 
            typeof item.price.product === 'object' && 
            'description' in item.price.product &&
            'object' in item.price.product && 
            item.price.product.object === 'product') {
          // Use the product description which contains all the customizations
          itemName = item.price.product.description || 
                    item.description || 
                    item.price.product.name || 
                    'Ukjent vare';
        }
        
        // Successfully extracted customization details from product description

        return {
          name: itemName,
          quantity: item.quantity || 1,
          amount: item.amount_total ? item.amount_total / 100 : 0
        };
      }) || [],
      totalAmount: session.amount_total ? session.amount_total / 100 : 0,
      currency: session.currency || 'nok',
      paymentStatus: session.payment_status,
      orderStatus: orderStatus,
      pickupInfo: {
        date: metadata.pickupDate,
        time: metadata.pickupTime,
        displayText: metadata.pickupDisplay,
      },
      createdAt: new Date(session.created * 1000).toISOString(),
      updatedAt: new Date(session.created * 1000).toISOString(),
      stripeSessionId: session.id,
    };

    return NextResponse.json({ order });

  } catch (error: unknown) {
    console.error('Error fetching individual order:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch order', details: errorMessage },
      { status: 500 }
    );
  }
} 