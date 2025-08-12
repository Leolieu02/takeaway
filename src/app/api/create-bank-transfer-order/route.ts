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

    // Calculate total amount
    const totalAmount = items.reduce((sum, item) => sum + item.totalPrice * item.quantity, 0);

    // Generate unique order ID and reference number
    const orderId = `TH-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
    const referenceNumber = `REF-${Date.now().toString().slice(-8)}`;

    // Create order description for bank transfer
    const orderItems = items.map(item => {
      let description = `${item.quantity}x ${item.dish.name}`;
      if (item.selectedSize) description += ` (${item.selectedSize.name})`;
      if (item.selectedSpiceLevel) description += ` - ${item.selectedSpiceLevel.name}`;
      return description;
    });

    // Bank account details (in production, these would come from environment variables)
    const bankDetails = {
      accountNumber: '1234.56.78901',
      bankName: 'DNB Bank ASA',
      accountHolder: 'Thai Takeaway AS',
      iban: 'NO53 1234 5678 901',
      bic: 'DNBANOKKXXX'
    };

    // Create order data
    const orderData = {
      orderId,
      referenceNumber,
      customerDetails,
      items: orderItems,
      pickupInfo,
      totalAmount,
      currency: 'NOK',
      paymentMethod: 'bank-transfer',
      status: 'pending_payment',
      bankDetails,
      paymentInstructions: {
        recipient: bankDetails.accountHolder,
        accountNumber: bankDetails.accountNumber,
        amount: totalAmount,
        reference: referenceNumber,
        message: `Bestilling ${orderId}`,
        paymentDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
      },
      createdAt: new Date().toISOString()
    };

    // In production, you would save this to your database
    // await createBankTransferOrder(orderData);

    // Create order confirmation page URL
    const orderUrl = `${request.nextUrl.origin}/bank-transfer-order?orderId=${orderId}&ref=${referenceNumber}`;

    // Send email confirmation (in production)
    // await sendBankTransferInstructions({
    //   email: customerDetails.email,
    //   orderId,
    //   referenceNumber,
    //   amount: totalAmount,
    //   bankDetails,
    //   items: orderItems
    // });

    return NextResponse.json({
      success: true,
      orderId,
      referenceNumber,
      orderUrl,
      totalAmount,
      currency: 'NOK',
      bankDetails,
      paymentInstructions: orderData.paymentInstructions,
      message: 'Bank transfer order created successfully'
    });

  } catch (error: unknown) {
    console.error('Error creating bank transfer order:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to create bank transfer order', details: errorMessage },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve bank transfer order details
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');
    const referenceNumber = searchParams.get('ref');

    if (!orderId || !referenceNumber) {
      return NextResponse.json(
        { error: 'Order ID and reference number are required' },
        { status: 400 }
      );
    }

    // In production, you would fetch from database
    // const order = await getBankTransferOrder(orderId, referenceNumber);
    
    // Mock order data
    const mockOrder = {
      orderId,
      referenceNumber,
      status: 'pending_payment',
      totalAmount: 299.00,
      currency: 'NOK',
      paymentDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      bankDetails: {
        accountNumber: '1234.56.78901',
        bankName: 'DNB Bank ASA',
        accountHolder: 'Thai Takeaway AS',
        iban: 'NO53 1234 5678 901',
        bic: 'DNBANOKKXXX'
      },
      createdAt: new Date().toISOString()
    };

    return NextResponse.json(mockOrder);

  } catch (error: unknown) {
    console.error('Error fetching bank transfer order:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch order details', details: errorMessage },
      { status: 500 }
    );
  }
} 