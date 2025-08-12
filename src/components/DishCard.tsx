'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dish } from '@/types';
import { motion } from 'framer-motion';

interface DishCardProps {
  dish: Dish;
  onClick: (dish: Dish) => void;
}

const DishCard: React.FC<DishCardProps> = ({ dish, onClick }) => {
  const [imageError, setImageError] = useState(false);
  const [imageSrc, setImageSrc] = useState(dish.image);

  // Reset image state when dish changes
  useEffect(() => {
    setImageError(false);
    setImageSrc(dish.image);
  }, [dish.image]);

  const handleImageError = () => {
    if (!imageError) {
      setImageError(true);
      setImageSrc('https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=300&fit=crop&crop=center');
    }
  };

  const handleCardClick = () => {
    if (dish.available) {
      onClick(dish);
    }
  };

  const handleAddButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when clicking add button
    if (dish.available) {
      onClick(dish);
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.01, y: -4 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onClick={handleCardClick}
      className={`bg-white rounded-2xl border border-slate-200 transition-all duration-300 cursor-pointer overflow-hidden
        hover:border-amber-200 hover:bg-slate-50/50 elegant-shadow hover:shadow-2xl
        ${!dish.available ? 'opacity-60 cursor-not-allowed hover:shadow-sm hover:border-slate-200 hover:bg-white' : ''}
      `}
    >
      <div className="p-8 flex items-center space-x-6">
        {/* Left side - Content */}
        <div className="flex-1 min-w-0">
          {/* Dish Name */}
          <h3 className="serif-heading text-2xl font-medium text-slate-900 mb-3 line-clamp-1">
            {dish.name}
          </h3>
          
          {/* Description */}
          <p className="text-slate-600 text-base mb-4 line-clamp-2 text-elegant leading-relaxed">
            {dish.description}
          </p>
          
          {/* Allergens */}
          {dish.allergens && dish.allergens.length > 0 && (
            <div className="flex items-center space-x-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <span className="text-sm text-amber-700 font-medium">
                {dish.allergens.slice(0, 2).join(', ')}
                {dish.allergens.length > 2 && ` +${dish.allergens.length - 2} flere`}
              </span>
            </div>
          )}
          
          {/* Price */}
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-semibold text-slate-900">{dish.price}</span>
            <span className="text-lg text-slate-600">kr</span>
          </div>
        </div>
        
        {/* Right side - Image and Add Button */}
        <div className="relative flex-shrink-0">
          <div className="w-32 h-32 relative overflow-hidden rounded-xl">
            <Image
              src={imageSrc}
              alt={dish.name}
              fill
              className="object-cover transition-transform duration-500 hover:scale-110"
              onError={handleImageError}
            />
            
            {!dish.available && (
              <div className="absolute inset-0 bg-slate-900 bg-opacity-70 flex items-center justify-center rounded-xl">
                <span className="text-white text-sm font-medium tracking-wide">UTSOLGT</span>
              </div>
            )}
          </div>
          
          {/* Elegant Add Button */}
          {dish.available && (
            <Button
              onClick={handleAddButtonClick}
              size="sm"
              className="absolute -bottom-3 -right-3 w-12 h-12 rounded-full bg-slate-900 hover:bg-slate-800 text-white p-0 elegant-shadow hover:shadow-xl transition-all duration-300 hover:scale-105 border-4 border-white"
            >
              <Plus className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default DishCard; 