'use client';

import React, { useEffect, useState, Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Building2, Copy, CheckCircle, Clock, ArrowLeft, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

interface BankTransferOrder {
  orderId: string;
  referenceNumber: string;
  status: string;
  totalAmount: number;
  currency: string;
  paymentDeadline: string;
  bankDetails: {
    accountNumber: string;
    bankName: string;
    accountHolder: string;
    iban: string;
    bic: string;
  };
  createdAt: string;
}

function BankTransferOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const referenceNumber = searchParams.get('ref');
  
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<BankTransferOrder | null>(null);
  const [copiedField, setCopiedField] = useState<string>('');

  useEffect(() => {
    if (orderId && referenceNumber) {
      fetchOrderDetails();
    } else {
      setLoading(false);
    }
  }, [orderId, referenceNumber]);

  const fetchOrderDetails = useCallback(async () => {
    try {
      const response = await fetch(`/api/create-bank-transfer-order?orderId=${orderId}&ref=${referenceNumber}`);
      if (response.ok) {
        const orderData = await response.json();
        setOrder(orderData);
      } else {
        console.error('Failed to fetch order details');
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
    } finally {
      setLoading(false);
    }
  }, [orderId, referenceNumber]);

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(''), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const formatDateTime = (isoString: string) => {
    return new Date(isoString).toLocaleString('no-NO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Laster ordredetaljer...</p>
        </div>
      </div>
    );
  }

  if (!orderId || !referenceNumber || !order) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Ordre ikke funnet</h2>
          <p className="text-gray-600 mb-6">Kunne ikke finne ordren med de oppgitte detaljene.</p>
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

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Order Confirmation Header */}
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-8 text-center">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Ordre opprettet!</h1>
              <p className="text-lg text-gray-700 mb-4">
                Takk for din bestilling. Følg instruksjonene nedenfor for å fullføre betalingen.
              </p>
              <div className="flex items-center justify-center space-x-4">
                <Badge variant="outline" className="text-lg px-4 py-2">
                  Ordre #{order.orderId}
                </Badge>
                <Badge className="bg-orange-100 text-orange-800 text-lg px-4 py-2">
                  {order.totalAmount} {order.currency}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Payment Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-xl">
                <Building2 className="h-6 w-6 mr-3 text-blue-600" />
                Betalingsinstruksjoner
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="h-5 w-5 text-amber-600" />
                  <span className="font-semibold text-amber-800">Viktig: Betalingsfrist</span>
                </div>
                <p className="text-amber-700">
                  Betalingen må være registrert innen <strong>{formatDateTime(order.paymentDeadline)}</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Bank Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Bankopplysninger</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Mottaker:</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{order.bankDetails.accountHolder}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(order.bankDetails.accountHolder, 'accountHolder')}
                          className="h-6 w-6 p-0"
                        >
                          {copiedField === 'accountHolder' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Kontonummer:</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{order.bankDetails.accountNumber}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(order.bankDetails.accountNumber, 'accountNumber')}
                          className="h-6 w-6 p-0"
                        >
                          {copiedField === 'accountNumber' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Bank:</span>
                      <span className="font-medium">{order.bankDetails.bankName}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Betalingsdetaljer</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm text-gray-600">Beløp:</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-blue-800 text-lg">
                          {order.totalAmount} {order.currency}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(order.totalAmount.toString(), 'amount')}
                          className="h-6 w-6 p-0"
                        >
                          {copiedField === 'amount' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-sm text-gray-600">Referanse:</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-green-800">{order.referenceNumber}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(order.referenceNumber, 'reference')}
                          className="h-6 w-6 p-0"
                        >
                          {copiedField === 'reference' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Melding:</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">Bestilling {order.orderId}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(`Bestilling ${order.orderId}`, 'message')}
                          className="h-6 w-6 p-0"
                        >
                          {copiedField === 'message' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* International Transfer Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">For internasjonale overføringer:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">IBAN:</span>
                    <span className="font-medium">{order.bankDetails.iban}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">BIC/SWIFT:</span>
                    <span className="font-medium">{order.bankDetails.bic}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Neste steg</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">1</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Utfør bankoverføring</h4>
                    <p className="text-gray-600 text-sm">
                      Bruk informasjonen ovenfor til å overføre beløpet fra din bank.
                      Husk å inkludere referansenummeret.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Vent på bekreftelse</h4>
                    <p className="text-gray-600 text-sm">
                      Vi begynner å tilberede maten din når betalingen er registrert (1-3 virkedager).
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">3</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Hent din bestilling</h4>
                    <p className="text-gray-600 text-sm">
                      Du vil motta beskjed når maten er klar for henting.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => window.print()} variant="outline" size="lg">
              Skriv ut instruksjoner
            </Button>
            <Button onClick={() => router.push('/')} className="bg-slate-900 hover:bg-slate-800" size="lg">
              Bestill mer mat
            </Button>
          </div>

          {/* Contact Information */}
          <Card className="border-gray-200">
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Trenger du hjelp?</h3>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  variant="ghost"
                  onClick={() => window.location.href = 'tel:+4712345678'}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Ring oss: +47 123 45 678
                </Button>
                
                <Button 
                  variant="ghost"
                  onClick={() => window.location.href = 'mailto:hjelp@thaitakeaway.no'}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Send e-post
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default function BankTransferOrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Laster...</p>
        </div>
      </div>
    }>
      <BankTransferOrderContent />
    </Suspense>
  );
} 