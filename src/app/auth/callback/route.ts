import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Create a Supabase client with service role for server-side operations
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    try {
      // Exchange the code for a session
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      
      if (error) {
        console.error('Auth callback error:', error)
        // Redirect to auth page with error
        return NextResponse.redirect(`${origin}/?error=confirmation_failed`)
      }

      if (data?.user) {
        // Successfully confirmed - redirect to confirmation page
        return NextResponse.redirect(`${origin}/auth/confirmed`)
      }
    } catch (error) {
      console.error('Auth callback exception:', error)
      return NextResponse.redirect(`${origin}/?error=confirmation_failed`)
    }
  }

  // If no code or confirmation failed, redirect to auth page
  return NextResponse.redirect(`${origin}/`)
} 