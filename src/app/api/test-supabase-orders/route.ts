import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    console.log('Testing Supabase connection...');

    // Check orders table
    const { data: orders, error: ordersError, count: ordersCount } = await supabase
      .from('orders')
      .select('*', { count: 'exact' })
      .limit(10);

    console.log('Orders query result:', { orders, ordersError, ordersCount });

    // Check order_items table
    const { data: orderItems, error: itemsError, count: itemsCount } = await supabase
      .from('order_items')
      .select('*', { count: 'exact' })
      .limit(10);

    console.log('Order items query result:', { orderItems, itemsError, itemsCount });

    // Check if we can write to orders table
    const testOrder = {
      restaurant_id: 'test-restaurant-id',
      customer_name: 'Test Customer',
      customer_email: 'test@example.com',
      order_type: 'takeaway',
      status: 'confirmed',
      payment_status: 'paid',
      payment_method: 'card',
      subtotal: 100,
      total_amount: 100,
      delivery_fee: 0,
      tax_amount: 0,
      notes: 'Test order',
    };

    console.log('Testing write to orders table...');
    const { data: writeTest, error: writeError } = await supabase
      .from('orders')
      .insert(testOrder)
      .select()
      .single();

    console.log('Write test result:', { writeTest, writeError });

    // Clean up test order if it was created
    if (writeTest) {
      await supabase.from('orders').delete().eq('id', writeTest.id);
      console.log('Cleaned up test order');
    }

    return NextResponse.json({
      success: true,
      debug: {
        ordersCount,
        itemsCount,
        ordersError: ordersError?.message,
        itemsError: itemsError?.message,
        writeError: writeError?.message,
        canWrite: !writeError,
        sampleOrders: orders?.slice(0, 3),
        sampleItems: orderItems?.slice(0, 3),
      }
    });

  } catch (error) {
    console.error('Supabase test error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        debug: {
          errorType: typeof error,
          errorMessage: error instanceof Error ? error.message : String(error)
        }
      },
      { status: 500 }
    );
  }
} 