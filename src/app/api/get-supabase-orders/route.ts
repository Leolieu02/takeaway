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

interface SupabaseOrder {
  id: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  total_amount: number;
  status: string;
  payment_status: string;
  notes: string | null;
  estimated_ready_time: string | null;
  created_at: string;
  updated_at: string;
  stripe_payment_intent_id: string | null;
  order_items: OrderItem[] | null;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const status = searchParams.get('status');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');

    // Build query for orders
    let orderQuery = supabaseAdmin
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
      .order('created_at', { ascending: false })
      .limit(limit);

    // Add filters
    if (status && status !== 'all') {
      orderQuery = orderQuery.eq('status', status);
    }

    if (startDate) {
      orderQuery = orderQuery.gte('created_at', startDate);
    }

    if (endDate) {
      orderQuery = orderQuery.lte('created_at', endDate);
    }

    const { data: orders, error } = await orderQuery;

    if (error) {
      console.error('Error fetching orders from Supabase:', error);
      return NextResponse.json(
        { error: 'Failed to fetch orders' },
        { status: 500 }
      );
    }

    // Transform data to match the expected format
    const transformedOrders = orders?.map((order: SupabaseOrder) => {
      // Calculate order age to determine status if needed
      const orderTime = new Date(order.created_at);
      const now = new Date();
      const minutesPassed = Math.floor((now.getTime() - orderTime.getTime()) / (1000 * 60));

      // Auto-update status based on time if still in early stages
      let currentStatus = order.status;
      if (order.payment_status === 'paid' && order.status === 'confirmed') {
        if (minutesPassed > 30) {
          currentStatus = 'completed';
        } else if (minutesPassed > 20) {
          currentStatus = 'ready';
        } else if (minutesPassed > 5) {
          currentStatus = 'preparing';
        }
      }

      return {
        id: order.id,
        orderId: `TH-${order.id.slice(-6).toUpperCase()}`,
        customerName: order.customer_name,
        customerEmail: order.customer_email,
        customerPhone: order.customer_phone,
        items: order.order_items?.length || 0,
                 itemsDetails: order.order_items?.map((item: OrderItem) => ({
          name: item.special_instructions 
            ? `${item.item_name}\n${item.special_instructions}`
            : item.item_name,
          quantity: item.quantity,
          amount: item.item_price,
        })) || [],
        totalAmount: order.total_amount,
        currency: 'nok',
        paymentStatus: order.payment_status,
        orderStatus: currentStatus,
        pickupInfo: {
          displayText: order.notes ? order.notes.replace('Pickup: ', '') : null,
          date: order.estimated_ready_time ? new Date(order.estimated_ready_time).toLocaleDateString() : null,
          time: order.estimated_ready_time ? new Date(order.estimated_ready_time).toLocaleTimeString() : null,
        },
        createdAt: order.created_at,
        updatedAt: order.updated_at,
        stripeSessionId: order.stripe_payment_intent_id || order.id, // Fallback to order ID
      };
    }) || [];

    // Calculate summary statistics
    const totalOrders = transformedOrders.length;
    const totalRevenue = transformedOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const todayOrders = transformedOrders.filter(order => {
      const orderDate = new Date(order.createdAt).toDateString();
      const today = new Date().toDateString();
      return orderDate === today;
    }).length;

    const statusCounts = transformedOrders.reduce((acc, order) => {
      acc[order.orderStatus] = (acc[order.orderStatus] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      orders: transformedOrders,
      summary: {
        totalOrders,
        totalRevenue,
        todayOrders,
        statusCounts,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      },
    });

  } catch (error: unknown) {
    console.error('Error in get-supabase-orders:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch orders', details: errorMessage },
      { status: 500 }
    );
  }
} 