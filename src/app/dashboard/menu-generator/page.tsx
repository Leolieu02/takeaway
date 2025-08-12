'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  ArrowLeft, Plus, Trash2, Edit, ChefHat, Save, Loader2, Search, 
  Clock, DollarSign, CheckCircle2, Eye, EyeOff, Settings,
  Upload, Download, Utensils, Star
} from 'lucide-react'
import { 
  getCategories, 
  createCategory, 
  deleteCategory, 
  getMenuItems, 
  createMenuItem, 
  updateMenuItem,
  deleteMenuItem,
  CreateCategoryData,
  CreateMenuItemData,
  UpdateMenuItemData
} from '@/lib/database'
import DishImageSelector from '@/components/DishImageSelector'

interface MenuCategory {
  id?: string
  name: string
  description: string
  order: number
  itemCount?: number
}

interface DishSize {
  id: string
  name: string
  priceModifier: number
}

interface SpiceLevel {
  id: string
  name: string
  level: number
}

interface Customization {
  id: string
  name: string
  type: 'remove' | 'add'
  price: number
  category: string
}

interface DrinkOption {
  id: string
  name: string
  price: number
}

interface MenuItem {
  id?: string
  name: string
  description: string
  price: number
  category: string
  image_url?: string
  allergens: string[]
  sizes: DishSize[]
  spiceLevels: SpiceLevel[]
  customizations: Customization[]
  drinkOptions: DrinkOption[]
  allowSpecialRequests: boolean
  estimatedTime: number
  available: boolean
  isPopular?: boolean
}

export default function MenuGeneratorPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [restaurant, setRestaurant] = useState<{id: string, name: string} | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [activeView, setActiveView] = useState<'overview' | 'categories' | 'items'>('overview')
  
  // Data states
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  
  // Form states
  const [showCategoryDialog, setShowCategoryDialog] = useState(false)
  const [showItemDialog, setShowItemDialog] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [newCategory, setNewCategory] = useState<MenuCategory>({ name: '', description: '', order: 0 })

  const availableAllergens = [
    'gluten', 'dairy', 'eggs', 'fish', 'shellfish', 'nuts', 'peanuts', 'soya', 'sesame'
  ]

  const defaultSizes: DishSize[] = [
    { id: 'small', name: 'Liten', priceModifier: -20 },
    { id: 'medium', name: 'Medium', priceModifier: 0 },
    { id: 'large', name: 'Stor', priceModifier: 30 }
  ]

  const defaultSpiceLevels: SpiceLevel[] = [
    { id: 'mild', name: 'Mild', level: 1 },
    { id: 'medium', name: 'Medium', level: 2 },
    { id: 'hot', name: 'Sterk', level: 3 },
    { id: 'very-hot', name: 'Veldig Sterk', level: 4 },
    { id: 'extreme', name: 'Ekstrem', level: 5 }
  ]

  const defaultCustomizations: Customization[] = [
    { id: 'no-onions', name: 'Uten løk', type: 'remove', price: 0, category: 'vegetables' },
    { id: 'no-tomatoes', name: 'Uten tomat', type: 'remove', price: 0, category: 'vegetables' },
    { id: 'extra-meat', name: 'Ekstra kjøtt', type: 'add', price: 25, category: 'protein' },
    { id: 'extra-vegetables', name: 'Ekstra grønnsaker', type: 'add', price: 12, category: 'vegetables' }
  ]

  const defaultDrinks: DrinkOption[] = [
    { id: 'coke', name: 'Coca Cola', price: 35 },
    { id: 'water', name: 'Vann', price: 25 },
    { id: 'juice', name: 'Juice', price: 40 },
    { id: 'coffee', name: 'Kaffe', price: 30 }
  ]

  const loadRestaurantData = useCallback(async () => {
    try {
      setIsLoading(true)
      
      const { data: restaurantData, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id)
        .single()

      if (error) {
        console.error('Error loading restaurant:', error)
        return
      }

      setRestaurant(restaurantData)

      const [categoriesData, itemsData] = await Promise.all([
        getCategories(),
        getMenuItems()
      ])

      if (categoriesData) {
        const categoriesWithCount = categoriesData.map(cat => ({
          id: cat.id,
          name: cat.name,
          description: cat.description,
          order: cat.order,
          itemCount: itemsData?.filter(item => item.category === cat.name).length || 0
        }))
        setCategories(categoriesWithCount)
      }
      
      if (itemsData) {
        console.log('Raw items from database:', itemsData) // Debug log
        
        // Debug first item in detail
        if (itemsData && itemsData.length > 0) {
          console.log('First item raw data:', itemsData[0])
          console.log('First item sizes:', itemsData[0].sizes)
          console.log('First item spice_levels:', itemsData[0].spice_levels)
          console.log('First item customizations:', itemsData[0].customizations)
          console.log('First item drink_options:', itemsData[0].drink_options)
          console.log('First item allow_special_requests:', itemsData[0].allow_special_requests)
        }
        
        const transformedItems = itemsData.map(item => ({
          id: item.id,
          name: item.name,
          description: item.description,
          price: Number(item.price),
          category: item.category,
          image_url: item.image_url || '',
          allergens: Array.isArray(item.allergens) ? item.allergens : [],
          sizes: Array.isArray(item.sizes) ? item.sizes : [],
          spiceLevels: Array.isArray(item.spice_levels) ? item.spice_levels : [],
          customizations: Array.isArray(item.customizations) ? item.customizations : [],
          drinkOptions: Array.isArray(item.drink_options) ? item.drink_options : [],
          allowSpecialRequests: item.allow_special_requests || false,
          estimatedTime: item.estimated_time || 15,
          available: item.is_available,
          isPopular: Math.random() > 0.7 // Mock popularity
        }))
        
        // Debug transformed data
        if (transformedItems.length > 0) {
          console.log('First transformed item:', transformedItems[0])
          console.log('Transformed sizes:', transformedItems[0].sizes)
          console.log('Transformed spice levels:', transformedItems[0].spiceLevels)
          console.log('Transformed customizations:', transformedItems[0].customizations)
          console.log('Transformed drink options:', transformedItems[0].drinkOptions)
        }
        
        setMenuItems(transformedItems)
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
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

  const addCategory = async () => {
    if (newCategory.name.trim()) {
      try {
        setIsLoading(true)
        const categoryData: CreateCategoryData = {
          name: newCategory.name,
          description: newCategory.description,
          order: categories.length + 1
        }
        await createCategory(categoryData)
        setNewCategory({ name: '', description: '', order: 0 })
        setShowCategoryDialog(false)
        await loadRestaurantData()
      } catch (error) {
        console.error('Error adding category:', error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  const removeCategory = async (categoryId: string) => {
      try {
        setIsLoading(true)
      await deleteCategory(categoryId)
        await loadRestaurantData()
      } catch (error) {
        console.error('Error removing category:', error)
      } finally {
        setIsLoading(false)
    }
  }

  const handleNewItem = () => {
    const newItem: MenuItem = {
      name: '',
      description: '',
      price: 0,
      category: categories[0]?.name || '',
      image_url: '',
      allergens: [],
      sizes: [],
      spiceLevels: [],
      customizations: [],
      drinkOptions: [],
      allowSpecialRequests: false,
      estimatedTime: 15,
      available: true
    }
    setEditingItem(newItem)
    setShowItemDialog(true)
  }

  const handleEditItem = (item: MenuItem) => {
    console.log('Editing item:', item) // Debug log
    console.log('Item sizes for editing:', item.sizes)
    console.log('Item customizations for editing:', item.customizations)
    console.log('Item drink options for editing:', item.drinkOptions)
    setEditingItem(item)
    setShowItemDialog(true)
  }

  const saveMenuItem = async (item: MenuItem) => {
    try {
      setIsLoading(true)
      
      const categoryId = categories.find(cat => cat.name === item.category)?.id
      if (!categoryId) {
        throw new Error('Category not found')
      }
      
      if (item.id) {
        // Update existing item
        const updateData: UpdateMenuItemData = {
          id: item.id,
          category_id: categoryId,
          name: item.name,
          description: item.description,
          price: item.price,
          image_url: item.image_url,
          is_available: item.available,
          allergens: item.allergens,
          estimated_time: item.estimatedTime,
          sizes: item.sizes,
          spice_levels: item.spiceLevels,
          customizations: item.customizations,
          drink_options: item.drinkOptions,
          allow_special_requests: item.allowSpecialRequests
        }
        
        console.log('Updating existing item with data:', updateData) // Debug log
        console.log('Update sizes:', updateData.sizes) // Debug sizes specifically
        console.log('Update customizations:', updateData.customizations) // Debug customizations
        console.log('Update drink options:', updateData.drink_options) // Debug drinks
        
        try {
          const result = await updateMenuItem(updateData)
          console.log('Update result:', result) // Debug update result
          console.log('Update completed successfully')
        } catch (updateError) {
          console.error('Update function threw an error:', updateError)
          throw updateError
        }
        
        await loadRestaurantData()
      } else {
        // Create new item
        const itemData: CreateMenuItemData = {
          category_id: categoryId,
          name: item.name,
          description: item.description,
          price: item.price,
          image_url: item.image_url,
          is_available: item.available,
          allergens: item.allergens,
          estimated_time: item.estimatedTime,
          sizes: item.sizes,
          spice_levels: item.spiceLevels,
          customizations: item.customizations,
          drink_options: item.drinkOptions,
          allow_special_requests: item.allowSpecialRequests
        }
        
        console.log('Creating new item with data:', itemData) // Debug log
        console.log('Create sizes:', itemData.sizes) // Debug sizes specifically
        console.log('Create customizations:', itemData.customizations) // Debug customizations
        console.log('Create drink options:', itemData.drink_options) // Debug drinks
        
        const result = await createMenuItem(itemData)
        console.log('Create result:', result) // Debug save result
        
        await loadRestaurantData()
      }
      
      setEditingItem(null)
      setShowItemDialog(false)
    } catch (error) {
      console.error('Error saving menu item:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const removeMenuItem = async (id: string) => {
    try {
      setIsLoading(true)
      await deleteMenuItem(id)
      await loadRestaurantData()
    } catch (error) {
      console.error('Error removing menu item:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const toggleItemAvailability = (itemId: string) => {
    setMenuItems(items => 
      items.map(item => 
        item.id === itemId 
          ? { ...item, available: !item.available }
          : item
      )
    )
  }

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const stats = {
    totalCategories: categories.length,
    totalItems: menuItems.length,
    availableItems: menuItems.filter(item => item.available).length,
    avgPrice: menuItems.length > 0 ? Math.round(menuItems.reduce((sum, item) => sum + item.price, 0) / menuItems.length) : 0
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <ChefHat className="h-8 w-8 animate-spin mx-auto mb-4 text-orange-500" />
          <p className="text-slate-600">Laster meny generator...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
        {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
          <Button
                variant="ghost"
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
                Tilbake
          </Button>
          <div>
                <h1 className="text-xl font-semibold text-gray-900">Meny Generator</h1>
                <p className="text-sm text-gray-500">{restaurant?.name}</p>
          </div>
        </div>

            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Importer
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Eksporter
          </Button>
          <Button
                onClick={() => router.push('/dashboard')}
                className="bg-orange-500 hover:bg-orange-600"
          >
                <Save className="h-4 w-4 mr-2" />
                Ferdig
          </Button>
            </div>
          </div>
        </div>
        </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Utensils className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Kategorier</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalCategories}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <ChefHat className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Totale retter</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalItems}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <CheckCircle2 className="h-6 w-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Tilgjengelige</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.availableItems}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Snitt pris</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.avgPrice} kr</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Tabs */}
                 <Tabs value={activeView} onValueChange={(value: string) => setActiveView(value as 'overview' | 'categories' | 'items')} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Oversikt</TabsTrigger>
            <TabsTrigger value="categories">Kategorier</TabsTrigger>
            <TabsTrigger value="items">Retter</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Categories Overview */}
              <Card>
            <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Kategorier
                    <Button size="sm" onClick={() => setShowCategoryDialog(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Ny kategori
                    </Button>
                  </CardTitle>
            </CardHeader>
            <CardContent>
                  <div className="space-y-3">
                    {categories.slice(0, 4).map((category) => (
                      <div key={category.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                          <h4 className="font-medium">{category.name}</h4>
                          <p className="text-sm text-gray-600">{category.itemCount} retter</p>
                    </div>
                        <Badge variant="secondary">{category.itemCount}</Badge>
                  </div>
                ))}
                    {categories.length === 0 && (
                      <div className="text-center py-6 text-gray-500">
                        <Utensils className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                        <p>Ingen kategorier lagt til ennå</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Popular Items */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Populære retter
                    <Button size="sm" onClick={handleNewItem}>
                      <Plus className="h-4 w-4 mr-2" />
                      Ny rett
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {menuItems.filter(item => item.isPopular).slice(0, 4).map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Star className="h-4 w-4 text-yellow-500" />
                    <div>
                            <h4 className="font-medium">{item.name}</h4>
                            <p className="text-sm text-gray-600">{item.price} kr</p>
                    </div>
                    </div>
                        <Badge variant={item.available ? "default" : "secondary"}>
                          {item.available ? "Tilgjengelig" : "Ikke tilgjengelig"}
                        </Badge>
                      </div>
                    ))}
                    {menuItems.filter(item => item.isPopular).length === 0 && (
                      <div className="text-center py-6 text-gray-500">
                        <ChefHat className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                        <p>Ingen populære retter ennå</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Hurtighandlinger</CardTitle>
                <CardDescription>Vanlige oppgaver for å administrere menyen din</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Button 
                    variant="outline" 
                    className="h-auto p-4 justify-start"
                    onClick={() => setShowCategoryDialog(true)}
                  >
                    <div className="text-left">
                      <div className="flex items-center mb-2">
                        <Plus className="h-5 w-5 mr-2 text-blue-600" />
                        <span className="font-medium">Legg til kategori</span>
                      </div>
                      <p className="text-sm text-gray-600">Organiser menyen din</p>
                    </div>
                      </Button>

                  <Button 
                    variant="outline" 
                    className="h-auto p-4 justify-start"
                    onClick={handleNewItem}
                  >
                    <div className="text-left">
                      <div className="flex items-center mb-2">
                        <ChefHat className="h-5 w-5 mr-2 text-green-600" />
                        <span className="font-medium">Legg til rett</span>
                    </div>
                      <p className="text-sm text-gray-600">Utvid menyen din</p>
                  </div>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-auto p-4 justify-start"
                    onClick={() => setActiveView('items')}
                  >
                    <div className="text-left">
                      <div className="flex items-center mb-2">
                        <Settings className="h-5 w-5 mr-2 text-purple-600" />
                        <span className="font-medium">Administrer retter</span>
                </div>
                      <p className="text-sm text-gray-600">Rediger eksisterende</p>
                    </div>
                  </Button>
              </div>
            </CardContent>
          </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Kategorier</h2>
                <p className="text-gray-600">Organiser menyen din i kategorier</p>
              </div>
              <Button onClick={() => setShowCategoryDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Ny kategori
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category) => (
                <Card key={category.id} className="relative group">
            <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{category.name}</CardTitle>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Button 
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCategory(category.id!)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                </Button>
                      </div>
                    </div>
                    <CardDescription>{category.description}</CardDescription>
            </CardHeader>
            <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{category.itemCount} retter</span>
                      <Badge variant="secondary">{category.itemCount}</Badge>
                        </div>
                  </CardContent>
                </Card>
              ))}

              {categories.length === 0 && (
                <div className="col-span-full">
                  <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Utensils className="h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Ingen kategorier ennå</h3>
                      <p className="text-gray-600 text-center mb-4">
                        Kom i gang ved å lage din første kategori
                      </p>
                      <Button onClick={() => setShowCategoryDialog(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Opprett første kategori
                      </Button>
                    </CardContent>
                  </Card>
                          </div>
              )}
                            </div>
          </TabsContent>

          {/* Items Tab */}
          <TabsContent value="items" className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div>
                <h2 className="text-2xl font-bold text-gray-900">Retter</h2>
                <p className="text-gray-600">Administrer alle rettene i menyen din</p>
                          </div>
              <Button 
                onClick={handleNewItem}
                disabled={categories.length === 0}
              >
                <Plus className="h-4 w-4 mr-2" />
                Ny rett
              </Button>
                            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Søk etter retter..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
                          </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="all">Alle kategorier</option>
                {categories.map((category) => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
                        </div>

            {/* Items Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredItems.map((item) => (
                <Card key={item.id} className="group">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{item.name}</h3>
                          {item.isPopular && <Star className="h-4 w-4 text-yellow-500" />}
                          <Badge variant={item.available ? "default" : "secondary"}>
                            {item.available ? "Tilgjengelig" : "Utilgjengelig"}
                          </Badge>
                                  </div>
                        <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            <span className="font-medium">{item.price} kr</span>
                                </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{item.estimatedTime} min</span>
                                  </div>
                          <Badge variant="outline">{item.category}</Badge>
                                </div>

                        {item.allergens.length > 0 && (
                          <div className="mt-2">
                            <div className="flex flex-wrap gap-1">
                              {item.allergens.map((allergen) => (
                                <Badge key={allergen} variant="secondary" className="text-xs">
                                  {allergen}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleItemAvailability(item.id!)}
                        >
                          {item.available ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditItem(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMenuItem(item.id!)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
                  </div>

            {filteredItems.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <ChefHat className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {menuItems.length === 0 ? 'Ingen retter ennå' : 'Ingen retter funnet'}
                  </h3>
                  <p className="text-gray-600 text-center mb-4">
                    {menuItems.length === 0 
                      ? 'Legg til din første rett for å komme i gang'
                      : 'Prøv å endre søket eller filteret'
                    }
                  </p>
                  {categories.length > 0 && (
                    <Button onClick={handleNewItem}>
                      <Plus className="h-4 w-4 mr-2" />
                      Legg til rett
                    </Button>
                  )}
            </CardContent>
          </Card>
        )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Category Dialog */}
      <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Legg til ny kategori</DialogTitle>
            <DialogDescription>
              Opprett en ny kategori for å organisere menyen din
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="category-name">Kategorinavn</Label>
              <Input
                id="category-name"
                placeholder="F.eks. Forretter, Hovedretter, Desserter"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="category-description">Beskrivelse</Label>
              <Input
                id="category-description"
                placeholder="Kort beskrivelse av kategorien"
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowCategoryDialog(false)}>
                Avbryt
              </Button>
              <Button onClick={addCategory} disabled={!newCategory.name.trim() || isLoading}>
            {isLoading ? (
              <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Lagrer...
              </>
            ) : (
                  'Opprett kategori'
            )}
          </Button>
        </div>
      </div>
        </DialogContent>
      </Dialog>

      {/* Item Dialog */}
      <Dialog open={showItemDialog} onOpenChange={setShowItemDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem?.id ? 'Rediger rett' : 'Legg til ny rett'}
            </DialogTitle>
            <DialogDescription>
              Fyll inn informasjon om retten
            </DialogDescription>
          </DialogHeader>
          
          {editingItem && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                  <Label htmlFor="item-name">Navn</Label>
              <Input
                id="item-name"
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                placeholder="F.eks. Pad Thai"
              />
            </div>
            <div>
                  <Label htmlFor="item-category">Kategori</Label>
              <select
                id="item-category"
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {categories.map((category) => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
                <Label htmlFor="item-description">Beskrivelse</Label>
            <textarea
              id="item-description"
                  value={editingItem.description}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              rows={3}
              placeholder="Beskriv retten..."
            />
          </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                  <Label htmlFor="item-price">Pris (kr)</Label>
              <Input
                id="item-price"
                type="number"
                    value={editingItem.price}
                    onChange={(e) => setEditingItem({ ...editingItem, price: Number(e.target.value) })}
                min="1"
              />
            </div>
            <div>
              <Label htmlFor="item-time">Tilberedningstid (min)</Label>
              <Input
                id="item-time"
                type="number"
                    value={editingItem.estimatedTime}
                    onChange={(e) => setEditingItem({ ...editingItem, estimatedTime: Number(e.target.value) })}
                min="1"
              />
            </div>
              </div>

            <div>
              <Label>Rettens bilde</Label>
                             <DishImageSelector
                 onImageSelect={(imageUrl: string) => {
                   setEditingItem({ ...editingItem, image_url: imageUrl })
                 }}
                currentImage={editingItem.image_url}
                restaurantId={restaurant?.id || ''}
                dishName={editingItem.name}
                className="mt-2"
              />
          </div>

                             <div>
                 <Label>Allergener</Label>
                 <div className="grid grid-cols-3 gap-2 mt-2">
                   {availableAllergens.map((allergen) => (
                     <label key={allergen} className="flex items-center space-x-2">
            <input
              type="checkbox"
                         checked={editingItem.allergens.includes(allergen)}
                         onChange={(e) => {
                           if (e.target.checked) {
                             setEditingItem({
                               ...editingItem,
                               allergens: [...editingItem.allergens, allergen]
                             })
                           } else {
                             setEditingItem({
                               ...editingItem,
                               allergens: editingItem.allergens.filter(a => a !== allergen)
                             })
                           }
                         }}
              className="rounded"
            />
                       <span className="text-sm capitalize">{allergen}</span>
                     </label>
                   ))}
                 </div>
          </div>

               {/* Sizes */}
          <div>
                 <Label>Størrelser (valgfritt)</Label>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2 mb-3">
                   {defaultSizes.map((size) => (
                     <div key={size.id}>
                       <label className="flex items-center space-x-2 p-2 border rounded-lg hover:bg-gray-50">
                         <input
                           type="checkbox"
                           checked={editingItem.sizes.some(s => s.id === size.id)}
                           onChange={(e) => {
                             if (e.target.checked) {
                               setEditingItem({
                                 ...editingItem,
                                 sizes: [...editingItem.sizes, size]
                               })
                             } else {
                               setEditingItem({
                                 ...editingItem,
                                 sizes: editingItem.sizes.filter(s => s.id !== size.id)
                               })
                             }
                           }}
                           className="rounded"
                         />
                         <div className="flex-1">
                           <span className="font-medium">{size.name}</span>
                           <div className="text-xs text-gray-500">
                             {size.priceModifier === 0 ? 'Grunnpris' : 
                              size.priceModifier > 0 ? `+${size.priceModifier} kr` : `${size.priceModifier} kr`}
                           </div>
                         </div>
                       </label>
                     </div>
              ))}
            </div>

                 {/* Custom sizes that were added */}
                 {editingItem.sizes.filter(s => !defaultSizes.some(ds => ds.id === s.id)).length > 0 && (
                   <div className="mb-3">
                     <p className="text-sm text-gray-600 mb-2">Egne størrelser:</p>
                <div className="flex flex-wrap gap-2">
                       {editingItem.sizes.filter(s => !defaultSizes.some(ds => ds.id === s.id)).map((size) => (
                         <div key={size.id} className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-lg text-sm">
                           <span>{size.name} ({size.priceModifier >= 0 ? '+' : ''}{size.priceModifier} kr)</span>
                      <button
                        type="button"
                             onClick={() => {
                               setEditingItem({
                                 ...editingItem,
                                 sizes: editingItem.sizes.filter(s => s.id !== size.id)
                               })
                             }}
                             className="ml-2 text-blue-600 hover:text-blue-800"
                           >
                             ×
                      </button>
                         </div>
                  ))}
                </div>
              </div>
            )}

                 {/* Add custom size form */}
                 <details className="mt-2">
                   <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">+ Legg til egen størrelse</summary>
                   <div className="mt-2 p-3 border rounded-lg bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input
                         placeholder="Størrelse navn (f.eks. XL)"
                    id="custom-size-name"
                  />
                  <Input
                    type="number"
                         placeholder="Pris endring (kr)"
                         id="custom-size-price"
                       />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                         onClick={() => {
                           const nameInput = document.getElementById('custom-size-name') as HTMLInputElement
                           const priceInput = document.getElementById('custom-size-price') as HTMLInputElement
                           
                           if (nameInput.value.trim()) {
                             const newSize: DishSize = {
                               id: `custom-${Date.now()}`,
                               name: nameInput.value.trim(),
                               priceModifier: Number(priceInput.value) || 0
                             }
                             setEditingItem({
                               ...editingItem,
                               sizes: [...editingItem.sizes, newSize]
                             })
                             nameInput.value = ''
                             priceInput.value = ''
                           }
                         }}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Legg til
                  </Button>
                </div>
              </div>
                 </details>
          </div>

          {/* Spice Levels */}
          <div>
            <Label>Styrkenivåer (valgfritt)</Label>
                 <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-2 mb-3">
                   {defaultSpiceLevels.map((spice) => (
                     <label key={spice.id} className="flex items-center space-x-2 p-2 border rounded-lg hover:bg-gray-50">
                       <input
                         type="checkbox"
                         checked={editingItem.spiceLevels.some(s => s.id === spice.id)}
                         onChange={(e) => {
                           if (e.target.checked) {
                             setEditingItem({
                               ...editingItem,
                               spiceLevels: [...editingItem.spiceLevels, spice]
                             })
                           } else {
                             setEditingItem({
                               ...editingItem,
                               spiceLevels: editingItem.spiceLevels.filter(s => s.id !== spice.id)
                             })
                           }
                         }}
                         className="rounded"
                       />
                       <div className="text-center">
                         <span className="text-sm font-medium">{spice.name}</span>
                         <div className="text-xs">{'🌶️'.repeat(spice.level)}</div>
                       </div>
                     </label>
                   ))}
                 </div>

                 {/* Custom spice levels */}
                 {editingItem.spiceLevels.filter(s => !defaultSpiceLevels.some(ds => ds.id === s.id)).length > 0 && (
                   <div className="mb-3">
                     <p className="text-sm text-gray-600 mb-2">Egne styrkenivåer:</p>
                     <div className="flex flex-wrap gap-2">
                       {editingItem.spiceLevels.filter(s => !defaultSpiceLevels.some(ds => ds.id === s.id)).map((spice) => (
                         <div key={spice.id} className="flex items-center bg-orange-100 text-orange-800 px-3 py-1 rounded-lg text-sm">
                           <span>{spice.name} {'🌶️'.repeat(spice.level)}</span>
                    <button
                      type="button"
                             onClick={() => {
                               setEditingItem({
                                 ...editingItem,
                                 spiceLevels: editingItem.spiceLevels.filter(s => s.id !== spice.id)
                               })
                             }}
                             className="ml-2 text-orange-600 hover:text-orange-800"
                           >
                             ×
                    </button>
                  </div>
                       ))}
            </div>
                   </div>
                 )}

            {/* Add custom spice level */}
                 <details className="mt-2">
                   <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">+ Legg til egen styrke</summary>
                   <div className="mt-2 p-3 border rounded-lg bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input
                         placeholder="Styrke navn (f.eks. Vulkan)"
                    id="custom-spice-name"
                  />
                       <select
                    id="custom-spice-level"
                         className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                       >
                         <option value="1">1 🌶️</option>
                         <option value="2">2 🌶️🌶️</option>
                         <option value="3">3 🌶️🌶️🌶️</option>
                         <option value="4">4 🌶️🌶️🌶️🌶️</option>
                         <option value="5">5 🌶️🌶️🌶️🌶️🌶️</option>
                       </select>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                         onClick={() => {
                           const nameInput = document.getElementById('custom-spice-name') as HTMLInputElement
                           const levelSelect = document.getElementById('custom-spice-level') as HTMLSelectElement
                           
                           if (nameInput.value.trim()) {
                             const newSpice: SpiceLevel = {
                               id: `custom-${Date.now()}`,
                               name: nameInput.value.trim(),
                               level: Number(levelSelect.value)
                             }
                             setEditingItem({
                               ...editingItem,
                               spiceLevels: [...editingItem.spiceLevels, newSpice]
                             })
                             nameInput.value = ''
                             levelSelect.value = '1'
                           }
                         }}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Legg til
                  </Button>
                </div>
              </div>
                 </details>
          </div>

          {/* Customizations */}
          <div>
            <Label>Tilpasninger (valgfritt)</Label>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 mb-3">
                   {defaultCustomizations.map((custom) => (
                     <div key={custom.id}>
                       <label className="flex items-center space-x-2 p-2 border rounded-lg hover:bg-gray-50">
                         <input
                           type="checkbox"
                           checked={editingItem.customizations.some(c => c.id === custom.id)}
                           onChange={(e) => {
                             if (e.target.checked) {
                               setEditingItem({
                                 ...editingItem,
                                 customizations: [...editingItem.customizations, custom]
                               })
                             } else {
                               setEditingItem({
                                 ...editingItem,
                                 customizations: editingItem.customizations.filter(c => c.id !== custom.id)
                               })
                             }
                           }}
                           className="rounded"
                         />
                         <div className="flex-1">
                           <span className="font-medium">{custom.name}</span>
                           <div className="text-xs text-gray-500">
                             {custom.type === 'remove' ? 'Fjern (gratis)' : `Legg til (+${custom.price} kr)`}
                           </div>
                         </div>
                       </label>
                     </div>
                   ))}
                 </div>

                 {/* Custom customizations */}
                 {editingItem.customizations.filter(c => !defaultCustomizations.some(dc => dc.id === c.id)).length > 0 && (
                   <div className="mb-3">
                     <p className="text-sm text-gray-600 mb-2">Egne tilpasninger:</p>
                     <div className="flex flex-wrap gap-2">
                       {editingItem.customizations.filter(c => !defaultCustomizations.some(dc => dc.id === c.id)).map((custom) => (
                         <div key={custom.id} className="flex items-center bg-purple-100 text-purple-800 px-3 py-1 rounded-lg text-sm">
                           <span>{custom.name} ({custom.type === 'remove' ? 'Fjern' : `+${custom.price} kr`})</span>
                    <button
                      type="button"
                             onClick={() => {
                               setEditingItem({
                                 ...editingItem,
                                 customizations: editingItem.customizations.filter(c => c.id !== custom.id)
                               })
                             }}
                             className="ml-2 text-purple-600 hover:text-purple-800"
                           >
                             ×
                    </button>
                  </div>
                       ))}
            </div>
                   </div>
                 )}

            {/* Add custom customization */}
                 <details className="mt-2">
                   <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">+ Legg til egen tilpasning</summary>
                   <div className="mt-2 p-3 border rounded-lg bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <Input
                         placeholder="Tilpasning navn"
                    id="custom-customization-name"
                  />
                  <select
                    id="custom-customization-type"
                         className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="add">Legg til (+pris)</option>
                    <option value="remove">Fjern (gratis)</option>
                  </select>
                       <Input
                         type="number"
                         placeholder="Pris (kr)"
                         id="custom-customization-price"
                         min="0"
                       />
                       <Button
                         type="button"
                         variant="outline"
                         size="sm"
                         onClick={() => {
                           const nameInput = document.getElementById('custom-customization-name') as HTMLInputElement
                           const typeSelect = document.getElementById('custom-customization-type') as HTMLSelectElement
                           const priceInput = document.getElementById('custom-customization-price') as HTMLInputElement
                           
                           if (nameInput.value.trim()) {
                             const newCustomization: Customization = {
                               id: `custom-${Date.now()}`,
                               name: nameInput.value.trim(),
                               type: typeSelect.value as 'add' | 'remove',
                               price: typeSelect.value === 'remove' ? 0 : (Number(priceInput.value) || 0),
                               category: 'custom'
                             }
                             setEditingItem({
                               ...editingItem,
                               customizations: [...editingItem.customizations, newCustomization]
                             })
                             nameInput.value = ''
                             typeSelect.value = 'add'
                             priceInput.value = ''
                           }
                         }}
                       >
                         <Plus className="h-4 w-4 mr-1" />
                         Legg til
                       </Button>
                </div>
                   </div>
                 </details>
               </div>

               {/* Drink Options */}
                <div>
                 <Label>Drikke tillegg (valgfritt)</Label>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 mb-3">
                   {defaultDrinks.map((drink) => (
                     <div key={drink.id}>
                       <label className="flex items-center space-x-2 p-2 border rounded-lg hover:bg-gray-50">
                         <input
                           type="checkbox"
                           checked={editingItem.drinkOptions.some(d => d.id === drink.id)}
                           onChange={(e) => {
                             if (e.target.checked) {
                               setEditingItem({
                                 ...editingItem,
                                 drinkOptions: [...editingItem.drinkOptions, drink]
                               })
                             } else {
                               setEditingItem({
                                 ...editingItem,
                                 drinkOptions: editingItem.drinkOptions.filter(d => d.id !== drink.id)
                               })
                             }
                           }}
                           className="rounded"
                         />
                         <div className="flex-1">
                           <span className="font-medium">{drink.name}</span>
                           <div className="text-xs text-gray-500">+{drink.price} kr</div>
                         </div>
                       </label>
                     </div>
                   ))}
                 </div>

                 {/* Custom drinks */}
                 {editingItem.drinkOptions.filter(d => !defaultDrinks.some(dd => dd.id === d.id)).length > 0 && (
                   <div className="mb-3">
                     <p className="text-sm text-gray-600 mb-2">Egne drikker:</p>
                     <div className="flex flex-wrap gap-2">
                       {editingItem.drinkOptions.filter(d => !defaultDrinks.some(dd => dd.id === d.id)).map((drink) => (
                         <div key={drink.id} className="flex items-center bg-green-100 text-green-800 px-3 py-1 rounded-lg text-sm">
                           <span>{drink.name} (+{drink.price} kr)</span>
                           <button
                             type="button"
                             onClick={() => {
                               setEditingItem({
                                 ...editingItem,
                                 drinkOptions: editingItem.drinkOptions.filter(d => d.id !== drink.id)
                               })
                             }}
                             className="ml-2 text-green-600 hover:text-green-800"
                           >
                             ×
                           </button>
                         </div>
                       ))}
                     </div>
                   </div>
                 )}

                 {/* Add custom drink */}
                 <details className="mt-2">
                   <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">+ Legg til egen drikke</summary>
                   <div className="mt-2 p-3 border rounded-lg bg-gray-50">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input
                         placeholder="Drikke navn (f.eks. Smoothie)"
                         id="custom-drink-name"
                       />
                       <Input
                    type="number"
                         placeholder="Pris (kr)"
                         id="custom-drink-price"
                         min="0"
                       />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                         onClick={() => {
                           const nameInput = document.getElementById('custom-drink-name') as HTMLInputElement
                           const priceInput = document.getElementById('custom-drink-price') as HTMLInputElement
                           
                           if (nameInput.value.trim()) {
                             const newDrink: DrinkOption = {
                               id: `custom-${Date.now()}`,
                               name: nameInput.value.trim(),
                               price: Number(priceInput.value) || 0
                             }
                             setEditingItem({
                               ...editingItem,
                               drinkOptions: [...editingItem.drinkOptions, newDrink]
                             })
                             nameInput.value = ''
                             priceInput.value = ''
                           }
                         }}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Legg til
                  </Button>
                </div>
              </div>
                 </details>
            </div>

               {/* Special Requests */}
               <div className="flex items-center space-x-2">
                 <input
                   type="checkbox"
                   id="allow-special-requests"
                   checked={editingItem.allowSpecialRequests}
                   onChange={(e) => setEditingItem({ ...editingItem, allowSpecialRequests: e.target.checked })}
                   className="rounded"
                 />
                 <Label htmlFor="allow-special-requests">Tillat spesielle ønsker (0/200 tegn)</Label>
          </div>

               <div className="flex items-center space-x-2">
                 <input
                   type="checkbox"
                   id="item-available"
                   checked={editingItem.available}
                   onChange={(e) => setEditingItem({ ...editingItem, available: e.target.checked })}
                   className="rounded"
                 />
                 <Label htmlFor="item-available">Tilgjengelig for bestilling</Label>
               </div>

              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setEditingItem(null)
                    setShowItemDialog(false)
                  }}
                >
              Avbryt
            </Button>
                <Button 
                  onClick={() => saveMenuItem(editingItem)}
                  disabled={!editingItem.name.trim() || !editingItem.description.trim() || editingItem.price <= 0 || isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Lagrer...
                    </>
                  ) : (
                    editingItem.id ? 'Oppdater rett' : 'Legg til rett'
                  )}
            </Button>
          </div>
      </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
} 