'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { notFound } from 'next/navigation';
import DishCard from '@/components/DishCard';
import DishDialog from '@/components/DishDialog';
import CartSidebar from '@/components/CartSidebar';
import RestaurantHero from '@/components/RestaurantHero';
import CategoryNavigation from '@/components/CategoryNavigation';
import { Dish, Category } from '@/types';
import { Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/contexts/CartContext';

interface RestaurantData {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  opening_hours: string;
  logo_url: string;
  cover_image_url: string;
  is_live: boolean;
}

interface RestaurantPageProps {
  params: Promise<{ slug: string }>;
}

export default function RestaurantPage({ params }: RestaurantPageProps) {
  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const categoryRefs = useRef<{ [key: string]: HTMLElement | null }>({});
  
  const { state } = useCart();

  // Resolve params and fetch restaurant data
  useEffect(() => {
    async function fetchRestaurantData() {
      try {
        setLoading(true);
        
        // Resolve the params promise first
        const resolvedParams = await params;
        const restaurantSlug = resolvedParams.slug;
        
        // Fetch restaurant by slug
        const { data: restaurantData, error: restaurantError } = await supabase
          .from('restaurants')
          .select('*')
          .eq('slug', restaurantSlug)
          .eq('is_live', true)
          .eq('is_active', true)
          .single();

        if (restaurantError || !restaurantData) {
          console.error('Restaurant not found with slug:', restaurantSlug);
          notFound();
          return;
        }

        setRestaurant(restaurantData);

        // Fetch menu categories
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('menu_categories')
          .select('*')
          .eq('restaurant_id', restaurantData.id)
          .eq('is_active', true)
          .order('order', { ascending: true });

        if (categoriesError) {
          console.error('Categories error:', categoriesError);
          setError('Failed to load menu categories');
          return;
        }

        // Transform categories to match the expected format
        const transformedCategories: Category[] = (categoriesData || []).map(cat => ({
          id: cat.id,
          name: cat.name,
          description: cat.description || '',
          order: cat.order || 0
        }));

        setCategories(transformedCategories);

        // Fetch menu items
        const { data: itemsData, error: itemsError } = await supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', restaurantData.id)
          .eq('is_available', true)
          .order('name', { ascending: true });

        if (itemsError) {
          console.error('Items error:', itemsError);
          setError('Failed to load menu items');
          return;
        }

        // Transform menu items to match the expected Dish format
        const transformedDishes: Dish[] = (itemsData || []).map(item => ({
          id: item.id,
          name: item.name,
          description: item.description || '',
          price: Number(item.price),
          image: item.image_url || '/images/placeholder-dish.svg',
          category: item.category_id || 'uncategorized',
          allergens: item.allergens || [],
          sizes: Array.isArray(item.sizes) ? item.sizes : [],
          spiceLevels: Array.isArray(item.spice_levels) ? item.spice_levels : [],
          customizations: Array.isArray(item.customizations) ? item.customizations : [],
          drinkOptions: Array.isArray(item.drink_options) ? item.drink_options : [],
          allowSpecialRequests: item.allow_special_requests || false,
          estimatedTime: item.estimated_time || 15,
          available: item.is_available
        }));

        setDishes(transformedDishes);

      } catch (err) {
        console.error('Error fetching restaurant data:', err);
        setError('Failed to load restaurant data');
      } finally {
        setLoading(false);
      }
    }

    fetchRestaurantData();
  }, [params]);

  // Filter dishes based on search query
  const filteredDishes = dishes.filter(dish =>
    dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dish.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group dishes by category
  const dishesByCategory = categories.reduce((acc, category) => {
    const categoryDishes = filteredDishes.filter(dish => dish.category === category.id);
    if (categoryDishes.length > 0) {
      acc[category.id] = {
        ...category,
        dishes: categoryDishes
      };
    }
    return acc;
  }, {} as Record<string, { id: string; name: string; description: string; order: number; dishes: Dish[] }>);

  // Set up intersection observer for category detection
  useEffect(() => {
    if (searchQuery || Object.keys(dishesByCategory).length === 0) return;

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const categoryId = entry.target.getAttribute('data-category-id');
          if (categoryId) {
            setActiveCategory(categoryId);
          }
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      threshold: 0.3,
      rootMargin: '-20% 0px -40% 0px'
    });

    // Observe all category sections
    Object.keys(dishesByCategory).forEach((categoryId) => {
      const element = categoryRefs.current[categoryId];
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [searchQuery, dishesByCategory]);

  // Set initial active category
  useEffect(() => {
    if (!searchQuery && !activeCategory && Object.keys(dishesByCategory).length > 0) {
      const firstCategory = Object.keys(dishesByCategory)[0];
      setActiveCategory(firstCategory);
    }
  }, [dishesByCategory, activeCategory, searchQuery]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCategoryClick = (categoryId: string) => {
    const element = categoryRefs.current[categoryId];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDishClick = (dish: Dish) => {
    setSelectedDish(dish);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedDish(null);
  };

  const handleCartClick = () => {
    setIsCartOpen(true);
  };

  const handleEditCartItem = (index: number) => {
    const cartItem = state.items[index];
    if (cartItem) {
      // Convert cart item back to dish format for editing
      const dishForEditing: Dish = {
        ...cartItem.dish,
        // Ensure we have all the required fields
        sizes: cartItem.dish.sizes || [],
        spiceLevels: cartItem.dish.spiceLevels || [],
        customizations: cartItem.dish.customizations || [],
        drinkOptions: cartItem.dish.drinkOptions || []
      };
      
      setSelectedDish(dishForEditing);
      setIsDialogOpen(true);
      setIsCartOpen(false); // Close cart when editing
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Laster restaurant...</p>
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Restaurant ikke funnet</h1>
          <p className="text-slate-600">{error || 'Denne restauranten eksisterer ikke eller er ikke tilgjengelig.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Restaurant Hero Section */}
      <RestaurantHero restaurant={restaurant} />

      {/* Search Section */}
      <div className="bg-gradient-to-b from-stone-50 to-white border-b border-slate-200/50">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-6" style={{ maxWidth: '88rem' }}>
          <div className="max-w-2xl mx-auto">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none z-10">
                <Search className="h-5 w-5 text-slate-400 group-focus-within:text-amber-500 transition-colors duration-300" />
              </div>
              <input
                type="text"
                placeholder="Søk etter retter"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-16 pr-16 py-4 text-lg font-medium border border-slate-300/50 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 rounded-2xl bg-white/90 backdrop-blur-sm transition-all duration-300 text-slate-900 placeholder-slate-400 shadow-lg hover:shadow-xl focus:shadow-2xl focus:bg-white group text-elegant"
              />
              {searchQuery && (
                <button
                  onClick={() => handleSearch('')}
                  className="absolute inset-y-0 right-0 pr-6 flex items-center text-slate-400 hover:text-amber-600 transition-all duration-200 z-10 hover:scale-110"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
              
              {/* Elegant bottom accent line */}
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-300 group-focus-within:w-full rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Navigation */}
      <CategoryNavigation 
        categories={categories}
        activeCategory={activeCategory}
        onCategoryClick={handleCategoryClick}
        onCartClick={handleCartClick}
      />

      <main className="mx-auto px-4 sm:px-6 lg:px-8 xl:px-12" style={{ maxWidth: '88rem' }}>
        {/* Search Results Header */}
        {searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 pt-8"
          >
            <p className="text-slate-500 text-sm">
              {filteredDishes.length} {filteredDishes.length === 1 ? 'resultat' : 'resultater'}
            </p>
          </motion.div>
        )}

        {/* Search Results - Individual Items */}
        {searchQuery && filteredDishes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredDishes.map((dish: Dish, dishIndex: number) => (
                <motion.div
                  key={dish.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: dishIndex * 0.05 }}
                >
                  <DishCard dish={dish} onClick={handleDishClick} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* No search results */}
        {searchQuery && filteredDishes.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
                         <p className="text-slate-500 text-lg">Ingen retter funnet for &ldquo;{searchQuery}&rdquo;</p>
          </motion.div>
        )}

        {/* Dishes by Category - Only show when NOT searching */}
        {!searchQuery && Object.values(dishesByCategory).map((category, categoryIndex) => (
          <motion.section
            key={category.id}
            ref={(el) => { if (el) categoryRefs.current[category.id] = el; }}
            data-category-id={category.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: categoryIndex * 0.15 }}
            className="mb-16"
          >
            <div className="mb-8 pt-12">
              <h2 className="serif-heading text-4xl font-medium text-slate-900 mb-4">
                {category.name}
              </h2>
              <p className="text-xl text-slate-600 leading-relaxed text-elegant">
                {category.description}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {category.dishes.map((dish: Dish, dishIndex: number) => (
                <motion.div
                  key={dish.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: dishIndex * 0.05 }}
                >
                  <DishCard dish={dish} onClick={handleDishClick} />
                </motion.div>
              ))}
            </div>
          </motion.section>
        ))}

        {/* No categories/dishes available */}
        {!searchQuery && Object.keys(dishesByCategory).length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Meny kommer snart</h2>
            <p className="text-slate-600">Denne restauranten jobber med å sette opp menyen sin.</p>
          </motion.div>
        )}
      </main>

      {/* Dish Dialog */}
      {selectedDish && (
        <DishDialog
          dish={selectedDish}
          isOpen={isDialogOpen}
          onClose={handleCloseDialog}
          onCartOpen={() => setIsCartOpen(true)}
        />
      )}

      {/* Cart Sidebar */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onEditItem={handleEditCartItem}
      />
    </div>
  );
} 