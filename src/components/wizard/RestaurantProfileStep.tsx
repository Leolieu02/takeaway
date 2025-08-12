'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import PhoneInput from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Loader2, MapPin, Phone, Clock, Plus } from 'lucide-react'
import AddressLookupInput from './AddressLookupInput'

// Norwegian phone number validation
const phoneRegex = /^(\+47|0047|47)?[2-9]\d{7}$/

// Validation schema
const restaurantProfileSchema = z.object({
  name: z.string()
    .min(2, 'Restaurantnavn må være minst 2 tegn')
    .max(100, 'Restaurantnavn kan ikke være lengre enn 100 tegn'),
  
  description: z.string()
    .min(10, 'Beskrivelse må være minst 10 tegn')
    .max(500, 'Beskrivelse kan ikke være lengre enn 500 tegn'),
  
  address: z.string()
    .min(5, 'Adresse må være minst 5 tegn')
    .max(200, 'Adresse kan ikke være lengre enn 200 tegn')
    .refine((val) => val.includes(',') || val.toLowerCase().includes('oslo') || val.toLowerCase().includes('bergen'), {
      message: 'Vennligst oppgi en fullstendig adresse med by'
    }),
  
  phone: z.string()
    .refine((val) => phoneRegex.test(val.replace(/\s/g, '')), {
      message: 'Vennligst oppgi et gyldig norsk telefonnummer'
    }),
  
  email: z.string()
    .email('Vennligst oppgi en gyldig e-postadresse')
    .min(1, 'E-postadresse er påkrevd'),
  
  openingHours: z.array(z.object({
    day: z.string(),
    isOpen: z.boolean(),
    openTime: z.string().optional(),
    closeTime: z.string().optional(),
  })).refine((hours) => hours.some(h => h.isOpen), {
    message: 'Restauranten må være åpen minst én dag i uken'
  })
})

type RestaurantProfileForm = z.infer<typeof restaurantProfileSchema>

const DAYS_OF_WEEK = [
  { key: 'monday', label: 'Mandag' },
  { key: 'tuesday', label: 'Tirsdag' },
  { key: 'wednesday', label: 'Onsdag' },
  { key: 'thursday', label: 'Torsdag' },
  { key: 'friday', label: 'Fredag' },
  { key: 'saturday', label: 'Lørdag' },
  { key: 'sunday', label: 'Søndag' },
]

interface RestaurantProfileStepProps {
  onComplete: (data: Record<string, unknown>) => void
  initialData?: Record<string, unknown>
}

export default function RestaurantProfileStep({ onComplete, initialData }: RestaurantProfileStepProps) {
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
  } = useForm<RestaurantProfileForm>({
    resolver: zodResolver(restaurantProfileSchema),
    defaultValues: {
      name: (initialData?.name as string) || '',
      description: (initialData?.description as string) || '',
      address: (initialData?.address as string) || '',
      phone: (initialData?.phone as string) || '',
      email: (initialData?.email as string) || user?.email || '',
      openingHours: DAYS_OF_WEEK.map(day => ({
        day: day.key,
        isOpen: true,
        openTime: '10:00',
        closeTime: '22:00'
      }))
    }
  })

  const openingHours = watch('openingHours')

  const toggleDayOpen = (index: number) => {
    const newHours = [...openingHours]
    newHours[index].isOpen = !newHours[index].isOpen
    setValue('openingHours', newHours)
  }

  const updateDayTime = (index: number, field: 'openTime' | 'closeTime', value: string) => {
    const newHours = [...openingHours]
    newHours[index][field] = value
    setValue('openingHours', newHours)
  }

  const copyFromPreviousDay = (index: number) => {
    if (index === 0) return
    const newHours = [...openingHours]
    const previousDay = newHours[index - 1]
    newHours[index] = {
      ...newHours[index],
      isOpen: previousDay.isOpen,
      openTime: previousDay.openTime,
      closeTime: previousDay.closeTime
    }
    setValue('openingHours', newHours)
  }

  const setCommonHours = (preset: 'weekday' | 'weekend' | 'all') => {
    const newHours = [...openingHours]
    
    switch (preset) {
      case 'weekday':
        newHours.slice(0, 5).forEach((day, i) => {
          newHours[i] = { ...day, isOpen: true, openTime: '10:00', closeTime: '22:00' }
        })
        break
      case 'weekend':
        newHours.slice(5, 7).forEach((day, i) => {
          newHours[i + 5] = { ...day, isOpen: true, openTime: '12:00', closeTime: '23:00' }
        })
        break
      case 'all':
        newHours.forEach((day, i) => {
          newHours[i] = { ...day, isOpen: true, openTime: '10:00', closeTime: '22:00' }
        })
        break
    }
    setValue('openingHours', newHours)
  }

  const onSubmit = async (data: RestaurantProfileForm) => {
    setIsSubmitting(true)
    try {
      // Call register_restaurant RPC function
      const { data: result, error } = await supabase.rpc('register_restaurant', {
        restaurant_name: data.name,
        restaurant_address: data.address,
        restaurant_description: data.description,
        restaurant_phone: data.phone,
        restaurant_email: data.email
      })

      if (error) throw error

      // Update with opening hours
      if (result?.restaurant_id) {
        const { error: updateError } = await supabase
          .from('restaurants')
          .update({ 
            opening_hours: JSON.stringify(data.openingHours)
          })
          .eq('id', result.restaurant_id)

        if (updateError) throw updateError
      }

      onComplete({
        ...data,
        restaurant_id: result?.restaurant_id,
        slug: result?.slug
      })
    } catch (error) {
      console.error('Error saving restaurant profile:', error)
      alert('Det oppstod en feil ved lagring. Prøv igjen.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Restaurantprofil
        </h2>
        <p className="text-slate-600">
          Opprett din restaurantprofil med grunnleggende informasjon
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-amber-500" />
              Grunnleggende informasjon
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold text-slate-700">
                Restaurantnavn *
              </Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="f.eks. Mama Mia Pizza"
                className={`h-12 text-base transition-all duration-200 ${
                  errors.name 
                    ? 'border-red-400 focus:ring-red-400 bg-red-50' 
                    : 'border-slate-300 focus:border-amber-400 focus:ring-amber-400 bg-white hover:border-slate-400'
                }`}
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <span className="text-red-500">⚠</span>
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-semibold text-slate-700">
                Beskrivelse *
              </Label>
              <textarea
                id="description"
                {...register('description')}
                placeholder="Beskriv restauranten din, spesialiteter, og hva som gjør dere unike..."
                className={`w-full p-4 border rounded-lg resize-none h-28 text-base transition-all duration-200 focus:ring-2 focus:ring-offset-2 ${
                  errors.description 
                    ? 'border-red-400 focus:ring-red-400 bg-red-50' 
                    : 'border-slate-300 focus:border-amber-400 focus:ring-amber-400 bg-white hover:border-slate-400'
                }`}
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <span className="text-red-500">⚠</span>
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Controller
                name="address"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <AddressLookupInput
                    value={value}
                    onChange={onChange}
                    label="Adresse *"
                    placeholder="f.eks. Storgata 123, 0184 Oslo"
                    error={!!errors.address}
                  />
                )}
              />
              {errors.address && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <span className="text-red-500">⚠</span>
                  {errors.address.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="card-enhanced">
          <CardHeader className="card-header-enhanced">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-800">
              <Phone className="h-5 w-5 text-amber-500" />
              Kontaktinformasjon
            </CardTitle>
          </CardHeader>
          <CardContent className="card-content-enhanced space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-semibold text-slate-700">
                Telefonnummer *
              </Label>
              <Controller
                name="phone"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <div className={`phone-input-wrapper ${errors.phone ? 'error' : ''}`}>
                    <PhoneInput
                      international
                      defaultCountry="NO"
                      value={value}
                      onChange={onChange}
                      placeholder="f.eks. +47 12 34 56 78"
                      className="phone-input-enhanced"
                    />
                  </div>
                )}
              />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <span className="text-red-500">⚠</span>
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold text-slate-700">
                E-postadresse *
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="f.eks. post@restauranten.no"
                className={`h-12 text-base transition-all duration-200 ${
                  errors.email 
                    ? 'border-red-400 focus:ring-red-400 bg-red-50' 
                    : 'border-slate-300 focus:border-amber-400 focus:ring-amber-400 bg-white hover:border-slate-400'
                }`}
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <span className="text-red-500">⚠</span>
                  {errors.email.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Opening Hours */}
        <Card className="card-enhanced">
          <CardHeader className="card-header-enhanced">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-800">
              <Clock className="h-5 w-5 text-amber-500" />
              Åpningstider
            </CardTitle>
            <div className="flex gap-2 flex-wrap mt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCommonHours('weekday')}
                className="bg-white hover:bg-amber-50 hover:border-amber-300 transition-all duration-200"
              >
                Standard ukedag (10-22)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCommonHours('weekend')}
                className="bg-white hover:bg-amber-50 hover:border-amber-300 transition-all duration-200"
              >
                Helg (12-23)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCommonHours('all')}
                className="bg-white hover:bg-amber-50 hover:border-amber-300 transition-all duration-200"
              >
                Alle dager (10-22)
              </Button>
            </div>
          </CardHeader>
          <CardContent className="card-content-enhanced space-y-3">
            {DAYS_OF_WEEK.map((day, index) => (
              <div 
                key={day.key} 
                className={`opening-hours-day ${!openingHours[index]?.isOpen ? 'closed' : ''}`}
              >
                <div className="w-24 font-semibold text-slate-700">
                  {day.label}
                </div>
                
                <Button
                  type="button"
                  variant={openingHours[index]?.isOpen ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleDayOpen(index)}
                  className={`w-20 transition-all duration-200 ${
                    openingHours[index]?.isOpen 
                      ? 'bg-green-600 hover:bg-green-700 text-white' 
                      : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {openingHours[index]?.isOpen ? 'Åpen' : 'Stengt'}
                </Button>

                {openingHours[index]?.isOpen && (
                  <>
                    <input
                      type="time"
                      value={openingHours[index]?.openTime || '10:00'}
                      onChange={(e) => updateDayTime(index, 'openTime', e.target.value)}
                    />
                    <span className="text-slate-500 font-medium">til</span>
                    <input
                      type="time"
                      value={openingHours[index]?.closeTime || '22:00'}
                      onChange={(e) => updateDayTime(index, 'closeTime', e.target.value)}
                    />
                    {index > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => copyFromPreviousDay(index)}
                        title="Kopier fra forrige dag"
                        className="ml-2 hover:bg-amber-100 hover:text-amber-700 transition-all duration-200"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    )}
                  </>
                )}
              </div>
            ))}
            
            {errors.openingHours && (
              <p className="text-red-500 text-sm mt-3 flex items-center gap-1">
                <span className="text-red-500">⚠</span>
                {errors.openingHours.message}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="pt-6 border-t border-slate-200">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-14 text-base font-semibold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none rounded-xl"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Lagrer restaurantprofil...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span>Lagre restaurantprofil</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
} 