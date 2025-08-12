import { supabase } from './supabase'

// Types for database operations
export interface MenuCategory {
  id: string
  name: string
  description: string
  order: number
  is_active: boolean
  item_count?: number
}

export interface MenuItem {
  id: string
  restaurant_id: string
  category_id: string
  name: string
  description: string
  price: number
  category: string
  image_url?: string
  is_available: boolean
  allergens: string[]
  estimated_time: number
  sizes: MenuItemSize[]
  spice_levels: MenuItemSpiceLevel[]
  customizations: MenuItemCustomization[]
  drink_options: MenuItemDrinkOption[]
  allow_special_requests: boolean
  created_at: string
}

export interface MenuItemSize {
  id: string
  name: string
  priceModifier: number
}

export interface MenuItemSpiceLevel {
  id: string
  name: string
  level: number
}

export interface MenuItemCustomization {
  id: string
  name: string
  type: 'add' | 'remove'
  price: number
  category: string
}

export interface CreateCategoryData {
  name: string
  description?: string
  order?: number
}

export interface MenuItemDrinkOption {
  id: string
  name: string
  price: number
}

export interface CreateMenuItemData {
  category_id: string
  name: string
  description: string
  price: number
  image_url?: string
  is_available?: boolean
  allergens?: string[]
  estimated_time?: number
  sizes?: MenuItemSize[]
  spice_levels?: MenuItemSpiceLevel[]
  customizations?: MenuItemCustomization[]
  drink_options?: MenuItemDrinkOption[]
  allow_special_requests?: boolean
}

export interface UpdateMenuItemData extends Partial<CreateMenuItemData> {
  id: string
}

// Database service class
export class MenuDatabase {
  
  // Get user's restaurant ID
  static async getUserRestaurant(): Promise<string | null> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User not authenticated')

    const { data: restaurant, error } = await supabase
      .from('restaurants')
      .select('id')
      .eq('owner_id', user.id)
      .single()

    if (error) {
      console.error('Error fetching restaurant:', error)
      return null
    }

    return restaurant?.id || null
  }

  // Categories
  static async getCategories(): Promise<MenuCategory[]> {
    const restaurantId = await this.getUserRestaurant()
    if (!restaurantId) throw new Error('No restaurant found')

    const { data, error } = await supabase.rpc('get_menu_categories', {
      restaurant_id_param: restaurantId
    })

    if (error) {
      console.error('Error fetching categories:', error)
      throw new Error('Failed to fetch categories')
    }

    return data || []
  }

  static async createCategory(categoryData: CreateCategoryData): Promise<MenuCategory> {
    const restaurantId = await this.getUserRestaurant()
    if (!restaurantId) throw new Error('No restaurant found')

    const { data, error } = await supabase.rpc('create_menu_category', {
      restaurant_id_param: restaurantId,
      name_param: categoryData.name,
      description_param: categoryData.description || null,
      order_param: categoryData.order || 0
    })

    if (error) {
      console.error('Error creating category:', error)
      throw new Error('Failed to create category')
    }

    // Update restaurant slug and live status after creating first menu content
    await this.updateRestaurantAfterMenuSave(restaurantId)

    return data
  }

  static async updateCategory(id: string, categoryData: Partial<CreateCategoryData>): Promise<void> {
    const { error } = await supabase.rpc('update_menu_category', {
      category_id_param: id,
      name_param: categoryData.name,
      description_param: categoryData.description || null,
      order_param: categoryData.order || null
    })

    if (error) {
      console.error('Error updating category:', error)
      throw new Error('Failed to update category')
    }
  }

  static async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase.rpc('delete_menu_category', {
      category_id_param: id
    })

    if (error) {
      console.error('Error deleting category:', error)
      throw new Error('Failed to delete category')
    }
  }

  // Menu Items
  static async getMenuItems(): Promise<MenuItem[]> {
    const restaurantId = await this.getUserRestaurant()
    if (!restaurantId) throw new Error('No restaurant found')

    const { data, error } = await supabase.rpc('get_menu_items', {
      restaurant_id_param: restaurantId
    })

    if (error) {
      console.error('Error fetching menu items:', error)
      throw new Error('Failed to fetch menu items')
    }

    // Ensure JSONB fields are properly parsed as arrays
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const processedData = (data || []).map((item: any) => ({
      ...item,
      sizes: Array.isArray(item.sizes) ? item.sizes : [],
      spice_levels: Array.isArray(item.spice_levels) ? item.spice_levels : [],
      customizations: Array.isArray(item.customizations) ? item.customizations : [],
      drink_options: Array.isArray(item.drink_options) ? item.drink_options : [],
      allergens: Array.isArray(item.allergens) ? item.allergens : [],
      allow_special_requests: item.allow_special_requests || false
    }))

    return processedData
  }

  static async createMenuItem(itemData: CreateMenuItemData): Promise<MenuItem> {
    const restaurantId = await this.getUserRestaurant()
    if (!restaurantId) throw new Error('No restaurant found')

    const { data, error } = await supabase.rpc('create_menu_item', {
      restaurant_id_param: restaurantId,
      category_id_param: itemData.category_id,
      name_param: itemData.name,
      description_param: itemData.description,
      price_param: itemData.price,
      image_url_param: itemData.image_url || null,
      is_available_param: itemData.is_available ?? true,
      allergens_param: itemData.allergens || [],
      estimated_time_param: itemData.estimated_time || 15,
      sizes_param: JSON.stringify(itemData.sizes || []),
      spice_levels_param: JSON.stringify(itemData.spice_levels || []),
      customizations_param: JSON.stringify(itemData.customizations || []),
      drink_options_param: JSON.stringify(itemData.drink_options || []),
      allow_special_requests_param: itemData.allow_special_requests ?? false
    })

    if (error) {
      console.error('Error creating menu item:', error)
      throw new Error('Failed to create menu item')
    }

    // Update restaurant slug and live status after creating first menu item
    await this.updateRestaurantAfterMenuSave(restaurantId)

    return data
  }

  static async updateMenuItem(itemData: UpdateMenuItemData): Promise<void> {
    console.log('UpdateMenuItem called with:', itemData) // Debug log
    
    // Try direct update first to bypass RPC function issues
    const updateData: Record<string, unknown> = {}
    
    if (itemData.name !== undefined) updateData.name = itemData.name
    if (itemData.description !== undefined) updateData.description = itemData.description
    if (itemData.price !== undefined) updateData.price = itemData.price
    if (itemData.category_id !== undefined) updateData.category_id = itemData.category_id
    if (itemData.image_url !== undefined) updateData.image_url = itemData.image_url
    if (itemData.is_available !== undefined) updateData.is_available = itemData.is_available
    if (itemData.allergens !== undefined) updateData.allergens = itemData.allergens
    if (itemData.estimated_time !== undefined) updateData.estimated_time = itemData.estimated_time
    if (itemData.sizes !== undefined) updateData.sizes = itemData.sizes
    if (itemData.spice_levels !== undefined) updateData.spice_levels = itemData.spice_levels
    if (itemData.customizations !== undefined) updateData.customizations = itemData.customizations
    if (itemData.drink_options !== undefined) updateData.drink_options = itemData.drink_options
    if (itemData.allow_special_requests !== undefined) updateData.allow_special_requests = itemData.allow_special_requests
    
    updateData.updated_at = new Date().toISOString()
    
    console.log('Direct update data:', updateData) // Debug log
    
    const { error, data } = await supabase
      .from('menu_items')
      .update(updateData)
      .eq('id', itemData.id)
      .select()

    console.log('Direct update result:', { error, data }) // Debug log

    if (error) {
      console.error('Error updating menu item directly:', error)
      throw new Error(`Failed to update menu item: ${error.message}`)
    }
    
    console.log('Menu item updated successfully via direct update')
  }

  static async deleteMenuItem(id: string): Promise<void> {
    const { error } = await supabase.rpc('delete_menu_item', {
      item_id_param: id
    })

    if (error) {
      console.error('Error deleting menu item:', error)
      throw new Error('Failed to delete menu item')
    }
  }

  // Restaurant management
  private static generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[æøå]/g, (match) => {
        switch (match) {
          case 'æ': return 'ae';
          case 'ø': return 'o';
          case 'å': return 'a';
          default: return match;
        }
      })
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .trim()
      .substring(0, 50); // Limit length
  }

  private static async ensureUniqueSlug(baseSlug: string, restaurantId?: string): Promise<string> {
    let slug = baseSlug;
    let counter = 1;

    while (true) {
      const { data, error } = await supabase
        .from('restaurants')
        .select('id')
        .eq('slug', slug)
        .neq('id', restaurantId || ''); // Exclude current restaurant when updating

      if (error) {
        console.error('Error checking slug uniqueness:', error);
        break;
      }

      if (!data || data.length === 0) {
        break; // Slug is unique
      }

      // Add counter to make it unique
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    return slug;
  }

  static async updateRestaurantAfterMenuSave(restaurantId: string): Promise<void> {
    try {
      // Get restaurant details
      const { data: restaurant, error: restaurantError } = await supabase
        .from('restaurants')
        .select('name, slug, is_live')
        .eq('id', restaurantId)
        .single();

      if (restaurantError || !restaurant) {
        console.error('Error fetching restaurant:', restaurantError);
        return;
      }

      const updates: { slug?: string; is_live?: boolean } = {};

      // Generate slug if it doesn't exist or is placeholder
      if (!restaurant.slug || restaurant.slug.startsWith('temp-') || restaurant.slug === 'new-restaurant') {
        const baseSlug = this.generateSlug(restaurant.name);
        const uniqueSlug = await this.ensureUniqueSlug(baseSlug, restaurantId);
        updates.slug = uniqueSlug;
      }

      // Set restaurant to live if it's not already live
      if (!restaurant.is_live) {
        updates.is_live = true;
      }

      // Update if there are changes
      if (Object.keys(updates).length > 0) {
        const { error: updateError } = await supabase
          .from('restaurants')
          .update(updates)
          .eq('id', restaurantId);

        if (updateError) {
          console.error('Error updating restaurant:', updateError);
        } else {
          console.log('Restaurant updated successfully:', updates);
        }
      }

    } catch (error) {
      console.error('Error in updateRestaurantAfterMenuSave:', error);
    }
  }
}

// Convenience functions for easier imports
export const getCategories = () => MenuDatabase.getCategories()
export const createCategory = (data: CreateCategoryData) => MenuDatabase.createCategory(data)
export const updateCategory = (id: string, data: Partial<CreateCategoryData>) => MenuDatabase.updateCategory(id, data)
export const deleteCategory = (id: string) => MenuDatabase.deleteCategory(id)

export const getMenuItems = () => MenuDatabase.getMenuItems()
export const createMenuItem = (data: CreateMenuItemData) => MenuDatabase.createMenuItem(data)
export const updateMenuItem = (data: UpdateMenuItemData) => MenuDatabase.updateMenuItem(data)
export const deleteMenuItem = (id: string) => MenuDatabase.deleteMenuItem(id) 