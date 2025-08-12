import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-05-28.basil',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature') || '';

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    console.log('Webhook event received:', event.type);

    // Handle successful checkout completion
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      
      console.log('Processing completed checkout session:', session.id);
      
      // Get full session details with line items and product details
      const fullSession = await stripe.checkout.sessions.retrieve(session.id, {
        expand: ['line_items', 'line_items.data.price', 'line_items.data.price.product']
      });

      await saveOrderToSupabase(fullSession);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function saveOrderToSupabase(session: Stripe.Checkout.Session) {
  try {
    console.log('=== WEBHOOK: Saving order to Supabase ===');
    console.log('Session ID:', session.id);
    console.log('Payment status:', session.payment_status);
    console.log('Amount total:', session.amount_total);
    
    const metadata = session.metadata || {};
    console.log('Session metadata:', JSON.stringify(metadata, null, 2));
    console.log('Customer details:', JSON.stringify(session.customer_details, null, 2));
    console.log('Line items count:', session.line_items?.data?.length || 0);
    
    // Determine order status based on payment and time
    let orderStatus = 'confirmed';
    if (session.payment_status === 'paid') {
      orderStatus = 'confirmed'; // Start as confirmed when payment is successful
    }

    // Get restaurant_id from metadata or query the database
    let restaurantId = metadata.restaurantId || process.env.RESTAURANT_ID;
    console.log('Initial restaurant ID:', restaurantId);
    
    if (!restaurantId) {
      console.log('No restaurant_id in metadata/env, querying database...');
      // Try to get the restaurant_id from the database using the customer email or other info
      const { data: restaurants } = await supabaseAdmin
        .from('restaurants')
        .select('id, name')
        .limit(1);
      
      if (restaurants && restaurants.length > 0) {
        restaurantId = restaurants[0].id;
        console.log('Found restaurant from database:', restaurants[0].name, restaurantId);
      } else {
        console.error('No restaurant found in database');
        console.error('Available metadata keys:', Object.keys(metadata));
        throw new Error('Cannot determine restaurant_id');
      }
    }

    // Create the main order record
    const orderData = {
      restaurant_id: restaurantId,
      customer_name: metadata.customerName || session.customer_details?.name || 'Unknown Customer',
      customer_email: session.customer_email || session.customer_details?.email,
      customer_phone: metadata.customerPhone || session.customer_details?.phone,
      order_type: 'takeaway',
      status: orderStatus,
      payment_status: session.payment_status,
      payment_method: 'card',
      stripe_payment_intent_id: session.payment_intent as string,
      subtotal: session.amount_subtotal ? session.amount_subtotal / 100 : 0,
      total_amount: session.amount_total ? session.amount_total / 100 : 0,
      tax_amount: session.total_details?.amount_tax ? session.total_details.amount_tax / 100 : 0,
      delivery_fee: 0, // Takeaway, no delivery fee
      notes: `Pickup: ${metadata.pickupDisplay || 'ASAP'}`,
      estimated_ready_time: metadata.pickupDate && metadata.pickupTime 
        ? new Date(`${metadata.pickupDate} ${metadata.pickupTime}`)
        : null,
    };

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert(orderData)
      .select()
      .single();

    if (orderError) {
      console.error('Error creating order:', orderError);
      return;
    }

    console.log('Order created successfully:', order.id);

    // Now create order items with detailed customizations
    if (session.line_items?.data) {
      const orderItems = session.line_items.data.map((item) => {
        // Get the actual dish name from the product name (e.g., "Lakseburger")
        let dishName = item.description || 'Unknown Dish';
        let fullDescription = item.description || '';
        
        // Check if we have product details with full customizations
        if (item.price?.product && 
            typeof item.price.product === 'object' && 
            'description' in item.price.product &&
            'object' in item.price.product && 
            item.price.product.object === 'product') {
          
          // The product NAME is the actual dish name (e.g., "Lakseburger")
          dishName = (item.price.product as Stripe.Product).name || 'Unknown Dish';
          // The product DESCRIPTION contains ingredients + customizations (e.g., "Norsk rå laks\nStørrelse: Stor...")
          fullDescription = (item.price.product as Stripe.Product).description || '';
        }
        
        // Parse the full description to extract customizations (skip the dish name part)
        const lines = fullDescription.split('\n');
        // Skip the first line if it's just the dish description, focus on customizations
        
        // Extract customizations from description
        let specialInstructions = '';
        const customizations: string[] = [];
        
        lines.slice(1).forEach(line => {
          if (line.startsWith('Størrelse:')) {
            customizations.push(line);
          } else if (line.startsWith('Styrke:')) {
            customizations.push(line);
          } else if (line.startsWith('Tilpasninger:')) {
            customizations.push(line);
          } else if (line.startsWith('Drikke:')) {
            customizations.push(line);
          } else if (line.startsWith('Kommentar:')) {
            specialInstructions = line.replace('Kommentar:', '').trim();
          }
        });

        // Combine all customizations into special instructions
        if (customizations.length > 0) {
          specialInstructions = customizations.join('\n') + 
            (specialInstructions ? '\n' + specialInstructions : '');
        }

        console.log('Processing item:', {
          dishName,
          fullDescription,
          specialInstructions: specialInstructions || 'None'
        });

        return {
          order_id: order.id,
          menu_item_id: null, // We don't have the menu item ID from Stripe
          item_name: dishName,
          item_description: fullDescription,
          item_price: item.amount_total ? item.amount_total / 100 : 0,
          quantity: item.quantity || 1,
          special_instructions: specialInstructions || null,
        };
      });

      const { error: itemsError } = await supabaseAdmin
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('Error creating order items:', itemsError);
      } else {
        console.log(`Created ${orderItems.length} order items`);
      }
    }

    console.log('=== WEBHOOK: Order saved to Supabase successfully! ===');
    console.log('Order ID:', order.id);
    console.log('Customer:', orderData.customer_name);
    console.log('Total amount:', orderData.total_amount);
    
    // Test query to verify the order was saved
    const { data: savedOrder, error: queryError } = await supabaseAdmin
      .from('orders')
      .select('id, customer_name, total_amount, status')
      .eq('id', order.id)
      .single();
    
    if (queryError) {
      console.error('Error querying saved order:', queryError);
    } else {
      console.log('Verified saved order:', savedOrder);
    }
    
  } catch (error) {
    console.error('=== WEBHOOK ERROR: Failed to save order to Supabase ===');
    console.error('Error details:', error);
    console.error('Session ID:', session.id);
    
    // Re-throw the error so it's visible in webhook logs
    throw error;
  }
} 