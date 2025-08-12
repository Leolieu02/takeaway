'use client'

import React, { useState } from 'react'
import { CreditCard, Shield, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { motion } from 'framer-motion'

export type PaymentMethod = 'stripe' | 'vipps' | 'klarna' | 'bank-transfer'

interface PaymentMethodOption {
  id: PaymentMethod
  name: string
  description: string
  icon: React.ReactNode
  popular?: boolean
  processing_time: string
  fees?: string
  min_amount?: number
  features: string[]
}

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod | null
  onMethodSelect: (method: PaymentMethod) => void
  amount: number
  className?: string
}

const paymentMethods: PaymentMethodOption[] = [
  {
    id: 'stripe',
    name: 'Kort (Visa/Mastercard)',
    description: 'Betal trygt med ditt bankkort',
    icon: <CreditCard className="h-6 w-6" />,
    popular: true,
    processing_time: 'Øyeblikkelig',
    features: ['Visa, Mastercard, American Express', 'SSL-kryptert', '3D Secure', 'Umiddelbar bekreftelse']
  }
]

export default function PaymentMethodSelector({ 
  selectedMethod, 
  onMethodSelect, 
  amount,
  className = '' 
}: PaymentMethodSelectorProps) {
  const [hoveredMethod, setHoveredMethod] = useState<PaymentMethod | null>(null)

  const getAvailableMethods = () => {
    return paymentMethods.filter(method => {
      if (method.min_amount && amount < method.min_amount) {
        return false
      }
      return true
    })
  }

  const availableMethods = getAvailableMethods()

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Betalingsinformasjon</h3>
        <div className="flex items-center text-sm text-gray-500">
          <Shield className="h-4 w-4 mr-1" />
          SSL-sikret betaling
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {availableMethods.map((method) => (
          <motion.div
            key={method.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onHoverStart={() => setHoveredMethod(method.id)}
            onHoverEnd={() => setHoveredMethod(null)}
          >
            <Card
              className={`cursor-pointer transition-all duration-200 ${
                selectedMethod === method.id
                  ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50'
                  : hoveredMethod === method.id
                  ? 'border-gray-300 shadow-md'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => onMethodSelect(method.id)}
            >
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-lg ${
                    selectedMethod === method.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {method.icon}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-semibold text-gray-900">{method.name}</h4>
                      {method.popular && (
                        <Badge variant="default" className="bg-orange-100 text-orange-800 text-xs">
                          <Star className="h-3 w-3 mr-1" />
                          Populær
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">{method.description}</p>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Behandlingstid:</span>
                        <span className="font-medium text-gray-700">{method.processing_time}</span>
                      </div>
                      
                      {method.fees && (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">Gebyrer:</span>
                          <span className="font-medium text-green-600">{method.fees}</span>
                        </div>
                      )}
                      
                      {method.min_amount && (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">Min. beløp:</span>
                          <span className="font-medium text-gray-700">{method.min_amount} kr</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Features list - show on hover or selection */}
                    {(selectedMethod === method.id || hoveredMethod === method.id) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 pt-3 border-t border-gray-200"
                      >
                        <div className="grid grid-cols-1 gap-1">
                          {method.features.slice(0, 2).map((feature, index) => (
                            <div key={index} className="flex items-center text-xs text-gray-600">
                              <div className="w-1 h-1 bg-green-500 rounded-full mr-2" />
                              {feature}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                  
                  {/* Selection indicator */}
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedMethod === method.id
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {selectedMethod === method.id && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Payment security notice */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-start space-x-3">
          <Shield className="h-5 w-5 text-green-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-gray-900 mb-1">Sikker betaling</h4>
            <p className="text-sm text-gray-600">
              Alle betalinger er kryptert med 256-bit SSL og behandles av sertifiserte betalingsleverandører. 
              Vi lagrer aldri kortinformasjon på våre servere.
            </p>
          </div>
        </div>
      </div>

      {/* Quick method selection buttons for mobile */}
      <div className="md:hidden mt-4">
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {availableMethods.map((method) => (
            <Button
              key={method.id}
              variant={selectedMethod === method.id ? "default" : "outline"}
              size="sm"
              onClick={() => onMethodSelect(method.id)}
              className="flex-shrink-0"
            >
              {method.icon}
              <span className="ml-2">{method.name}</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
} 