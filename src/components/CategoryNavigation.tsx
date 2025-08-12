'use client';

import React, { useRef, useEffect, useState } from 'react';
import { ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Category } from '@/types';

interface CategoryNavigationProps {
  categories: Category[];
  activeCategory: string;
  onCategoryClick: (categoryId: string) => void;
  onCartClick: () => void;
}

export default function CategoryNavigation({ categories, activeCategory, onCategoryClick, onCartClick }: CategoryNavigationProps) {
  const { state } = useCart();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const handleCategoryClick = (categoryId: string) => {
    onCategoryClick(categoryId);
    
    // Scroll the active category into view
    const container = scrollContainerRef.current;
    if (container) {
      const activeButton = container.querySelector(`[data-category="${categoryId}"]`) as HTMLElement;
      if (activeButton) {
        const containerRect = container.getBoundingClientRect();
        const buttonRect = activeButton.getBoundingClientRect();
        const scrollLeft = container.scrollLeft;
        
        if (buttonRect.left < containerRect.left + 50) {
          // Button is too far left, scroll left
          container.scrollTo({
            left: scrollLeft - (containerRect.left - buttonRect.left) - 50,
            behavior: 'smooth'
          });
        } else if (buttonRect.right > containerRect.right - 50) {
          // Button is too far right, scroll right
          container.scrollTo({
            left: scrollLeft + (buttonRect.right - containerRect.right) + 50,
            behavior: 'smooth'
          });
        }
      }
    }
  };

  const checkScrollability = () => {
    const container = scrollContainerRef.current;
    if (container) {
      setCanScrollLeft(container.scrollLeft > 0);
      setCanScrollRight(container.scrollLeft < container.scrollWidth - container.clientWidth);
    }
  };

  const scrollLeft = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = window.innerWidth < 768 ? 150 : 200; // Smaller scroll on mobile/tablet
      container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = window.innerWidth < 768 ? 150 : 200; // Smaller scroll on mobile/tablet
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      checkScrollability();
      container.addEventListener('scroll', checkScrollability);
      window.addEventListener('resize', checkScrollability);
      
      return () => {
        container.removeEventListener('scroll', checkScrollability);
        window.removeEventListener('resize', checkScrollability);
      };
    }
  }, [categories]);

  const totalItems = state.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <>
      {/* Category Navigation Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/30 elegant-shadow">
        <div className="mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12" style={{ maxWidth: '88rem' }}>
          <div className="relative py-4 md:py-2 lg:py-3">
            {/* Left scroll button and gradient mask */}
            {canScrollLeft && (
              <>
                <div className="absolute left-3 sm:left-4 top-0 bottom-0 w-16 md:w-20 z-10 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-r from-white via-white/95 via-white/85 via-white/60 to-transparent"></div>
                </div>
                <button
                  onClick={scrollLeft}
                  className="absolute left-4 sm:left-6 top-1/2 transform -translate-y-1/2 z-20 w-7 h-7 md:w-8 md:h-8 bg-white/95 hover:bg-white border border-slate-300 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110"
                >
                  <ChevronLeft className="w-3.5 h-3.5 md:w-4 md:h-4 text-slate-600" />
                </button>
              </>
            )}
            
            {/* Right scroll button and gradient mask */}
            {canScrollRight && (
              <>
                <div className="absolute right-3 sm:right-4 top-0 bottom-0 w-16 md:w-20 z-10 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-l from-white via-white/95 via-white/85 via-white/60 to-transparent"></div>
                </div>
                <button
                  onClick={scrollRight}
                  className="absolute right-4 sm:right-6 top-1/2 transform -translate-y-1/2 z-20 w-7 h-7 md:w-8 md:h-8 bg-white/95 hover:bg-white border border-slate-300 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110"
                >
                  <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4 text-slate-600" />
                </button>
              </>
            )}
            
            {/* Subtle fade on edges when no scroll arrows (to hint at scrollability) */}
            {!canScrollLeft && (
              <div className="absolute left-3 sm:left-4 top-0 bottom-0 w-4 md:w-6 bg-gradient-to-r from-white/40 to-transparent z-10 pointer-events-none"></div>
            )}
            {!canScrollRight && (
              <div className="absolute right-3 sm:right-4 top-0 bottom-0 w-4 md:w-6 bg-gradient-to-l from-white/40 to-transparent z-10 pointer-events-none"></div>
            )}
            
            {/* Scrollable Category Buttons Container */}
            <div 
              ref={scrollContainerRef}
              className="overflow-x-auto scroll-smooth scrollbar-hide"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              <div className="flex items-center gap-2 md:gap-3 min-w-max px-6 md:px-8">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    data-category={category.id}
                    onClick={() => handleCategoryClick(category.id)}
                    className={`px-4 md:px-6 py-3 md:py-1.5 lg:py-2 text-xs md:text-sm font-medium rounded-full transition-all duration-300 whitespace-nowrap border-2 flex-shrink-0 ${
                      activeCategory === category.id
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-600 shadow-lg'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-amber-50 border-slate-300 bg-white hover:border-amber-400 hover:shadow-md'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Floating Cart Button */}
      <div className="fixed bottom-6 md:bottom-8 right-4 md:right-8 z-50">
        <div className="relative">
          {/* Glow effect background */}
          {totalItems > 0 && (
            <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full blur-lg opacity-40 animate-pulse scale-110"></div>
          )}
          
          <button
            onClick={onCartClick}
            className={`relative w-16 h-16 md:w-20 md:h-20 rounded-full text-white transition-all duration-300 flex items-center justify-center group shadow-2xl ${
              totalItems > 0 
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 hover:scale-110 animate-bounce' 
                : 'bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 hover:scale-105'
            }`}
          >
            <ShoppingCart className="w-6 h-6 md:w-8 md:h-8 group-hover:scale-110 transition-transform duration-200 drop-shadow-lg" />
            
            {totalItems > 0 && (
              <>
                {/* Item count badge */}
                <div className="absolute -top-2 -right-2 md:-top-3 md:-right-3 w-8 h-8 md:w-10 md:h-10 bg-red-500 text-white text-sm md:text-lg font-bold rounded-full flex items-center justify-center shadow-xl border-2 md:border-4 border-white">
                  {totalItems > 99 ? '99+' : totalItems}
                </div>
                
                {/* Ripple effect */}
                <div className="absolute inset-0 rounded-full bg-white opacity-20 animate-ping"></div>
              </>
            )}
          </button>
          
          {/* Tooltip */}
          <div className="absolute bottom-full right-0 mb-3 md:mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
            <div className="bg-gray-900 text-white text-xs md:text-sm py-2 px-3 md:px-4 rounded-lg shadow-lg whitespace-nowrap">
              {totalItems > 0 ? `${totalItems} varer i handlekurven` : 'Handlekurv'}
              <div className="absolute top-full right-3 md:right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
} 