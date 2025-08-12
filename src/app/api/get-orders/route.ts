import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

interface OrderItem {
  name: string;
  quantity: number;
  amount: number;
}

interface PickupInfo {
  date?: string;
  time?: string;
  displayText?: string;
}

interface Order {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  items: number;
  totalAmount: number;
  currency: string;
  paymentStatus?: string;
  orderStatus: string;
  createdAt: string;
  updatedAt: string;
  stripeSessionId: string;
  itemsDetails?: OrderItem[];
  pickupInfo?: PickupInfo;
}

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
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const summaryOnly = searchParams.get('summary') === 'true';

    // Build query parameters for Stripe
    const queryParams: Stripe.Checkout.SessionListParams = {
      limit: Math.min(limit, 100), // Stripe max is 100
      // Only expand expensive data when needed
      expand: summaryOnly ? [] : ['data.line_items', 'data.customer'],
    };

    // Add date filters if provided
    if (startDate || endDate) {
      queryParams.created = {};
      if (startDate) {
        queryParams.created.gte = Math.floor(new Date(startDate).getTime() / 1000);
      }
      if (endDate) {
        queryParams.created.lte = Math.floor(new Date(endDate).getTime() / 1000);
      }
    }

    // Fetch checkout sessions from Stripe
    const sessions = await stripe.checkout.sessions.list(queryParams);

    // Transform Stripe data to our order format
    const orders = sessions.data
      .filter(session => {
        // Filter by payment status if specified
        if (status && status !== 'all') {
          if (status === 'paid' && session.payment_status !== 'paid') return false;
          if (status === 'unpaid' && session.payment_status !== 'unpaid') return false;
        }
        // Only include completed sessions
        return session.status === 'complete' || session.payment_status === 'paid';
      })
      .map(session => {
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

                 const order: Order = {
          id: session.id,
          orderId: `TH-${session.id.slice(-6).toUpperCase()}`,
          customerName: metadata.customerName || session.customer_details?.name || 'Ukjent kunde',
          customerEmail: session.customer_email || session.customer_details?.email || undefined,
          customerPhone: metadata.customerPhone || session.customer_details?.phone || undefined,
          items: session.line_items?.data?.length || parseInt(metadata.itemCount || '1'),
          totalAmount: session.amount_total ? session.amount_total / 100 : 0,
          currency: session.currency || 'nok',
          paymentStatus: session.payment_status,
          orderStatus: orderStatus,
          createdAt: new Date(session.created * 1000).toISOString(),
          updatedAt: new Date(session.created * 1000).toISOString(),
          stripeSessionId: session.id,
        };

        // Only include expensive data when not in summary mode
        if (!summaryOnly) {
          order.itemsDetails = session.line_items?.data?.map(item => ({
            name: item.description || 'Ukjent vare',
            quantity: item.quantity || 1,
            amount: item.amount_total ? item.amount_total / 100 : 0
          })) || [];
          order.pickupInfo = {
            date: metadata.pickupDate,
            time: metadata.pickupTime,
            displayText: metadata.pickupDisplay,
          };
        }

        return order;
      });

    // Sort by creation date (newest first)
    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Calculate summary statistics
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const todayOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt).toDateString();
      const today = new Date().toDateString();
      return orderDate === today;
    }).length;

    const statusCounts = orders.reduce((acc, order) => {
      acc[order.orderStatus] = (acc[order.orderStatus] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      orders,
      summary: {
        totalOrders,
        totalRevenue,
        todayOrders,
        statusCounts,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      },
    });

  } catch (error: unknown) {
    console.error('Error fetching orders:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch orders', details: errorMessage },
              { status: 500 }
      );
    }
  } 