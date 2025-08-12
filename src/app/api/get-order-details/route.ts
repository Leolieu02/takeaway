import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

interface OrderItem {
  id: string;
  item_name: string;
  item_description: string;
  item_price: number;
  quantity: number;
  special_instructions: string | null;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      );
    }

    console.log('Fetching order details from Supabase for order:', orderId);

    // Fetch the order with all related data from Supabase
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          item_name,
          item_description,
          item_price,
          quantity,
          special_instructions
        )
      `)
      .eq('id', orderId)
      .single();

    if (error) {
      console.error('Error fetching order from Supabase:', error);
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Transform the order data to match the expected format
    const transformedOrder = {
      id: order.id,
      orderId: `TH-${order.id.slice(-6).toUpperCase()}`,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      customerPhone: order.customer_phone,
      items: order.order_items?.length || 0,
      itemsDetails: (order.order_items as OrderItem[])?.map((item) => ({
        name: item.special_instructions 
          ? `${item.item_name}\n${item.special_instructions}`
          : item.item_name,
        quantity: item.quantity,
        amount: item.item_price,
      })) || [],
      totalAmount: order.total_amount,
      currency: 'nok',
      paymentStatus: order.payment_status,
      orderStatus: order.status,
      pickupInfo: {
        displayText: order.notes ? order.notes.replace('Pickup: ', '') : null,
        date: order.estimated_ready_time ? new Date(order.estimated_ready_time).toLocaleDateString() : null,
        time: order.estimated_ready_time ? new Date(order.estimated_ready_time).toLocaleTimeString() : null,
      },
      createdAt: order.created_at,
      updatedAt: order.updated_at,
      stripeSessionId: order.stripe_payment_intent_id || order.id,
    };

    console.log('Order details fetched successfully:', transformedOrder.orderId);

    return NextResponse.json({ order: transformedOrder });

  } catch (error: unknown) {
    console.error('Error in get-order-details:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch order details', details: errorMessage },
      { status: 500 }
    );
  }
} 