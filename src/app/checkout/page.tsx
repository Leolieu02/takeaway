'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShoppingBag, User, CreditCard, Lock, Calendar, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { motion } from 'framer-motion';
import PhoneInput, { validateNorwegianPhone } from '@/components/PhoneInput';
import PaymentMethodSelector, { PaymentMethod } from '@/components/PaymentMethodSelector';

export default function CheckoutPage() {
  const router = useRouter();
  const { state } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  const [orderPlaced] = useState(false);

  // Customer details state
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const [phoneError, setPhoneError] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>('stripe');
  const [processingPayment, setProcessingPayment] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setCustomerDetails(prev => ({ ...prev, [field]: value }));
    
    // Validate phone number when it changes
    if (field === 'phone') {
      const error = validateNorwegianPhone(value, true);
      setPhoneError(error);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedPaymentMethod) {
      alert('Vennligst velg en betalingsmåte');
      return;
    }

    setIsLoading(true);
    setProcessingPayment(true);
    
    try {
      // Create Stripe checkout session
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: state.items,
          customerDetails,
          pickupInfo: state.pickupInfo,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Error creating payment:', error);
      alert('Det oppstod en feil ved opprettelse av betalingssession. Prøv igjen.');
      setIsLoading(false);
      setProcessingPayment(false);
    }
  };

  const isFormValid = () => {
    return customerDetails.name && 
           customerDetails.email && 
           customerDetails.phone && 
           !phoneError &&
           selectedPaymentMethod;
  };

  if (state.items.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Handlekurven er tom</h2>
          <p className="text-gray-600 mb-6">Du må legge til noen retter før du kan bestille.</p>
          <Button onClick={() => router.push('/')} className="bg-slate-900 hover:bg-slate-800">
            Tilbake til meny
          </Button>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-12 shadow-2xl text-center max-w-md"
        >
          <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Bestilling bekreftet!</h2>
          <p className="text-gray-600 mb-6">
            Takk for din bestilling. Vi begynner å tilberede maten din nå.
          </p>
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="font-semibold text-gray-900">Estimert tilberedningstid</p>
            <p className="text-2xl font-bold text-blue-600">{state.totalEstimatedTime} minutter</p>
          </div>
          <p className="text-sm text-gray-500">Du blir automatisk sendt tilbake til menyen...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-2 sm:py-6">
            {/* Mobile Layout - Stacked */}
            <div className="sm:hidden">
              <div className="flex items-center justify-center relative">
                <Button 
                  variant="outline" 
                  onClick={() => router.back()}
                  className="hover:bg-gray-100 w-10 h-10 p-0 rounded-full border-2 absolute left-0"
                  size="sm"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="text-center">
                  <h1 className="text-xl font-bold text-gray-900">Kasse</h1>
                  <p className="text-sm text-gray-600">Fullfør din bestilling</p>
                </div>
                <div className="absolute right-0">
                  <Lock className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </div>

            {/* Desktop Layout - Horizontal */}
            <div className="hidden sm:flex items-center justify-center relative">
              <Button 
                variant="outline" 
                onClick={() => router.back()}
                className="hover:bg-gray-100 absolute left-0 border-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Tilbake
              </Button>
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900">Kasse</h1>
                <p className="text-gray-600">Fullfør din bestilling</p>
              </div>
              <div className="flex items-center space-x-2 absolute right-0">
                <Lock className="h-5 w-5 text-green-600" />
                <span className="text-sm text-green-600 font-medium">Sikker betaling</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Forms */}
          <div className="space-y-8">
            {/* Customer Details */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <User className="h-5 w-5 mr-3 text-blue-600" />
                Kontaktinformasjon
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Fullt navn *</Label>
                  <Input 
                    id="name"
                    value={customerDetails.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="mt-1"
                    placeholder="Ola Nordmann"
                  />
                </div>
                <div>
                  <PhoneInput
                    value={customerDetails.phone}
                    onChange={(value) => handleInputChange('phone', value)}
                    label="Telefonnummer"
                    required={true}
                    placeholder="+47 123 45 678"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="email">E-post *</Label>
                  <Input 
                    id="email"
                    type="email"
                    value={customerDetails.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="mt-1"
                    placeholder="ola@example.com"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <CreditCard className="h-5 w-5 mr-3 text-blue-600" />
                Betalingsmåte
              </h2>
              
              <PaymentMethodSelector
                selectedMethod={selectedPaymentMethod}
                onMethodSelect={setSelectedPaymentMethod}
                amount={state.totalPrice}
              />
              
                             {/* Payment method info */}
               <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                 <div className="flex items-center space-x-2 text-blue-800 mb-2">
                   <Lock className="h-4 w-4" />
                   <span className="font-medium">Sikker kortbetaling</span>
                 </div>
                 <p className="text-sm text-blue-700">
                   Du blir omdirigert til Stripe sin sikre betalingsside for å fullføre transaksjonen.
                 </p>
                 <ul className="text-xs text-blue-600 space-y-1 mt-2">
                   <li>• Alle store betalingskort akseptert</li>
                   <li>• SSL-kryptert og PCI-kompatibel</li>
                   <li>• Ingen kortinformasjon lagres på våre servere</li>
                 </ul>
               </div>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div>
            <div className="bg-white rounded-2xl p-8 shadow-lg sticky top-32">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <ShoppingBag className="h-5 w-5 mr-3 text-blue-600" />
                Bestillingsoversikt
              </h2>

              {/* Order Items */}
              <div className="space-y-4 mb-6">
                {state.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-b-0">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.dish.name}</h4>
                      <div className="text-sm text-gray-600 space-y-1 mt-1">
                        {item.selectedSize && <div>Størrelse: {item.selectedSize.name}</div>}
                        {item.selectedSpiceLevel && <div>Styrke: {item.selectedSpiceLevel.name}</div>}
                        {item.selectedCustomizations.length > 0 && (
                          <div>Tilpasninger: {item.selectedCustomizations.map(c => c.name).join(', ')}</div>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge variant="secondary">Antall: {item.quantity}</Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-gray-900">{item.totalPrice} kr</span>
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="my-6" />

              {/* Totals */}
              <div className="space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{state.totalPrice} kr</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Gebyr</span>
                  <span>0 kr</span>
                </div>
                <Separator />
                <div className="flex justify-between text-xl font-bold text-gray-900">
                  <span>Total</span>
                  <span>{state.totalPrice} kr</span>
                </div>
              </div>

              <Separator className="my-6" />

              {/* Pickup Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center space-x-2 text-gray-800 mb-2">
                  <Calendar className="h-4 w-4" />
                  <span className="font-medium">Hentetidspunkt</span>
                </div>
                <p className="text-gray-600">
                  {state.pickupInfo?.displayText || 'Ikke valgt'}
                </p>
                <div className="flex items-center space-x-2 text-gray-800 mt-3">
                  <Clock className="h-4 w-4" />
                  <span className="font-medium">Tilberedningstid</span>
                </div>
                <p className="text-gray-600">{state.totalEstimatedTime} minutter</p>
              </div>

              {/* Place Order Button */}
              <Button 
                onClick={handlePlaceOrder}
                disabled={!isFormValid() || isLoading || processingPayment}
                className="w-full py-4 text-lg font-semibold bg-slate-900 hover:bg-slate-800 disabled:opacity-50"
                size="lg"
              >
                {isLoading || processingPayment ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Omdirigerer til Stripe...</span>
                  </div>
                ) : (
                  `Gå til betaling - ${state.totalPrice} kr`
                )}
              </Button>

              <p className="text-xs text-gray-500 text-center mt-4">
                Du blir omdirigert til Stripe sin sikre betalingsside for å fullføre kjøpet.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 