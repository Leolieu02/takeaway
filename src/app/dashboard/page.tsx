'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { 
  Loader2, Store, Clock, ChefHat, Settings, 
  Eye, ExternalLink, Copy, Menu, X, Home, ShoppingBag, DollarSign,
  Star, AlertCircle, CheckCircle2,
  Plus, Download, Upload, Bell, User, LogOut, BellRing
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useOrderNotifications } from '@/hooks/useOrderNotifications'
import OrderNotificationSettings from '@/components/OrderNotificationSettings'

interface Restaurant {
  id: string
  name: string
  description: string
  address: string
  phone: string
  email: string
  opening_hours: Record<string, unknown>
  slug: string
  is_live: boolean
  created_at: string
}

interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  totalCustomers: number
  averageRating: number
  weeklyGrowth: number
  todayOrders: number
}

interface RecentOrder {
  id: string
  customer_name: string
  items: number
  total: number
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered'
  created_at: string
}

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [loadingRestaurant, setLoadingRestaurant] = useState(true)
  const [menuStats, setMenuStats] = useState({ categories: 0, items: 0 })
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    averageRating: 4.8,
    weeklyGrowth: 12.5,
    todayOrders: 0
  })
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showNotificationSettings, setShowNotificationSettings] = useState(false)

  // Order notifications
  const {
    notificationsEnabled,
    soundEnabled,
    setSoundEnabled,
    requestNotificationPermission
  } = useOrderNotifications({
    enabled: true,
    onNewOrder: (order) => {
      console.log('New order received:', order);
      // Optionally refresh dashboard data
      loadRestaurantData();
    }
  })

  const handleSignOut = async () => {
    try {
      await signOut()
      router.push('/')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const loadRestaurantData = useCallback(async () => {
    try {
      const { data: restaurantData, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading restaurant:', error)
      }

      if (restaurantData) {
        setRestaurant(restaurantData)
        
        // Load menu stats
        const [categoriesResult, itemsResult] = await Promise.all([
          supabase
            .from('menu_categories')
            .select('id', { count: 'exact' })
            .eq('restaurant_id', restaurantData.id),
          supabase
            .from('menu_items')
            .select('id', { count: 'exact' })
            .eq('restaurant_id', restaurantData.id)
        ])

        setMenuStats({
          categories: categoriesResult.count || 0,
          items: itemsResult.count || 0
        })

        // Always fetch fresh stats data (don't rely on potentially stale notification summary)
        try {
          const response = await fetch('/api/get-supabase-orders?limit=50');
          console.log('Dashboard - Fetching from Supabase orders API');
          
          if (response.ok) {
            const data = await response.json();
            console.log('Dashboard - Supabase orders response:', data);
            
            if (data.orders && data.orders.length > 0) {
              const { summary } = data;
              setDashboardStats({
                totalOrders: summary?.totalOrders || 0,
                totalRevenue: summary?.totalRevenue || 0,
                totalCustomers: summary?.totalOrders || 0, // Each order = 1 customer for now
                averageRating: 4.8, // Keep static for now
                weeklyGrowth: 12, // Keep static for now  
                todayOrders: summary?.todayOrders || 0
              });
            } else {
              console.log('Dashboard - No orders in Supabase, falling back to Stripe');
              // Fallback to Stripe endpoint if no Supabase orders
              const stripeResponse = await fetch('/api/get-orders?limit=50&summary=true');
              if (stripeResponse.ok) {
                const stripeData = await stripeResponse.json();
                const { summary } = stripeData;
                setDashboardStats({
                  totalOrders: summary?.totalOrders || 0,
                  totalRevenue: summary?.totalRevenue || 0,
                  totalCustomers: summary?.totalOrders || 0,
                  averageRating: 4.8,
                  weeklyGrowth: 12,
                  todayOrders: summary?.todayOrders || 0
                });
              }
            }
          } else {
            console.log('Dashboard - Supabase API failed, trying Stripe fallback');
            // Fallback to Stripe endpoint if Supabase fails
            const stripeResponse = await fetch('/api/get-orders?limit=50&summary=true');
            if (stripeResponse.ok) {
              const stripeData = await stripeResponse.json();
              const { summary } = stripeData;
              setDashboardStats({
                totalOrders: summary?.totalOrders || 0,
                totalRevenue: summary?.totalRevenue || 0,
                totalCustomers: summary?.totalOrders || 0,
                averageRating: 4.8,
                weeklyGrowth: 12,
                todayOrders: summary?.todayOrders || 0
              });
            }
          }
        } catch (error) {
          console.error('Dashboard - Failed to fetch order stats:', error);
          // Final fallback to Stripe endpoint
          try {
            const stripeResponse = await fetch('/api/get-orders?limit=50&summary=true');
            if (stripeResponse.ok) {
              const stripeData = await stripeResponse.json();
              const { summary } = stripeData;
              setDashboardStats({
                totalOrders: summary?.totalOrders || 0,
                totalRevenue: summary?.totalRevenue || 0,
                totalCustomers: summary?.totalOrders || 0,
                averageRating: 4.8,
                weeklyGrowth: 12,
                todayOrders: summary?.todayOrders || 0
              });
            }
          } catch (fallbackError) {
            console.error('Dashboard - All fallbacks failed:', fallbackError);
          }
        }

        // Fetch real recent orders from Supabase (same source as orders page)
        try {
          const response = await fetch('/api/get-supabase-orders?limit=5');
          console.log('Dashboard - Fetching recent orders from Supabase');
          
          if (response.ok) {
            const data = await response.json();
            console.log('Dashboard - Recent orders response:', data);
            
            if (data.orders && data.orders.length > 0) {
              const recentOrders: RecentOrder[] = data.orders.slice(0, 5).map((order: {
                id: string;
                customerName: string;
                items: number;
                totalAmount: number;
                orderStatus: string;
                createdAt: string;
              }) => ({
                id: order.id,
                customer_name: order.customerName,
                items: order.items,
                total: order.totalAmount,
                status: order.orderStatus,
                created_at: order.createdAt
              }));
              setRecentOrders(recentOrders);
            } else {
              console.log('Dashboard - No orders found in Supabase, trying Stripe fallback');
              // Fallback to Stripe if no Supabase orders
              const stripeResponse = await fetch('/api/get-orders?limit=5&summary=true');
              if (stripeResponse.ok) {
                const stripeData = await stripeResponse.json();
                const recentOrders: RecentOrder[] = stripeData.orders.slice(0, 5).map((order: {
                  id: string;
                  customerName: string;
                  items: number;
                  totalAmount: number;
                  orderStatus: string;
                  createdAt: string;
                }) => ({
                  id: order.id,
                  customer_name: order.customerName,
                  items: order.items,
                  total: order.totalAmount,
                  status: order.orderStatus,
                  created_at: order.createdAt
                }));
                setRecentOrders(recentOrders);
              }
            }
          }
        } catch (error) {
          console.error('Failed to fetch recent orders:', error);
          setRecentOrders([]);
        }
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoadingRestaurant(false)
    }
  }, [user?.id])

  useEffect(() => {
    if (loading) return

    if (!user) {
      router.push('/')
      return
    }

    loadRestaurantData()
  }, [user, loading, router, loadRestaurantData])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'preparing': return 'bg-orange-100 text-orange-800'
      case 'ready': return 'bg-green-100 text-green-800'
      case 'delivered': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-3 w-3" />
      case 'confirmed': return <CheckCircle2 className="h-3 w-3" />
      case 'preparing': return <ChefHat className="h-3 w-3" />
      case 'ready': return <Bell className="h-3 w-3" />
      case 'delivered': return <CheckCircle2 className="h-3 w-3" />
      default: return <AlertCircle className="h-3 w-3" />
    }
  }

  if (loading || loadingRestaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-orange-500" />
          <p className="text-slate-600">Laster dashboard...</p>
        </div>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="absolute top-4 right-4">
          <Button onClick={handleSignOut} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Logg ut
          </Button>
        </div>

        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center max-w-md mx-auto p-8">
            <Store className="h-16 w-16 text-slate-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-slate-900 mb-4">
              Velkommen! 🎉
            </h1>
            <p className="text-slate-600 mb-6">
              Du har opprettet konto, men har ikke registrert en restaurant ennå. La oss sette opp restauranten din nå!
            </p>
            <div className="space-y-3">
              <Button
                onClick={() => router.push('/dashboard/wizard')}
                className="w-full bg-orange-500 hover:bg-orange-600"
              >
                <Store className="h-5 w-5 mr-2" />
                Sett opp restaurant
              </Button>
              <Button onClick={handleSignOut} variant="outline" className="w-full">
                Logg ut
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Dashboard</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <nav className="mt-4 px-4 space-y-2">
          <a href="#" className="flex items-center px-3 py-2 text-sm font-medium text-orange-600 bg-orange-50 rounded-md">
            <Home className="mr-3 h-5 w-5" />
            Oversikt
          </a>
          <Button
            variant="ghost"
            className="w-full justify-start px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            onClick={() => router.push('/dashboard/orders')}
          >
            <ShoppingBag className="mr-3 h-5 w-5" />
            Bestillinger
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            onClick={() => router.push('/dashboard/menu-generator')}
          >
            <ChefHat className="mr-3 h-5 w-5" />
            Meny
          </Button>

          <a href="#" className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md">
            <Settings className="mr-3 h-5 w-5" />
            Innstillinger
          </a>
        </nav>

        {/* Restaurant Info in Sidebar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src="" />
              <AvatarFallback className="bg-orange-100 text-orange-600">
                {restaurant.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {restaurant.name}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {restaurant.email}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden mr-3"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h1 className="text-xl font-semibold text-gray-900">
                Velkommen tilbake, {restaurant.name}!
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <Dialog open={showNotificationSettings} onOpenChange={setShowNotificationSettings}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="relative">
                    {notificationsEnabled ? (
                      <BellRing className="h-4 w-4 mr-2 text-green-600" />
                    ) : (
                      <Bell className="h-4 w-4 mr-2 text-gray-400" />
                    )}
                    Varslinger
                    {notificationsEnabled && (
                      <div className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full animate-pulse" />
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Varslingsinnstillinger</DialogTitle>
                  </DialogHeader>
                  <OrderNotificationSettings
                    notificationsEnabled={notificationsEnabled}
                    soundEnabled={soundEnabled}
                    onSoundToggle={setSoundEnabled}
                    onRequestPermission={requestNotificationPermission}
                  />
                </DialogContent>
              </Dialog>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-orange-100 text-orange-600">
                        {user?.email?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{restaurant.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profil</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Innstillinger</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logg ut</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Status Banner */}
          {restaurant.is_live ? (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mr-3" />
                  <div>
                    <h3 className="text-sm font-medium text-green-800">
                      Restauranten din er live! 🎉
                    </h3>
                    <p className="text-sm text-green-700">
                      Kunder kan nå bestille fra din restaurant
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => {
                  if (restaurant?.slug && typeof window !== 'undefined') {
                    window.open(`/restaurant/${restaurant.slug}`, '_blank')
                  }
                }}>
                  <Eye className="h-4 w-4 mr-2" />
                  Se restaurant
                </Button>
              </div>
            </div>
          ) : (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
                  <div>
                    <h3 className="text-sm font-medium text-yellow-800">
                      Restaurant ikke live ennå
                    </h3>
                    <p className="text-sm text-yellow-700">
                      Fullfør oppsettet for å begynne å motta bestillinger
                    </p>
                  </div>
                </div>
                <Button size="sm" onClick={() => router.push('/dashboard/wizard')}>
                  Fullfør oppsett
                </Button>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Totale bestillinger</CardTitle>
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardStats.totalOrders}</div>
                <p className="text-xs text-muted-foreground">
                  +{dashboardStats.todayOrders} i dag
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Omsetning</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardStats.totalRevenue.toLocaleString('no-NO')} kr</div>
                <p className="text-xs text-muted-foreground">
                  +{dashboardStats.weeklyGrowth}% denne uken
                </p>
              </CardContent>
            </Card>

                            <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Aktive kunder</CardTitle>
                    <User className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{dashboardStats.totalCustomers}</div>
                    <p className="text-xs text-muted-foreground">
                      +12% fra forrige måned
                    </p>
                  </CardContent>
                </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Gjennomsnittlig rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardStats.averageRating}</div>
                <p className="text-xs text-muted-foreground">
                  +0.2 fra forrige måned
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Dashboard Content */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Oversikt</TabsTrigger>
              <TabsTrigger value="orders">Bestillinger</TabsTrigger>
              <TabsTrigger value="menu">Meny</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <Card>
                  <CardHeader>
                    <CardTitle>Nylige bestillinger</CardTitle>
                    <CardDescription>
                      Dine siste bestillinger og deres status
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {recentOrders.map((order) => (
                        <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <Avatar>
                              <AvatarFallback className="bg-gray-100 text-gray-600">
                                {order.customer_name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{order.customer_name}</p>
                              <p className="text-xs text-gray-500">{order.items} varer</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <p className="text-sm font-medium">{order.total} kr</p>
                            <Badge className={`${getStatusColor(order.status)} border-0`}>
                              <span className="flex items-center space-x-1">
                                {getStatusIcon(order.status)}
                                <span className="capitalize">{order.status}</span>
                              </span>
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                  <CardHeader>
                    <CardTitle>Hurtighandlinger</CardTitle>
                    <CardDescription>
                      Ofte brukte funksjoner for å administrere restauranten din
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button 
                      className="w-full justify-start" 
                      variant="outline"
                      onClick={() => router.push('/dashboard/menu-generator')}
                    >
                      <ChefHat className="mr-2 h-4 w-4" />
                      Rediger meny ({menuStats.items} retter, {menuStats.categories} kategorier)
                    </Button>
                    <Button className="w-full justify-start" variant="outline">
                      <Plus className="mr-2 h-4 w-4" />
                      Legg til ny rett
                    </Button>
                    <Button className="w-full justify-start" variant="outline">
                      <Settings className="mr-2 h-4 w-4" />
                      Restaurant innstillinger
                    </Button>
                    <Button className="w-full justify-start" variant="outline">
                      <Download className="mr-2 h-4 w-4" />
                      Eksporter data
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Restaurant URL Card */}
              {restaurant.is_live && restaurant.slug && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <ExternalLink className="mr-2 h-5 w-5 text-green-600" />
                      Din restaurant-side
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 bg-green-50 rounded-lg p-3 border border-green-200">
                      <code className="text-green-700 font-mono text-sm flex-1">
                        {typeof window !== 'undefined' ? `${window.location.origin}/restaurant/${restaurant.slug}` : `/restaurant/${restaurant.slug}`}
                      </code>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (typeof window !== 'undefined') {
                            navigator.clipboard.writeText(`${window.location.origin}/restaurant/${restaurant.slug}`)
                          }
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          if (typeof window !== 'undefined') {
                            window.open(`/restaurant/${restaurant.slug}`, '_blank')
                          }
                        }}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Del denne lenken med kundene dine for å ta imot bestillinger!
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>



            <TabsContent value="menu">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Meny administrasjon</h2>
                    <p className="text-gray-600">Administrer kategorier og retter</p>
                  </div>
                  <Button onClick={() => router.push('/dashboard/menu-generator')}>
                    <ChefHat className="mr-2 h-4 w-4" />
                    Rediger meny
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Meny statistikk</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Kategorier</span>
                          <span className="font-semibold">{menuStats.categories}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Retter</span>
                          <span className="font-semibold">{menuStats.items}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Gjennomsnittspris</span>
                          <span className="font-semibold">250 kr</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Hurtighandlinger</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Button variant="outline" className="w-full justify-start">
                        <Plus className="mr-2 h-4 w-4" />
                        Legg til kategori
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <Plus className="mr-2 h-4 w-4" />
                        Legg til rett
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <Upload className="mr-2 h-4 w-4" />
                        Importer meny
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>


          </Tabs>
        </div>
      </div>
    </div>
  )
} 