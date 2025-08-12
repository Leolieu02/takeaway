'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle, Clock, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface OrderDetails {
  orderNumber: string;
  estimatedTime: string;
  amountPaid?: number;
  currency?: string;
  customerEmail?: string;
  pickupInfo?: string;
  sessionData?: {
    id: string;
    status: string;
    amountTotal: number;
    currency: string;
    customerEmail: string;
    metadata: Record<string, string>;
  };
}

function SuccessPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [loading, setLoading] = useState(true);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);

  useEffect(() => {
    if (sessionId) {
      // Fetch session details from Stripe
      const fetchSessionDetails = async () => {
        try {
          const response = await fetch(`/api/get-session?session_id=${sessionId}`);
          if (response.ok) {
            const sessionData = await response.json();
            setOrderDetails({
              orderNumber: `TH-${sessionId.slice(-6).toUpperCase()}`,
              estimatedTime: '15-25',
              amountPaid: sessionData.amountTotal ? (sessionData.amountTotal / 100) : undefined,
              currency: sessionData.currency || 'nok',
              customerEmail: sessionData.customerEmail,
              pickupInfo: sessionData.metadata?.pickupDisplay || undefined,
              sessionData: sessionData
            });
          } else {
            // Fallback to mock data if API fails
            setOrderDetails({
              orderNumber: `TH-${Date.now().toString().slice(-6)}`,
              estimatedTime: '15-25',
            });
          }
        } catch (error) {
          console.error('Error fetching session details:', error);
          // Fallback to mock data
          setOrderDetails({
            orderNumber: `TH-${Date.now().toString().slice(-6)}`,
            estimatedTime: '15-25',
          });
        }
        setLoading(false);
      };

      fetchSessionDetails();
    } else {
      setLoading(false);
    }
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Bekrefter din betaling...</p>
        </div>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Ingen bestilling funnet</h2>
          <p className="text-gray-600 mb-6">Det ser ut som du kom hit ved en feil.</p>
          <Button onClick={() => router.push('/')} className="bg-slate-900 hover:bg-slate-800">
            Tilbake til meny
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Button 
            variant="ghost" 
            onClick={() => router.push('/')}
            className="hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Tilbake til meny
          </Button>
        </div>
      </div>

      {/* Success Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-8 md:p-12 shadow-2xl text-center"
        >
          <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Betaling bekreftet!
          </h1>
          
          <p className="text-lg text-gray-600 mb-8">
            Takk for din bestilling. Vi har mottatt betalingen din og begynner å tilberede maten nå.
          </p>

          {orderDetails && (
            <div className="space-y-6 mb-8">
              {/* Order Number */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-2">Bestillingsnummer</h3>
                <p className="text-2xl font-bold text-blue-600">{orderDetails.orderNumber}</p>
              </div>

              {/* Payment Confirmation */}
              {orderDetails.amountPaid && (
                <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                  <h3 className="font-semibold text-green-900 mb-2">Betaling bekreftet</h3>
                  <p className="text-2xl font-bold text-green-600">
                    {orderDetails.amountPaid} {orderDetails.currency?.toUpperCase()}
                  </p>
                  {orderDetails.customerEmail && (
                    <p className="text-sm text-green-700 mt-2">
                      Kvittering sendt til: {orderDetails.customerEmail}
                    </p>
                  )}
                </div>
              )}

              {/* Pickup Information */}
              {orderDetails.pickupInfo && (
                <div className="bg-amber-50 rounded-lg p-6 border border-amber-200">
                  <h3 className="font-semibold text-amber-900 mb-2">Hentetidspunkt</h3>
                  <p className="text-amber-800">{orderDetails.pickupInfo}</p>
                </div>
              )}

              {/* Estimated Time */}
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <div className="flex items-center justify-center space-x-3 mb-2">
                  <Clock className="h-6 w-6 text-blue-600" />
                  <h3 className="font-semibold text-blue-900">Estimert tilberedningstid</h3>
                </div>
                <p className="text-3xl font-bold text-blue-600">{orderDetails.estimatedTime} minutter</p>
              </div>

              {/* Instructions */}
              <div className="bg-amber-50 rounded-lg p-6 border border-amber-200">
                <h3 className="font-semibold text-amber-900 mb-2">Henting</h3>
                <p className="text-amber-800">
                  Du vil motta en SMS når maten er klar for henting. 
                  Ta med bestillingsnummeret ditt når du kommer.
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => router.push('/')}
              className="bg-slate-900 hover:bg-slate-800"
            >
              Bestill mer mat
            </Button>
            <Button 
              variant="outline"
              onClick={() => window.print()}
            >
              Skriv ut kvittering
            </Button>
          </div>

          {/* Additional Info */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Har du spørsmål om din bestilling? Kontakt oss på telefon eller kom innom restauranten.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Laster...</p>
        </div>
      </div>
    }>
      <SuccessPageContent />
    </Suspense>
  );
} 