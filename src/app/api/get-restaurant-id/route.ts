import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    // Get all restaurants to help identify the correct one
    const { data: restaurants, error } = await supabase
      .from('restaurants')
      .select('id, name, email, owner_id, created_at')
      .limit(10);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch restaurants', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      restaurants: restaurants || [],
      message: 'Use the restaurant ID from your restaurant in the checkout session'
    });

  } catch (error) {
    console.error('Error fetching restaurant ID:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 