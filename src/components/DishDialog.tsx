'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, Minus, X, AlertTriangle, Flame } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dish, DishSize, SpiceLevel, Customization, DrinkOption, CartItem } from '@/types';
import { useCart } from '@/contexts/CartContext';

interface DishDialogProps {
  dish: Dish | null;
  isOpen: boolean;
  onClose: () => void;
  onCartOpen: () => void;
}

const DishDialog: React.FC<DishDialogProps> = ({ dish, isOpen, onClose, onCartOpen }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<DishSize | undefined>();
  const [selectedSpiceLevel, setSelectedSpiceLevel] = useState<SpiceLevel | undefined>();
  const [selectedCustomizations, setSelectedCustomizations] = useState<Customization[]>([]);
  const [selectedDrink, setSelectedDrink] = useState<DrinkOption | undefined>();
  const [comment, setComment] = useState('');
  const [imageError, setImageError] = useState(false);
  const [imageSrc, setImageSrc] = useState('');
  
  const { addItem } = useCart();

  // Reset image state when dish changes
  useEffect(() => {
    if (dish) {
      setImageError(false);
      setImageSrc(dish.image);
    }
  }, [dish]);

  const handleImageError = () => {
    if (!imageError) {
      setImageError(true);
      setImageSrc('https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=1600&h=800&fit=crop&crop=center');
    }
  };

  const handleClose = () => {
    // Reset form
    setQuantity(1);
    setSelectedSize(undefined);
    setSelectedSpiceLevel(undefined);
    setSelectedCustomizations([]);
    setSelectedDrink(undefined);
    setComment('');
    onClose();
  };

  const calculateTotalPrice = (): number => {
    if (!dish) return 0;
    
    let total = dish.price;
    
    if (selectedSize) {
      total += selectedSize.priceModifier;
    }
    
    if (selectedCustomizations) {
      total += selectedCustomizations.reduce((sum, customization) => sum + customization.price, 0);
    }
    
    if (selectedDrink) {
      total += selectedDrink.price;
    }
    
    return total * quantity;
  };

  const handleCustomizationToggle = (customization: Customization) => {
    setSelectedCustomizations(prev => {
      const isSelected = prev.find(c => c.id === customization.id);
      if (isSelected) {
        return prev.filter(c => c.id !== customization.id);
      } else {
        return [...prev, customization];
      }
    });
  };

  const handleAddToCart = () => {
    if (!dish) return;
    
    const cartItem: CartItem = {
      dishId: dish.id,
      dish,
      quantity,
      selectedSize,
      selectedSpiceLevel,
      selectedCustomizations,
      selectedDrink,
      comment: comment.trim() || undefined,
      totalPrice: calculateTotalPrice()
    };

    addItem(cartItem);
    handleClose();
    onCartOpen();
  };

  if (!dish) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-[250rem] w-[99vw] max-h-[90vh] bg-white rounded-2xl border-2 p-0 shadow-2xl flex flex-col overflow-hidden">
        <DialogTitle className="sr-only">{dish?.name || 'Dish Details'}</DialogTitle>
        {/* Top Hero Image Section - Fixed */}
        <div className="relative h-60 md:h-72 lg:h-80 bg-slate-900 rounded-t-2xl overflow-hidden flex-shrink-0">
          <Image
            src={imageSrc}
            alt={dish.name}
            fill
            className="object-cover"
            onError={handleImageError}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-slate-900/20" />
          
          {/* Floating Close Button */}
          <Button 
            variant="ghost" 
            onClick={handleClose}
            className="absolute top-8 left-8 w-14 h-14 rounded-full bg-white/90 hover:bg-white text-slate-800 p-0 backdrop-blur-md shadow-xl hover:scale-110 transition-all duration-300"
          >
            <X className="h-7 w-7" />
          </Button>

          {/* Title and Description Overlay - All screen sizes */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 bg-gradient-to-t from-slate-900/90 via-slate-900/70 to-transparent">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 md:mb-3 drop-shadow-lg">
              {dish.name}
            </h1>
            <p className="text-white/90 text-base md:text-lg leading-relaxed mb-3 md:mb-4 drop-shadow-md line-clamp-2">
              {dish.description}
            </p>
            <div className="flex items-center space-x-2">
              <span className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">{dish.price}</span>
              <span className="text-lg md:text-xl text-white/90 drop-shadow-md">kr</span>
            </div>
          </div>
        </div>

        {/* Scrollable Content Section */}
        <div className="flex-1 bg-white overflow-y-auto min-h-0">
          {/* Main Content */}
          <div className="px-8 py-6 pb-32">
            {/* Allergens */}
            {dish.allergens && dish.allergens.length > 0 && (
              <div className="mb-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <h3 className="font-semibold text-amber-800">Allergens</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {dish.allergens.map((allergen) => (
                    <Badge key={allergen} className="bg-amber-100 text-amber-800 border-amber-300">
                      {allergen}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Options in a cleaner grid */}
            <div className="space-y-6">
              {/* Size Selection */}
              {dish.sizes && dish.sizes.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Size</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {dish.sizes.map((size) => (
                      <button
                        key={size.id}
                        onClick={() => setSelectedSize(size)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          selectedSize?.id === size.id
                            ? 'border-blue-500 bg-blue-50 text-blue-900'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{size.name}</span>
                          <span className="text-gray-600">
                            {size.priceModifier > 0 ? `+${size.priceModifier}` : size.priceModifier} kr
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Spice Level */}
              {dish.spiceLevels && dish.spiceLevels.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Spice Level</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {dish.spiceLevels.map((spiceLevel) => (
                      <button
                        key={spiceLevel.id}
                        onClick={() => setSelectedSpiceLevel(spiceLevel)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          selectedSpiceLevel?.id === spiceLevel.id
                            ? 'border-red-500 bg-red-50 text-red-900'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{spiceLevel.name}</span>
                          <div className="flex space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <Flame
                                key={i}
                                className={`w-4 h-4 ${
                                  i < spiceLevel.level ? 'text-red-500 fill-current' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Customizations */}
              {dish.customizations && dish.customizations.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Customizations</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {dish.customizations.map((customization) => {
                      const isSelected = selectedCustomizations.find(c => c.id === customization.id);
                      return (
                        <button
                          key={customization.id}
                          onClick={() => handleCustomizationToggle(customization)}
                          className={`p-4 rounded-lg border-2 transition-all text-left ${
                            isSelected
                              ? 'border-green-500 bg-green-50 text-green-900'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">{customization.name}</span>
                              {customization.type === 'remove' && (
                                <Badge className="bg-red-100 text-red-700 text-xs">Remove</Badge>
                              )}
                              {customization.type === 'add' && (
                                <Badge className="bg-green-100 text-green-700 text-xs">Add</Badge>
                              )}
                            </div>
                            <span className="text-gray-600">
                              {customization.price === 0 ? "Free" : `+${customization.price} kr`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Drinks */}
              {dish.drinkOptions && dish.drinkOptions.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Add a Drink</h3>
                  <Select onValueChange={(value) => {
                    const drink = dish.drinkOptions?.find(d => d.id === value);
                    setSelectedDrink(drink);
                  }}>
                    <SelectTrigger className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300 focus:border-blue-500">
                      <SelectValue placeholder="Choose a drink (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {dish.drinkOptions.map((drink) => (
                        <SelectItem key={drink.id} value={drink.id}>
                          <div className="flex justify-between items-center w-full">
                            <span>{drink.name}</span>
                            <span className="ml-4 font-semibold">{drink.price} kr</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Special Requests */}
              {dish.allowSpecialRequests && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Special Requests</h3>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Any special requests or notes..."
                    className="w-full p-4 border-2 border-gray-200 rounded-lg resize-none h-24 focus:border-blue-500 focus:outline-none transition-colors"
                    maxLength={200}
                  />
                  <p className="text-sm text-gray-500 mt-1 text-right">{comment.length}/200</p>
                </div>
              )}
            </div>
          </div>

          {/* Quantity and Add to Cart - Fixed at bottom */}
          <div className="border-t border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <span className="text-lg font-semibold text-gray-900">Quantity:</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-400 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-lg font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-gray-400 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{calculateTotalPrice()} kr</p>
              </div>
            </div>
            <button
              onClick={handleAddToCart}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors text-lg"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DishDialog;