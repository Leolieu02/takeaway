import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-05-28.basil',
});

export async function GET() {
  try {
    // Check if Stripe is properly configured
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: 'Stripe is not configured' },
        { status: 503 }
      );
    }

    // Get today's date range
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000);

    // Fetch only minimal data for stats (no expensive expansions)
    const [allOrdersResponse, todayOrdersResponse] = await Promise.all([
      // Last 100 orders for total stats (minimal data)
      stripe.checkout.sessions.list({
        limit: 100,
        // No expansions for speed
      }),
      // Today's orders
      stripe.checkout.sessions.list({
        limit: 50,
        created: {
          gte: Math.floor(startOfToday.getTime() / 1000),
          lte: Math.floor(endOfToday.getTime() / 1000),
        },
      })
    ]);

    // Filter completed sessions only
    const allOrders = allOrdersResponse.data.filter(session => 
      session.status === 'complete' || session.payment_status === 'paid'
    );

    const todayOrders = todayOrdersResponse.data.filter(session => 
      session.status === 'complete' || session.payment_status === 'paid'
    );

    // Calculate stats
    const totalOrders = allOrders.length;
    const totalRevenue = allOrders.reduce((sum, session) => 
      sum + (session.amount_total ? session.amount_total / 100 : 0), 0
    );
    const todayOrdersCount = todayOrders.length;
    const todayRevenue = todayOrders.reduce((sum, session) => 
      sum + (session.amount_total ? session.amount_total / 100 : 0), 0
    );

    // Calculate status counts for recent orders
    const statusCounts = allOrders.reduce((acc, session) => {
      const sessionTime = new Date(session.created * 1000);
      const now = new Date();
      const minutesPassed = Math.floor((now.getTime() - sessionTime.getTime()) / (1000 * 60));

      let orderStatus = 'confirmed';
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

      acc[orderStatus] = (acc[orderStatus] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Get recent orders (last 5) with minimal data
    const recentOrders = allOrders.slice(0, 5).map(session => {
      const metadata = session.metadata || {};
      
      const sessionTime = new Date(session.created * 1000);
      const now = new Date();
      const minutesPassed = Math.floor((now.getTime() - sessionTime.getTime()) / (1000 * 60));

      let orderStatus = 'confirmed';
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

      return {
        id: session.id,
        orderId: `TH-${session.id.slice(-6).toUpperCase()}`,
        customer_name: metadata.customerName || session.customer_details?.name || 'Ukjent kunde',
        items: parseInt(metadata.itemCount || '1'),
        total: session.amount_total ? session.amount_total / 100 : 0,
        status: orderStatus,
        created_at: new Date(session.created * 1000).toISOString(),
      };
    });

    return NextResponse.json({
      summary: {
        totalOrders,
        totalRevenue,
        todayOrders: todayOrdersCount,
        todayRevenue,
        statusCounts,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      },
      recentOrders,
    });

  } catch (error: unknown) {
    console.error('Error fetching order stats:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch order stats', details: errorMessage },
      { status: 500 }
    );
  }
} 