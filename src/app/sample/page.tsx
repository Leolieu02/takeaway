'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import DishCard from '@/components/DishCard';
import DishDialog from '@/components/DishDialog';
import CartSidebar from '@/components/CartSidebar';
import RestaurantHero from '@/components/RestaurantHero';
import CategoryNavigation from '@/components/CategoryNavigation';
import { Dish } from '@/types';
import { dishes, categories } from '@/data/mockData';
import { Search } from 'lucide-react';

export default function SamplePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const categoryRefs = useRef<{ [key: string]: HTMLElement | null }>({});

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

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Restaurant Hero Section */}
      <RestaurantHero />

      {/* Refined Search Section */}
      <div className="bg-gradient-to-b from-stone-50 to-white border-b border-slate-200/50">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-6" style={{ maxWidth: '88rem' }}>
          <div className="max-w-2xl mx-auto">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none z-10">
                <Search className="h-5 w-5 text-slate-400 group-focus-within:text-amber-500 transition-colors duration-300" />
              </div>
              <input
                type="text"
                placeholder="Søk etter thailandske retter"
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
              <p className="text-slate-600 text-lg text-elegant mb-2">
                {category.description}
              </p>
              {category.dishes.length > 1 && (
                <p className="text-slate-500 text-sm uppercase tracking-wider">
                  {category.dishes.length} kulinariske valg
                </p>
              )}
              <div className="w-32 h-0.5 bg-gradient-to-r from-amber-600 to-amber-400 mt-6"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {category.dishes.map((dish: Dish, dishIndex: number) => (
                <motion.div
                  key={dish.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: (categoryIndex * 0.1) + (dishIndex * 0.05) }}
                >
                  <DishCard dish={dish} onClick={handleDishClick} />
                </motion.div>
              ))}
            </div>
          </motion.section>
        ))}

        {/* No Results */}
        {searchQuery && filteredDishes.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <div className="text-8xl mb-8 opacity-50">🔍</div>
            <h3 className="serif-heading text-3xl font-medium text-slate-900 mb-4">
              Ingen kulinariske opplevelser funnet
            </h3>
            <p className="text-slate-600 text-lg text-elegant mb-8 max-w-md mx-auto">
              Vi beklager, men vi kunne ikke finne noen retter som matcher ditt søk. Utforsk våre andre eksklusive tilbud.
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center px-8 py-3 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-all duration-300 elegant-shadow"
            >
              Utforsk hele menyen
            </button>
          </motion.div>
        )}

        {/* Empty State */}
        {!searchQuery && Object.keys(dishesByCategory).length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <div className="text-8xl mb-8 opacity-50">🍽️</div>
            <h3 className="serif-heading text-3xl font-medium text-slate-900 mb-4">
              Meny oppdateres
            </h3>
            <p className="text-slate-600 text-lg text-elegant max-w-md mx-auto">
              Vi jobber med å kuratere våre eksklusive kulinariske opplevelser. Vennligst kom tilbake snart.
            </p>
          </motion.div>
        )}

        <div className="pb-16"></div>
      </main>

      {/* Dish Dialog */}
      <DishDialog
        dish={selectedDish}
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        onCartOpen={handleCartClick}
      />

      {/* Cart Sidebar */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </div>
  );
} 