'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChefHat, Plus, Trash2, Edit } from 'lucide-react'

interface MenuItem {
  id?: string
  name: string
  description: string
  price: number
  category: string
  image_url?: string
}

interface MenuCategory {
  id?: string
  name: string
  description: string
  order: number
}

interface Props {
  onComplete: (data: Record<string, unknown>) => void
  restaurantData?: Record<string, unknown>
}

export default function MenuBuilderStep({ onComplete, restaurantData }: Props) {
  const [isLoading, setIsLoading] = useState(false)
  const [categories, setCategories] = useState<MenuCategory[]>([
    { name: 'Forretter', description: 'Lette retter for å starte måltidet', order: 1 },
    { name: 'Hovedretter', description: 'Våre signatur hovedretter', order: 2 },
    { name: 'Desserter', description: 'Søte avslutninger', order: 3 },
  ])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [newCategory, setNewCategory] = useState('')
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)

  const loadExistingMenu = useCallback(async () => {
    try {
      // Load existing categories and menu items if any
      const { data: existingCategories } = await supabase
        .from('menu_categories')
        .select('*')
        .eq('restaurant_id', restaurantData?.id)
        .order('order')

      const { data: existingItems } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', restaurantData?.id)

      if (existingCategories && existingCategories.length > 0) {
        setCategories(existingCategories)
      }
      if (existingItems && existingItems.length > 0) {
        setMenuItems(existingItems)
      }
    } catch (error) {
      console.error('Error loading menu:', error)
    }
  }, [restaurantData?.id])

  useEffect(() => {
    loadExistingMenu()
  }, [loadExistingMenu])

  const addCategory = () => {
    if (newCategory.trim()) {
      setCategories([
        ...categories,
        {
          name: newCategory,
          description: '',
          order: categories.length + 1,
        },
      ])
      setNewCategory('')
    }
  }

  const removeCategory = (index: number) => {
    const newCategories = categories.filter((_, i) => i !== index)
    setCategories(newCategories)
  }

  const addMenuItem = () => {
    setEditingItem({
      name: '',
      description: '',
      price: 0,
      category: categories[0]?.name || '',
    })
  }

  const saveMenuItem = (item: MenuItem) => {
    if (item.id) {
      // Update existing item
      setMenuItems(menuItems.map(i => i.id === item.id ? item : i))
    } else {
      // Add new item
      setMenuItems([...menuItems, { ...item, id: Date.now().toString() }])
    }
    setEditingItem(null)
  }

  const removeMenuItem = (id: string) => {
    setMenuItems(menuItems.filter(item => item.id !== id))
  }

  const handleSaveMenu = async () => {
    setIsLoading(true)
    
    try {
      // Save categories
      const categoryPromises = categories.map(async (category, index) => {
        const categoryData = {
          restaurant_id: restaurantData?.id,
          name: category.name,
          description: category.description,
          order: index + 1,
        }

        return supabase
          .from('menu_categories')
          .upsert(categoryData)
      })

      await Promise.all(categoryPromises)

      // Save menu items
      const itemPromises = menuItems.map(async (item) => {
        const itemData = {
          restaurant_id: restaurantData?.id,
          name: item.name,
          description: item.description,
          price: item.price,
          category: item.category,
          image_url: item.image_url,
          is_available: true,
        }

        return supabase
          .from('menu_items')
          .upsert(itemData)
      })

      await Promise.all(itemPromises)

      onComplete({ categories, menuItems })
    } catch (error) {
      console.error('Error saving menu:', error)
      alert('Det oppstod en feil ved lagring av menyen. Prøv igjen.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <ChefHat className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Bygg din meny
        </h2>
        <p className="text-slate-600">
          Legg til kategorier og retter som kundene kan bestille
        </p>
      </div>

      {/* Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Kategorier</CardTitle>
          <CardDescription>
            Organiser menyen din i kategorier som forretter, hovedretter, etc.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {categories.map((category, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">{category.name}</h4>
                  <p className="text-sm text-slate-600">{category.description}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeCategory(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            
            <div className="flex gap-2">
              <Input
                placeholder="Ny kategori..."
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <Button onClick={addCategory} variant="outline">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Menu Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Menyelementer
            <Button onClick={addMenuItem} className="bg-amber-500 hover:bg-amber-600">
              <Plus className="h-4 w-4 mr-2" />
              Legg til rett
            </Button>
          </CardTitle>
          <CardDescription>
            Legg til retter med navn, beskrivelse og priser
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {menuItems.map((item) => (
              <div key={item.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium">{item.name}</h4>
                    <p className="text-sm text-slate-600 mb-2">{item.description}</p>
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-semibold">{item.price} kr</span>
                      <span className="text-sm bg-slate-100 px-2 py-1 rounded">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingItem(item)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeMenuItem(item.id!)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {menuItems.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                Ingen retter lagt til ennå. Klikk &quot;Legg til rett&quot; for å komme i gang.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button 
          onClick={handleSaveMenu}
          disabled={isLoading || menuItems.length === 0}
          className="bg-amber-500 hover:bg-amber-600"
        >
          {isLoading ? 'Lagrer...' : 'Lagre meny og fortsett'}
        </Button>
      </div>

      {/* Edit Item Modal would go here */}
      {editingItem && (
        <MenuItemEditor
          item={editingItem}
          categories={categories}
          onSave={saveMenuItem}
          onCancel={() => setEditingItem(null)}
        />
      )}
    </div>
  )
}

// Simple modal for editing menu items
function MenuItemEditor({ 
  item, 
  categories, 
  onSave, 
  onCancel 
}: {
  item: MenuItem
  categories: MenuCategory[]
  onSave: (item: MenuItem) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState(item)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">
          {item.id ? 'Rediger rett' : 'Legg til ny rett'}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="item-name">Navn</Label>
            <Input
              id="item-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="item-description">Beskrivelse</Label>
            <textarea
              id="item-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              rows={3}
            />
          </div>
          
          <div>
            <Label htmlFor="item-price">Pris (kr)</Label>
            <Input
              id="item-price"
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="item-category">Kategori</Label>
            <select
              id="item-category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              required
            >
              {categories.map((category) => (
                <option key={category.name} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
              Avbryt
            </Button>
            <Button type="submit" className="flex-1 bg-amber-500 hover:bg-amber-600">
              Lagre
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
} 