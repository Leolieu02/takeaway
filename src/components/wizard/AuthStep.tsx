'use client'

import { useEffect } from 'react'
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

interface AuthStepProps {
  onComplete: () => void
}

export default function AuthStep({ onComplete }: AuthStepProps) {
  const { user } = useAuth()

  // Monitor auth state changes
  useEffect(() => {
    if (user) {
      // User successfully signed up, trigger completion
      onComplete()
    }
  }, [user, onComplete])

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Opprett din konto
        </h2>
        <p className="text-slate-600">
          Registrer deg for å fullføre restaurantoppsettet
        </p>
      </div>


      
      <Auth
        supabaseClient={supabase}
        view="sign_up"
        appearance={{
          theme: ThemeSupa,
          variables: {
            default: {
              colors: {
                brand: '#f59e0b',
                brandAccent: '#d97706',
              },
            },
          },
          className: {
            container: 'space-y-4',
            button: 'rounded-lg h-12 font-semibold',
            input: 'rounded-lg h-12',
            label: 'font-medium',
          },
        }}
        providers={[]}
        redirectTo="/auth/callback"
        localization={{
          variables: {
            sign_up: {
              email_label: 'E-postadresse',
              password_label: 'Passord',
              button_label: 'Opprett konto',
              loading_button_label: 'Oppretter konto...',
              confirmation_text: 'Sjekk e-posten din for å bekrefte kontoen',
            },
          },
        }}
        onlyThirdPartyProviders={false}
        magicLink={false}
        showLinks={false}
      />
    </div>
  )
} 