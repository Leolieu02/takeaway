'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { XCircle, ArrowLeft, CreditCard, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function CancelPage() {
  const router = useRouter();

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

      {/* Cancel Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl p-8 md:p-12 shadow-2xl text-center"
        >
          <XCircle className="h-20 w-20 text-amber-500 mx-auto mb-6" />
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Betaling avbrutt
          </h1>
          
          <p className="text-lg text-gray-600 mb-8">
            Din bestilling er ikke fullført ennå. Handlekurven din er fortsatt lagret og venter på deg.
          </p>

          {/* Reassurance */}
          <div className="bg-blue-50 rounded-lg p-6 mb-8 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">Ikke bekymre deg!</h3>
            <p className="text-blue-800">
              Varene dine er fortsatt i handlekurven. Du kan prøve betalingen igjen eller 
              fortsette å handle på menyen vår.
            </p>
          </div>

          {/* Possible Reasons */}
          <div className="text-left mb-8">
            <h3 className="font-semibold text-gray-900 mb-4 text-center">Vanlige årsaker til avbrudd:</h3>
            <ul className="text-gray-600 space-y-2 max-w-md mx-auto">
              <li>• Betalingen ble avbrutt av deg</li>
              <li>• Nettverksproblemer eller timeout</li>
              <li>• Utilstrekkelige midler på kortet</li>
              <li>• Kort utløpt eller blokkert</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button 
              onClick={() => router.push('/checkout')}
              className="bg-slate-900 hover:bg-slate-800 flex items-center space-x-2"
              size="lg"
            >
              <CreditCard className="h-5 w-5" />
              <span>Prøv betaling igjen</span>
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => router.push('/')}
              className="flex items-center space-x-2"
              size="lg"
            >
              <ShoppingCart className="h-5 w-5" />
              <span>Fortsett å handle</span>
            </Button>
          </div>

          {/* Help Section */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="font-semibold text-gray-900 mb-3">Trenger du hjelp?</h3>
            <p className="text-gray-600 mb-4">
              Hvis du fortsetter å oppleve problemer med betalingen, kan du kontakte oss direkte.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                variant="ghost"
                onClick={() => window.location.href = 'tel:+4712345678'}
                className="text-blue-600 hover:text-blue-800"
              >
                📞 Ring oss: +47 123 45 678
              </Button>
              
              <Button 
                variant="ghost"
                onClick={() => window.location.href = 'mailto:hjelp@thaitakeaway.no'}
                className="text-blue-600 hover:text-blue-800"
              >
                ✉️ Send e-post
              </Button>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Handlekurven din lagres i 30 minutter. Du kan trygt navigere bort og komme tilbake senere.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
} 