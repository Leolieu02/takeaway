'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { motion } from 'framer-motion'
import { Progress } from '@/components/ui/progress'
import { Store, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Step components
import RestaurantProfileStep from '@/components/wizard/RestaurantProfileStep'

const steps = [
  {
    id: 1,
    title: 'Restaurant Profil',
    description: 'Grunnleggende informasjon om restauranten',
    icon: Store,
  },
]

export default function WizardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [currentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [restaurantData, setRestaurantData] = useState<Record<string, unknown> | null>(null)

  const loadExistingData = useCallback(async () => {
    try {
      const { data: restaurant } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id)
        .single()

      if (restaurant) {
        // User already has a restaurant, redirect to dashboard
          router.push('/dashboard')
      }
    } catch (error) {
      console.error('Error loading restaurant data:', error)
    }
  }, [user?.id, router])

  useEffect(() => {
    if (loading) return
    
    if (!user) {
      // If no user, redirect to auth page
      router.push('/')
      return
    }
    
      loadExistingData()
  }, [user, loading, loadExistingData, router])

  const handleRestaurantCreated = () => {
    // Restaurant was created successfully by RestaurantProfileStep, redirect to dashboard
    router.push('/dashboard')
  }

  const handleStepComplete = async (stepNumber: number, data?: Record<string, unknown>) => {
    if (!completedSteps.includes(stepNumber)) {
      setCompletedSteps([...completedSteps, stepNumber])
    }
    
    if (data) {
      setRestaurantData({ ...restaurantData, ...data })
      // Restaurant creation is handled by RestaurantProfileStep, just redirect
      handleRestaurantCreated()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Laster wizard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to auth
  }

  const progress = ((currentStep - 1) / (steps.length - 1)) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Tilbake til dashboard
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
            Sett opp din restaurant
          </h1>
          <p className="text-slate-600">
              Fyll ut informasjonen nedenfor for å komme i gang
          </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-center mb-4">
                  <motion.div
              className="flex items-center justify-center w-12 h-12 rounded-full border-2 bg-amber-500 border-amber-500 text-white"
                    whileHover={{ scale: 1.05 }}
                  >
              <Store className="h-6 w-6" />
                  </motion.div>
          </div>
          
          <Progress value={progress} className="h-2" />
          
          <div className="text-center mt-2 text-sm text-slate-600">
            <div className="font-medium">{steps[0].title}</div>
            <div className="text-xs">{steps[0].description}</div>
          </div>
        </div>

        {/* Step Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-lg p-8"
        >
            <RestaurantProfileStep
              onComplete={(data) => handleStepComplete(1, data)}
              initialData={restaurantData || undefined}
            />
        </motion.div>
      </div>
    </div>
  )
} 