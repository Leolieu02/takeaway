import { NextRequest, NextResponse } from 'next/server';

interface CartItem {
  dish: {
    name: string;
    description: string;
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
    // Note: This is a placeholder implementation
    // In a real application, you would integrate with Vipps eCom API
    // You need to register with Vipps and get API credentials
    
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

    if (!customerDetails.phone) {
      return NextResponse.json(
        { error: 'Phone number is required for Vipps payments' },
        { status: 400 }
      );
    }

         // Calculate total amount and create order description
     const totalAmount = items.reduce((sum, item) => sum + item.totalPrice * item.quantity, 0);
     const orderText = items.map(item => 
       `${item.quantity}x ${item.dish.name}`
     ).join(', ');

    // For now, we'll simulate the Vipps integration
    // In production, you would:
    // 1. Register with Vipps Developer Portal
    // 2. Get API credentials (client_id, client_secret, subscription_key)
    // 3. Implement OAuth 2.0 authentication
    // 4. Create payment initiation request to Vipps eCom API
    
    // Simulate Vipps payment creation
    const orderId = `TH-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    
    // In a real implementation, this would be the response from Vipps API
    const mockVippsResponse = {
      orderId: orderId,
      url: `https://api.vipps.no/dwo-api-application/v1/deeplink/vippsgateway?v=2&token=mock-token-${orderId}`,
      deeplink: `vipps://?token=mock-token-${orderId}`,
      isApp: false // Set to true if mobile app context
    };

         // Store order in database (you would implement this)
     // await createOrder({
     //   orderId,
     //   customerDetails,
     //   items,
     //   pickupInfo,
     //   paymentMethod: 'vipps',
     //   status: 'pending',
     //   totalAmount,
     //   orderText
     // });

         // Return payment URL for redirection
     return NextResponse.json({ 
       orderId: mockVippsResponse.orderId,
       url: mockVippsResponse.url,
       deeplink: mockVippsResponse.deeplink,
       totalAmount,
       orderText,
       pickupInfo: pickupInfo?.displayText || 'Ikke spesifisert',
       message: 'Vipps payment created successfully'
     });

  } catch (error: unknown) {
    console.error('Error creating Vipps payment:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to create Vipps payment', details: errorMessage },
      { status: 500 }
    );
  }
}

// For production Vipps integration, you would need these additional endpoints:

// GET endpoint to check payment status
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

    // In production, you would call Vipps API to get payment details
    // const paymentDetails = await vippsClient.getPaymentDetails(orderId);
    
    // Mock response
    return NextResponse.json({
      orderId,
      status: 'PENDING', // PENDING, COMPLETED, FAILED, CANCELLED
      amount: 299.00,
      currency: 'NOK',
      transactionId: `mock-transaction-${orderId}`,
      timeStamp: new Date().toISOString()
    });

  } catch (error: unknown) {
    console.error('Error fetching Vipps payment status:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch payment status', details: errorMessage },
      { status: 500 }
    );
  }
} 