import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    // Check environment variables
    const restaurantId = process.env.RESTAURANT_ID
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
    
    // Check recent orders in Supabase
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)
    
    // Check recent order items
    const { data: orderItems, error: itemsError } = await supabase
      .from('order_items')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)

    return NextResponse.json({
      success: true,
      debug: {
        environment: {
          restaurantId,
          hasWebhookSecret: !!webhookSecret,
          webhookSecretLength: webhookSecret?.length || 0
        },
        database: {
          ordersCount: orders?.length || 0,
          orderItemsCount: orderItems?.length || 0,
          recentOrders: orders || [],
          recentItems: orderItems || [],
          ordersError: ordersError?.message,
          itemsError: itemsError?.message
        },
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Debug webhook error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 