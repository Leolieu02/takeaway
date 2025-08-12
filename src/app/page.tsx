'use client';

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Store, CheckCircle, UserPlus, LogIn } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function HomePage() {
  const [view, setView] = useState<'sign_in' | 'sign_up'>('sign_up')
  const [error, setError] = useState<string | null>(null)
  const { user, loading } = useAuth()
  const router = useRouter()

  // Redirect if already authenticated
  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  // Check for URL params and stored data
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const errorParam = urlParams.get('error')
    const stepParam = urlParams.get('step')
    
    if (errorParam === 'confirmation_failed') {
      setError('E-postbekreftelse feilet. Prøv å registrere deg på nytt.')
    }
    
    // If coming from wizard with restaurant data, force signup view
    if (stepParam === 'account' && sessionStorage.getItem('restaurantData')) {
      setView('sign_up')
    }
  }, [])

  // Show loading while checking auth state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Laster...</p>
        </div>
      </div>
    )
  }

  // Don't render auth form if user is authenticated (will redirect)
  if (user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Navigation */}
      <nav className="relative z-10 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/sample">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Se demo
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
              <Store className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-slate-900">TakeawayPro</span>
          </div>
        </div>
      </nav>
      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-100px)]">
          
          {/* Left side - Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            {/* Badge */}
            <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-100">
              🚀 Ny plattform lansert!
            </Badge>

            {/* Dynamic Headline based on view */}
            <div className="space-y-4">
              {view === 'sign_up' ? (
                <>
                  <h1 className="text-4xl lg:text-6xl font-bold text-slate-900 leading-tight">
                    Start din
                    <span className="block text-transparent bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text">
                      digitale restaurant
                    </span>
                    på 10 minutter
                  </h1>
                  <p className="text-xl text-slate-600 max-w-lg">
                    Komplett restaurant-management platform med alt du trenger for å komme online og ta imot bestillinger.
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-4xl lg:text-6xl font-bold text-slate-900 leading-tight">
                    Velkommen
                    <span className="block text-transparent bg-gradient-to-r from-blue-500 to-indigo-600 bg-clip-text">
                      tilbake
                    </span>
                    til dashboard
                  </h1>
                  <p className="text-xl text-slate-600 max-w-lg">
                    Logg inn for å administrere restauranten din, se bestillinger og oppdatere menyen.
                  </p>
                </>
              )}
            </div>

            {/* Interactive Stats - only show for sign up */}
            {view === 'sign_up' && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-white rounded-xl p-4 shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300"
                >
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 mb-1">0%</div>
                    <div className="text-sm text-slate-600">Provisjon</div>
                  </div>
                </motion.div>
                
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-white rounded-xl p-4 shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300"
                >
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-1">24/7</div>
                    <div className="text-sm text-slate-600">Support</div>
                  </div>
                </motion.div>
                
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-white rounded-xl p-4 shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300"
                >
                  <div className="text-center">
                    <div className="text-2xl font-bold text-amber-600 mb-1">99%</div>
                    <div className="text-sm text-slate-600">Oppetid</div>
                  </div>
                </motion.div>
                
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-white rounded-xl p-4 shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300"
                >
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600 mb-1">∞</div>
                    <div className="text-sm text-slate-600">Bestillinger</div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Features - different for each view */}
            <div className="space-y-4">
              {(() => {
                const signUpFeatures = [
                  { icon: CheckCircle, text: "Automatisk meny-byggver" },
                  { icon: CheckCircle, text: "Stripe betalinger integrert" },
                  { icon: CheckCircle, text: "Sanntids bestillinger" },
                  { icon: CheckCircle, text: "Mobil-optimalisert for kunder" }
                ];
                
                const signInFeatures = [
                  { icon: CheckCircle, text: "Se dagens bestillinger" },
                  { icon: CheckCircle, text: "Oppdater meny og priser" },
                  { icon: CheckCircle, text: "Administrer restaurant-profil" },
                  { icon: CheckCircle, text: "Tilgang til analytics" }
                ];

                const features = view === 'sign_up' ? signUpFeatures : signInFeatures;
                
                return features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 * index }}
                    className="flex items-center gap-3"
                  >
                    <feature.icon className={`h-5 w-5 ${view === 'sign_up' ? 'text-green-600' : 'text-blue-600'}`} />
                    <span className="text-slate-700">{feature.text}</span>
                  </motion.div>
                ));
              })()}
            </div>

            {/* Social proof - only for sign up */}
            {view === 'sign_up' && (
              <div className="flex items-center gap-4 pt-4">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 border-2 border-white flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">{String.fromCharCode(65 + i)}</span>
                    </div>
                  ))}
                </div>
                <div className="text-sm text-slate-600">
                  <span className="font-semibold">50+ restauranter</span> har allerede registrert seg denne uken
                </div>
              </div>
            )}
          </motion.div>

          {/* Right side - Auth form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full"
          >
            <Card className={`shadow-2xl border-0 bg-white ${view === 'sign_up' ? 'ring-2 ring-amber-100' : 'ring-2 ring-blue-100'}`}>
              {/* Tab System */}
              <div className="flex border-b border-slate-200">
                <button
                  onClick={() => setView('sign_up')}
                  className={`flex-1 px-6 py-4 text-center font-semibold transition-all duration-200 ${
                    view === 'sign_up'
                      ? 'bg-amber-50 text-amber-700 border-b-2 border-amber-500'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <UserPlus className={`inline-block w-5 h-5 mr-2 ${view === 'sign_up' ? 'text-amber-600' : 'text-slate-400'}`} />
                  Ny konto
                </button>
                <button
                  onClick={() => setView('sign_in')}
                  className={`flex-1 px-6 py-4 text-center font-semibold transition-all duration-200 ${
                    view === 'sign_in'
                      ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-500'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <LogIn className={`inline-block w-5 h-5 mr-2 ${view === 'sign_in' ? 'text-blue-600' : 'text-slate-400'}`} />
                  Logg inn
                </button>
              </div>

              <CardHeader className="text-center space-y-2 pb-8">
                <CardTitle className={`text-3xl font-bold ${view === 'sign_up' ? 'text-amber-700' : 'text-blue-700'}`}>
                  {view === 'sign_up' ? 'Opprett ny konto' : 'Logg inn på kontoen din'}
                </CardTitle>
                <CardDescription className="text-slate-600">
                  {view === 'sign_up' 
                    ? 'Få tilgang til vår kraftige restaurant-plattform og kom i gang på minutter' 
                    : 'Velkommen tilbake! Skriv inn legitimasjonen din for å fortsette'
                  }
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <Auth
                  supabaseClient={supabase}
                  view={view}
                  appearance={{
                    theme: ThemeSupa,
                    variables: {
                      default: {
                        colors: {
                          brand: view === 'sign_up' ? '#f59e0b' : '#3b82f6',
                          brandAccent: view === 'sign_up' ? '#d97706' : '#2563eb',
                        },
                      },
                    },
                    className: {
                      container: 'space-y-4',
                      button: `rounded-lg h-12 font-semibold ${view === 'sign_up' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-500 hover:bg-blue-600'}`,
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
                        password_label: 'Passord (minimum 6 tegn)',
                        button_label: '🚀 Start min restaurant',
                        loading_button_label: 'Oppretter konto...',
                        confirmation_text: '📧 Sjekk e-posten din for å bekrefte kontoen',
                      },
                      sign_in: {
                        email_label: 'E-postadresse',
                        password_label: 'Passord',
                        button_label: '🔑 Logg inn på dashboard',
                        loading_button_label: 'Logger inn...',
                      },
                    },
                  }}
                />

                {/* Additional info for each mode */}
                <div className={`p-4 rounded-lg ${view === 'sign_up' ? 'bg-amber-50 border border-amber-200' : 'bg-blue-50 border border-blue-200'}`}>
                  <div className="text-sm">
                    {view === 'sign_up' ? (
                      <div className="space-y-2">
                        <p className="font-medium text-amber-800">🎉 Hva skjer etter registrering?</p>
                        <ul className="list-disc list-inside text-amber-700 space-y-1">
                          <li>Du får en bekreftelse på e-post</li>
                          <li>Vi guider deg gjennom restaurant-oppsettet</li>
                          <li>Din nettside blir live på under 10 minutter</li>
                        </ul>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="font-medium text-blue-800">🏠 Tilgang til dashboard</p>
                        <ul className="list-disc list-inside text-blue-700 space-y-1">
                          <li>Se bestillinger i sanntid</li>
                          <li>Administrer meny og priser</li>
                          <li>Oppdater restaurant-informasjon</li>
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Trust indicators */}
                <div className="flex items-center justify-center gap-6 pt-6 border-t">
                  <div className="text-sm text-slate-600">
                    <span>🔒 SSL sikret</span>
                  </div>
                  <div className="text-sm text-slate-600">
                    <span>⭐ Anbefalt</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
