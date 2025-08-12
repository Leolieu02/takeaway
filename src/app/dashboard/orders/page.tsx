'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowLeft, RefreshCw, Search, Clock, CheckCircle2, ChefHat, Package, Bell, Eye, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import DetailedOrderView from '@/components/DetailedOrderView';

interface OrderItem {
  name: string;
  quantity: number;
  amount: number;
}

interface Order {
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
  updatedAt: string;
  stripeSessionId: string;
}

interface OrderSummary {
  totalOrders: number;
  totalRevenue: number;
  todayOrders: number;
  statusCounts: Record<string, number>;
  averageOrderValue: number;
}

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState<OrderSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loadingOrderDetails, setLoadingOrderDetails] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        limit: '50',
        summary: 'false', // Ensure we get full detailed data
        ...(statusFilter !== 'all' && { status: statusFilter }),
      });

      // Try Supabase first
      const response = await fetch(`/api/get-supabase-orders?${params}`);
      console.log('Orders page - Fetching from Supabase orders API');
      
      if (response.ok) {
        const data = await response.json();
        console.log('Orders page - Supabase response:', data);
        
        if (data.orders && data.orders.length > 0) {
          setOrders(data.orders);
          setSummary(data.summary || null);
        } else {
          console.log('Orders page - No orders in Supabase, falling back to Stripe');
          // Fallback to Stripe if no Supabase orders
          const stripeParams = new URLSearchParams({
            limit: '50',
            summary: 'false', // Need full data for itemsDetails
            ...(statusFilter !== 'all' && { status: statusFilter }),
          });
          
          const stripeResponse = await fetch(`/api/get-orders?${stripeParams}`);
          if (stripeResponse.ok) {
            const stripeData = await stripeResponse.json();
            console.log('Orders page - Stripe response:', stripeData);
            setOrders(stripeData.orders || []);
            setSummary(stripeData.summary || null);
          } else {
            console.error('Failed to fetch orders from Stripe fallback');
            setOrders([]);
            setSummary(null);
          }
        }
      } else {
        console.log('Orders page - Supabase API failed, trying Stripe fallback');
        // Fallback to Stripe if Supabase API fails
        const stripeParams = new URLSearchParams({
          limit: '50',
          summary: 'false', // Need full data for itemsDetails
          ...(statusFilter !== 'all' && { status: statusFilter }),
        });
        
        const stripeResponse = await fetch(`/api/get-orders?${stripeParams}`);
        if (stripeResponse.ok) {
          const stripeData = await stripeResponse.json();
          console.log('Orders page - Stripe fallback response:', stripeData);
          setOrders(stripeData.orders || []);
          setSummary(stripeData.summary || null);
        } else {
          console.error('Both Supabase and Stripe failed');
          setOrders([]);
          setSummary(null);
        }
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      // Final fallback to Stripe in case of network errors
      try {
        const stripeParams = new URLSearchParams({
          limit: '50',
          summary: 'false', // Need full data for itemsDetails
          ...(statusFilter !== 'all' && { status: statusFilter }),
        });
        
        const stripeResponse = await fetch(`/api/get-orders?${stripeParams}`);
        if (stripeResponse.ok) {
          const stripeData = await stripeResponse.json();
          console.log('Orders page - Error fallback to Stripe:', stripeData);
          setOrders(stripeData.orders || []);
          setSummary(stripeData.summary || null);
        }
      } catch (fallbackError) {
        console.error('Final fallback also failed:', fallbackError);
        setOrders([]);
        setSummary(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  const fetchOrderDetails = async (orderId: string) => {
    try {
      setLoadingOrderDetails(true);
      console.log('Fetching order details for:', orderId);
      const response = await fetch(`/api/get-order-details?orderId=${orderId}`);
      const data = await response.json();

      if (response.ok) {
        setSelectedOrder(data.order);
        console.log('Order details loaded successfully');
      } else {
        console.error('Failed to fetch order details:', data.error);
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
    } finally {
      setLoadingOrderDetails(false);
    }
  };

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/');
      return;
    }
    fetchOrders();
  }, [user, loading, router, fetchOrders]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'preparing': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'ready': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle2 className="h-4 w-4" />;
      case 'preparing': return <ChefHat className="h-4 w-4" />;
      case 'ready': return <Bell className="h-4 w-4" />;
      case 'completed': return <Package className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Bekreftet';
      case 'preparing': return 'Tilberedes';
      case 'ready': return 'Klar';
      case 'completed': return 'Fullført';
      default: return status;
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('no-NO', {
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

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Laster bestillinger...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Tilbake til dashboard</span>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Bestillinger</h1>
              <p className="text-gray-600">Administrer og spor alle bestillinger fra Stripe</p>
            </div>
          </div>
          <Button onClick={fetchOrders} variant="outline" className="flex items-center space-x-2">
            <RefreshCw className="h-4 w-4" />
            <span>Oppdater</span>
          </Button>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Totale bestillinger</p>
                      <p className="text-3xl font-bold text-gray-900">{summary.totalOrders}</p>
                    </div>
                    <Package className="h-8 w-8 text-blue-600" />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {summary.todayOrders} i dag
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total omsetning</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {formatCurrency(summary.totalRevenue)}
                      </p>
                    </div>
                    <div className="text-green-600">💰</div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    Snitt: {formatCurrency(summary.averageOrderValue)}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Klar for henting</p>
                      <p className="text-3xl font-bold text-green-600">
                        {summary.statusCounts.ready || 0}
                      </p>
                    </div>
                    <Bell className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Tilberedes</p>
                      <p className="text-3xl font-bold text-orange-600">
                        {summary.statusCounts.preparing || 0}
                      </p>
                    </div>
                    <ChefHat className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Søk etter kunde, ordre-ID eller e-post..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-gray-400" />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filtrer etter status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle statuser</SelectItem>
                    <SelectItem value="confirmed">Bekreftet</SelectItem>
                    <SelectItem value="preparing">Tilberedes</SelectItem>
                    <SelectItem value="ready">Klar</SelectItem>
                    <SelectItem value="completed">Fullført</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders Table */}
        <Card>
          <CardHeader>
            <CardTitle>Bestillinger ({filteredOrders.length})</CardTitle>
            <CardDescription>
              Alle bestillinger fra Stripe Checkout
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Ingen bestillinger funnet
                </h3>
                <p className="text-gray-600">
                  {orders.length === 0 
                    ? 'Du har ikke mottatt noen bestillinger ennå.'
                    : 'Ingen bestillinger samsvarer med dine søkekriterier.'
                  }
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ordre</TableHead>
                      <TableHead>Kunde</TableHead>
                      <TableHead>Varer</TableHead>
                      <TableHead>Beløp</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Henting</TableHead>
                      <TableHead>Tid</TableHead>
                      <TableHead>Handlinger</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="font-medium">{order.orderId}</div>
                          <div className="text-sm text-gray-500">{order.id.slice(-8)}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{order.customerName}</div>
                          {order.customerEmail && (
                            <div className="text-sm text-gray-500">{order.customerEmail}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{order.items} varer</div>
                          <div className="text-sm text-gray-500">
                            {order.itemsDetails && order.itemsDetails.length > 0 ? (
                              <>
                                {order.itemsDetails.slice(0, 2).map(item => {
                                  // Extract just the dish name (first line) for table display
                                  const dishName = item.name.split('\n')[0];
                                  return dishName;
                                }).join(', ')}
                                {order.itemsDetails.length > 2 && '...'}
                              </>
                            ) : (
                              'Detaljer ikke tilgjengelig'
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{formatCurrency(order.totalAmount)}</div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={`${getStatusColor(order.orderStatus)} flex items-center space-x-1`}
                          >
                            {getStatusIcon(order.orderStatus)}
                            <span>{getStatusText(order.orderStatus)}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {order.pickupInfo.displayText ? (
                            <div className="text-sm">
                              {order.pickupInfo.displayText}
                            </div>
                          ) : (
                            <span className="text-gray-400">Ikke spesifisert</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{formatTime(order.createdAt)}</div>
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => fetchOrderDetails(order.id)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Bestilling {order.orderId}</DialogTitle>
                                <DialogDescription>
                                  Komplett oversikt for kjøkkenet
                                </DialogDescription>
                              </DialogHeader>
                              {loadingOrderDetails ? (
                                <div className="flex items-center justify-center p-8">
                                  <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                                  <span>Laster bestillingsdetaljer...</span>
                                </div>
                              ) : selectedOrder ? (
                                <DetailedOrderView order={selectedOrder} />
                              ) : (
                                <div className="p-8 text-center text-gray-500">
                                  Klikk på en bestilling for å se detaljer
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 