'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Clock, User, Phone, Mail, MessageSquare, Utensils, Flame, Plus, Coffee } from 'lucide-react';

interface OrderItem {
  name: string;
  quantity: number;
  amount: number;
}

interface DetailedOrder {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  items: number;
  itemsDetails: OrderItem[];
  totalAmount: number;
  currency: string;
  paymentStatus: string;
  orderStatus: string;
  pickupInfo: {
    date?: string;
    time?: string;
    displayText?: string;
  };
  createdAt: string;
  stripeSessionId: string;
}

interface DetailedOrderViewProps {
  order: DetailedOrder;
  onStatusChange?: (orderId: string, newStatus: string) => void;
}

export default function DetailedOrderView({ order }: DetailedOrderViewProps) {
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('no-NO', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('no-NO', {
      style: 'currency',
      currency: 'NOK'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'preparing': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'ready': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Bekreftet';
      case 'preparing': return 'Tilberedes';
      case 'ready': return 'Klar for henting';
      case 'completed': return 'Fullført';
      default: return status;
    }
  };

  // Parse the item description to extract customizations
  const parseItemDetails = (itemName: string) => {
    const lines = itemName.split('\n');
    const dishName = lines[0];
    const details: {
      size?: string;
      spiceLevel?: string;
      customizations?: string[];
      drink?: string;
      comment?: string;
    } = {};

    lines.slice(1).forEach(line => {
      if (line.startsWith('Størrelse:')) {
        details.size = line.replace('Størrelse:', '').trim();
      } else if (line.startsWith('Styrke:')) {
        details.spiceLevel = line.replace('Styrke:', '').trim();
      } else if (line.startsWith('Tilpasninger:')) {
        details.customizations = line.replace('Tilpasninger:', '').split(',').map(c => c.trim());
      } else if (line.startsWith('Drikke:')) {
        details.drink = line.replace('Drikke:', '').trim();
      } else if (line.startsWith('Kommentar:')) {
        details.comment = line.replace('Kommentar:', '').trim();
      }
    });

    return { dishName, details };
  };

  // Debug logging
  console.log('DetailedOrderView - Order data:', order);
  console.log('DetailedOrderView - Items details:', order.itemsDetails);

  return (
    <div className="space-y-4 p-2">
      {/* Mobile-First Order Header */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <CardTitle className="text-xl sm:text-2xl truncate">{order.orderId}</CardTitle>
              <p className="text-gray-600 flex items-center space-x-2 mt-1 text-sm">
                <Clock className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">Bestilt {formatTime(order.createdAt)}</span>
              </p>
            </div>
            <Badge className={`${getStatusColor(order.orderStatus)} text-sm px-3 py-1 flex-shrink-0`}>
              {getStatusText(order.orderStatus)}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4">
        {/* Main Order Details - Mobile First */}
        <div className="lg:col-span-2 space-y-4">
          {/* Items to Prepare */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Utensils className="h-5 w-5 flex-shrink-0" />
                <span>Retter å tilberede</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.itemsDetails.map((item, index) => {
                console.log(`Item ${index}:`, item);
                const { dishName, details } = parseItemDetails(item.name);
                console.log(`Parsed - Dish: ${dishName}, Details:`, details);
                
                return (
                  <div key={index} className="bg-gray-50 rounded-lg p-3 border overflow-hidden">
                    {/* Header with dish name and price - mobile responsive */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-lg text-gray-900 break-words">{dishName}</h3>
                        {item.name !== dishName && (
                          <p className="text-sm text-gray-600 mt-1 break-words">{item.name}</p>
                        )}
                      </div>
                      <div className="flex items-center space-x-3 flex-shrink-0">
                        <Badge variant="secondary" className="text-sm px-2 py-1">
                          {item.quantity}x
                        </Badge>
                        <span className="font-semibold text-green-600 text-sm">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                    </div>

                    {/* Raw data display for debugging */}
                    <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs">
                      <strong>Debug - Full item data:</strong>
                      <pre className="whitespace-pre-wrap break-all">{JSON.stringify(item, null, 2)}</pre>
                    </div>

                    {/* Customizations Display */}
                    {(details.size || details.spiceLevel || details.customizations?.length || details.drink || details.comment) ? (
                      <div className="bg-white rounded p-3 border-l-4 border-l-orange-400">
                        <h4 className="font-medium text-orange-800 text-sm uppercase tracking-wide mb-2">
                          Tilpasninger
                        </h4>
                        
                        <div className="space-y-2">
                          {details.size && (
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 text-xs">
                                📏 {details.size}
                              </Badge>
                            </div>
                          )}
                          
                          {details.spiceLevel && (
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="outline" className="bg-red-50 text-red-700 text-xs">
                                <Flame className="h-3 w-3 mr-1" />
                                {details.spiceLevel}
                              </Badge>
                            </div>
                          )}
                          
                          {details.customizations && details.customizations.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {details.customizations.map((customization, idx) => (
                                <Badge key={idx} variant="outline" className="bg-green-50 text-green-700 text-xs">
                                  <Plus className="h-3 w-3 mr-1" />
                                  {customization}
                                </Badge>
                              ))}
                            </div>
                          )}
                          
                          {details.drink && (
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="outline" className="bg-purple-50 text-purple-700 text-xs">
                                <Coffee className="h-3 w-3 mr-1" />
                                {details.drink}
                              </Badge>
                            </div>
                          )}
                          
                          {details.comment && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
                              <div className="flex items-start space-x-2">
                                <MessageSquare className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-yellow-800">Spesiell ønsker:</p>
                                  <p className="text-sm text-yellow-700 break-words">{details.comment}</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-100 rounded p-3 text-center">
                        <p className="text-sm text-gray-600">Ingen spesielle tilpasninger</p>
                      </div>
                    )}
                  </div>
                );
              })}
              
              <Separator className="my-4" />
              
              <div className="flex justify-between items-center text-lg font-bold bg-gray-50 rounded-lg p-3">
                <span>Total:</span>
                <span className="text-green-600">{formatCurrency(order.totalAmount)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Info - Mobile First */}
        <div className="space-y-4">
          {/* Customer Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-lg">
                <User className="h-5 w-5 flex-shrink-0" />
                <span>Kunde</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="font-semibold text-lg break-words">{order.customerName}</p>
              </div>
              
              {order.customerPhone && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Phone className="h-4 w-4 flex-shrink-0" />
                  <a href={`tel:${order.customerPhone}`} className="hover:text-blue-600 break-all">
                    {order.customerPhone}
                  </a>
                </div>
              )}
              
              {order.customerEmail && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="h-4 w-4 flex-shrink-0" />
                  <a href={`mailto:${order.customerEmail}`} className="hover:text-blue-600 break-all">
                    {order.customerEmail}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pickup Info */}
          {order.pickupInfo?.displayText && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2 text-lg">
                  <Clock className="h-5 w-5 flex-shrink-0" />
                  <span>Henting</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                  <p className="font-semibold text-blue-900 break-words">
                    {order.pickupInfo.displayText}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Status Timeline */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className={`p-2 rounded-lg ${order.orderStatus === 'confirmed' ? 'bg-blue-100 border border-blue-200' : 'bg-gray-100'}`}>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${order.orderStatus === 'confirmed' ? 'bg-blue-600' : 'bg-gray-400'}`} />
                    <span className="text-sm font-medium">Bekreftet</span>
                  </div>
                </div>
                
                <div className={`p-2 rounded-lg ${order.orderStatus === 'preparing' ? 'bg-orange-100 border border-orange-200' : 'bg-gray-100'}`}>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${order.orderStatus === 'preparing' ? 'bg-orange-600' : 'bg-gray-400'}`} />
                    <span className="text-sm font-medium">Tilberedes</span>
                  </div>
                </div>
                
                <div className={`p-2 rounded-lg ${order.orderStatus === 'ready' ? 'bg-green-100 border border-green-200' : 'bg-gray-100'}`}>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${order.orderStatus === 'ready' ? 'bg-green-600' : 'bg-gray-400'}`} />
                    <span className="text-sm font-medium">Klar</span>
                  </div>
                </div>
                
                <div className={`p-2 rounded-lg ${order.orderStatus === 'completed' ? 'bg-gray-100 border border-gray-200' : 'bg-gray-100'}`}>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${order.orderStatus === 'completed' ? 'bg-gray-600' : 'bg-gray-400'}`} />
                    <span className="text-sm font-medium">Fullført</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 