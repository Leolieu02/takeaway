'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Globe, Check, ExternalLink, Store, Menu, Settings } from 'lucide-react'

interface Props {
  onComplete: () => void
  restaurantData?: Record<string, unknown>
}

export default function GoLiveStep({ onComplete, restaurantData }: Props) {
  const [isGoingLive, setIsGoingLive] = useState(false)

  const handleGoLive = async () => {
    setIsGoingLive(true)
    try {
      await onComplete()
    } catch (error) {
      console.error('Error going live:', error)
      setIsGoingLive(false)
    }
  }

  const checklistItems = [
    {
      title: 'Restaurant profil',
      description: 'Navn, adresse og kontaktinformasjon',
      completed: !!(restaurantData?.name && restaurantData?.address),
      icon: Store,
    },
    {
      title: 'Meny',
      description: 'Minst én rett er lagt til',
      completed: !!(restaurantData?.menuItems && Array.isArray(restaurantData.menuItems) && restaurantData.menuItems.length > 0),
      icon: Menu,
    },
    {
      title: 'Innstillinger',
      description: 'Grunnleggende konfigurasjon er ferdig',
      completed: true, // Always true since we've reached this step
      icon: Settings,
    },
  ]

  const allCompleted = checklistItems.every(item => item.completed)

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Globe className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Klar til å gå live!
        </h2>
        <p className="text-slate-600">
          Sjekk at alt ser bra ut før du publiserer restauranten din
        </p>
      </div>

      {/* Checklist */}
      <Card>
        <CardHeader>
          <CardTitle>Setup sjekkliste</CardTitle>
          <CardDescription>
            Sørg for at alle punktene er fullført
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {checklistItems.map((item, index) => {
              const Icon = item.icon
              return (
                <div key={index} className="flex items-center space-x-4">
                  <div className={`
                    flex items-center justify-center w-8 h-8 rounded-full
                    ${item.completed 
                      ? 'bg-green-500 text-white' 
                      : 'bg-slate-200 text-slate-400'
                    }
                  `}>
                    {item.completed ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900">{item.title}</h4>
                    <p className="text-sm text-slate-600">{item.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Forhåndsvisning</CardTitle>
          <CardDescription>
            Slik vil restauranten din se ut for kundene
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-6 bg-slate-50">
            <div className="text-center mb-6">
              {restaurantData?.logo_url && typeof restaurantData.logo_url === 'string' ? (
                <Image 
                  src={restaurantData.logo_url} 
                  alt="Restaurant logo"
                  width={64}
                  height={64}
                  className="mx-auto mb-4 rounded-full object-cover"
                />
              ) : null}
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                {(restaurantData?.name as string) || 'Restaurantnavn'}
              </h3>
              <p className="text-slate-600 mb-4">
                {(restaurantData?.description as string) || 'Beskrivelse av restauranten'}
              </p>
              <div className="flex items-center justify-center text-sm text-slate-500">
                📍 {(restaurantData?.address as string) || 'Adresse'}
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-sm text-slate-500 mb-4">
                URL: yourdomain.com/r/{(restaurantData?.slug as string) || 'restaurant-slug'}
              </p>
              <div className="flex justify-center">
                <Button variant="outline" size="sm" disabled>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Forhåndsvis live side
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Go Live Button */}
      <div className="text-center">
        {allCompleted ? (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-center mb-2">
                <Check className="h-5 w-5 text-green-600 mr-2" />
                <span className="text-green-800 font-medium">Klar til publisering!</span>
              </div>
              <p className="text-green-700 text-sm">
                Alle krav er oppfylt. Du kan nå publisere restauranten din.
              </p>
            </div>
            
            <Button
              onClick={handleGoLive}
              disabled={isGoingLive}
              size="lg"
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
            >
              {isGoingLive ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Publiserer...
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4 mr-2" />
                  Gå live nå!
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-center justify-center mb-2">
              <Globe className="h-5 w-5 text-amber-600 mr-2" />
              <span className="text-amber-800 font-medium">Fullfør setup først</span>
            </div>
            <p className="text-amber-700 text-sm">
              Du må fullføre alle punktene i sjekklisten før du kan publisere.
            </p>
          </div>
        )}
      </div>
    </div>
  )
} 