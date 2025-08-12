import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Check for Stripe secret key, use a placeholder during build if not available
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_for_build';

const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2025-05-28.basil',
});

interface CartItem {
  dish: {
    name: string;
    description: string;
    image?: string;
  };
  quantity: number;
  totalPrice: number;
  selectedSize?: { name: string };
  selectedSpiceLevel?: { name: string };
  selectedCustomizations?: { name: string }[];
  selectedDrink?: { name: string };
  comment?: string;
}

interface CustomerDetails {
  name: string;
  email: string;
  phone?: string;
}

interface PickupInfo {
  date?: string;
  time?: string;
  displayText?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is properly configured
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: 'Payment processing is not configured' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { items, customerDetails, pickupInfo }: {
      items: CartItem[];
      customerDetails: CustomerDetails;
      pickupInfo: PickupInfo;
    } = body;

    // Validate required data
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Cart items are required' },
        { status: 400 }
      );
    }

    if (!customerDetails || !customerDetails.name || !customerDetails.email) {
      return NextResponse.json(
        { error: 'Customer name and email are required' },
        { status: 400 }
      );
    }

    // Transform cart items to Stripe line items
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item: CartItem) => {
      const name = item.dish.name;
      let description = item.dish.description;

      // Add customizations to the name/description
      if (item.selectedSize) {
        description += `\nStørrelse: ${item.selectedSize.name}`;
      }
      if (item.selectedSpiceLevel) {
        description += `\nStyrke: ${item.selectedSpiceLevel.name}`;
      }
      if (item.selectedCustomizations && item.selectedCustomizations.length > 0) {
        description += `\nTilpasninger: ${item.selectedCustomizations.map((c: { name: string }) => c.name).join(', ')}`;
      }
      if (item.selectedDrink) {
        description += `\nDrikke: ${item.selectedDrink.name}`;
      }
      if (item.comment) {
        description += `\nKommentar: ${item.comment}`;
      }

      // Validate and format image URL
      let imageUrl = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop';
      
      if (item.dish.image) {
        try {
          // Check if it's a valid URL
          new URL(item.dish.image);
          // Ensure it's an absolute URL
          if (item.dish.image.startsWith('http://') || item.dish.image.startsWith('https://')) {
            imageUrl = item.dish.image;
          }
        } catch {
          // Invalid URL, use fallback
          console.warn(`Invalid image URL for dish ${item.dish.name}:`, item.dish.image);
        }
      }

      return {
        price_data: {
          currency: 'nok',
          product_data: {
            name: name,
            description: description,
            images: [imageUrl],
          },
          unit_amount: Math.round(item.totalPrice * 100), // Convert to øre (smallest currency unit)
        },
        quantity: item.quantity,
      };
    });

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${request.nextUrl.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.nextUrl.origin}/checkout`,
      customer_email: customerDetails.email,
      metadata: {
        customerName: customerDetails.name,
        customerPhone: customerDetails.phone || '',
        pickupDate: pickupInfo?.date || '',
        pickupTime: pickupInfo?.time || '',
        pickupDisplay: pickupInfo?.displayText || '',
        orderType: 'takeaway',
        restaurantId: process.env.RESTAURANT_ID || 'your-restaurant-uuid', // Get from environment
        itemCount: items.length.toString(),
      },

      phone_number_collection: {
        enabled: true,
      },
      custom_text: {
        submit: {
          message: 'Takk for din bestilling! Vi begynner å tilberede maten når betalingen er bekreftet.',
        },
      },
      invoice_creation: {
        enabled: true,
      },
    });

    return NextResponse.json({ 
      sessionId: session.id,
      url: session.url 
    });

  } catch (error: unknown) {
    console.error('Error creating checkout session:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to create checkout session', details: errorMessage },
      { status: 500 }
    );
  }
} 