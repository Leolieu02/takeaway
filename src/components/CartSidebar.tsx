'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Plus, Minus, ShoppingBag, Calendar, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCart } from '@/contexts/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays } from 'date-fns';
import { nb } from 'date-fns/locale';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onEditItem?: (index: number) => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose, onEditItem }) => {
  const { state, updateQuantity, removeItem, clearCart, setPickupInfo } = useCart();
  const [selectedPickupDate, setSelectedPickupDate] = useState<string>('');
  const [selectedPickupTime, setSelectedPickupTime] = useState<string>('');
  const [isNowSelected, setIsNowSelected] = useState<boolean>(false);
  const router = useRouter();

  // Generate pickup dates for the next 3 days
  const pickupDates = Array.from({ length: 3 }, (_, i) => {
    const date = addDays(new Date(), i);
    return {
      value: format(date, 'yyyy-MM-dd'),
      label: i === 0 ? 'I dag' : format(date, 'EEEE d. MMMM', { locale: nb })
    };
  });

  // Generate time slots (every 10 minutes from 11:00 to 22:00)
  const generateTimeSlots = (selectedDate: string) => {
    const timeSlots = [];
    const now = new Date();
    const isToday = format(now, 'yyyy-MM-dd') === selectedDate;
    
    for (let hour = 11; hour <= 22; hour++) {
      for (let minute = 0; minute < 60; minute += 10) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const slotDateTime = new Date(selectedDate + 'T' + timeString);
        
        // If it's today, only show times that are at least 15 minutes from now
        if (isToday) {
          const fifteenMinutesFromNow = new Date(now.getTime() + 15 * 60000);
          if (slotDateTime < fifteenMinutesFromNow) {
            continue;
          }
        }
        
        timeSlots.push({
          value: timeString,
          label: timeString
        });
      }
    }
    
    return timeSlots;
  };

  const timeSlots = selectedPickupDate ? generateTimeSlots(selectedPickupDate) : [];

  const handleDateChange = (date: string) => {
    setSelectedPickupDate(date);
    setSelectedPickupTime('');
    setIsNowSelected(false);
  };

  const handleNowSelection = () => {
    const now = new Date();
    const nowPlus15 = new Date(now.getTime() + 15 * 60000);
    setSelectedPickupDate(format(now, 'yyyy-MM-dd'));
    setSelectedPickupTime(format(nowPlus15, 'HH:mm'));
    setIsNowSelected(true);
  };

  const getPickupDateTime = () => {
    if (isNowSelected) {
      const now = new Date();
      const nowPlus15 = new Date(now.getTime() + 15 * 60000);
      return `Så snart som mulig (ca. ${format(nowPlus15, 'HH:mm')})`;
    }
    if (selectedPickupDate && selectedPickupTime) {
      const dateLabel = pickupDates.find(d => d.value === selectedPickupDate)?.label;
      return `${dateLabel} kl. ${selectedPickupTime}`;
    }
    return '';
  };

  const handleCheckout = () => {
    // Save pickup information to cart context
    if ((selectedPickupDate && selectedPickupTime) || isNowSelected) {
      const pickupDisplayText = getPickupDateTime();
      setPickupInfo({
        date: selectedPickupDate,
        time: selectedPickupTime,
        isNow: isNowSelected,
        displayText: pickupDisplayText
      });
    }
    
    router.push('/checkout');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-gradient-to-br from-slate-900/30 via-slate-800/20 to-slate-900/40 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center space-x-2">
                <ShoppingBag className="h-6 w-6 text-orange-600" />
                <h2 className="text-xl font-bold">Handlekurv</h2>
                {state.items.length > 0 && (
                  <Badge variant="secondary">
                    {state.items.reduce((total, item) => total + item.quantity, 0)}
                  </Badge>
                )}
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {state.items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                  <ShoppingBag className="h-16 w-16 text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Handlekurven er tom
                  </h3>
                  <p className="text-gray-600">
                    Legg til noen deilige retter for å komme i gang!
                  </p>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  {/* Cart Items */}
                  {state.items.map((item, index) => (
                    <motion.div
                      key={index}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors cursor-pointer"
                      onClick={() => onEditItem?.(index)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1 pr-2">
                        <h4 className="font-semibold text-gray-900">{item.dish.name}</h4>
                          <p className="text-xs text-blue-600 mt-1">Klikk for å redigere</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeItem(index.toString());
                          }}
                          className="text-red-600 hover:text-red-700 h-6 w-6 p-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Customizations */}
                      <div className="text-sm text-gray-600 space-y-1 mb-3">
                        {item.selectedSize && (
                          <div>Størrelse: {item.selectedSize.name}</div>
                        )}
                        {item.selectedSpiceLevel && (
                          <div>Styrke: {item.selectedSpiceLevel.name}</div>
                        )}
                        {item.selectedCustomizations.length > 0 && (
                          <div>
                            Tilpasninger: {item.selectedCustomizations.map(c => c.name).join(', ')}
                          </div>
                        )}
                        {item.selectedDrink && (
                          <div>Drikke: {item.selectedDrink.name}</div>
                        )}
                        {item.comment && (
                          <div>Kommentar: {item.comment}</div>
                        )}
                      </div>

                      {/* Quantity and Price */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateQuantity(index.toString(), item.quantity - 1);
                            }}
                            disabled={item.quantity <= 1}
                            className="h-8 w-8 p-0"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="font-medium">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateQuantity(index.toString(), item.quantity + 1);
                            }}
                            className="h-8 w-8 p-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <span className="font-bold text-orange-600">{item.totalPrice} kr</span>
                      </div>
                    </motion.div>
                  ))}

                  <Separator />

                  {/* Pickup Date */}
                  <div>
                    <Label className="text-base font-semibold flex items-center space-x-2 mb-2">
                      <Calendar className="h-4 w-4" />
                      <span>Hentetidspunkt</span>
                    </Label>
                    <Select value={selectedPickupDate} onValueChange={handleDateChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Velg dato for henting" />
                      </SelectTrigger>
                      <SelectContent>
                        {pickupDates.map((date) => (
                          <SelectItem key={date.value} value={date.value}>
                            {date.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Quick Now Option */}
                  <div className="flex justify-center">
                    <Button
                      variant="outline"
                      onClick={handleNowSelection}
                      className={`px-6 py-2 ${isNowSelected ? 'bg-blue-50 border-blue-500 text-blue-700' : ''}`}
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      Nå (20 min)
                    </Button>
                  </div>

                  {/* Time Slot */}
                  {selectedPickupDate && !isNowSelected && (
                    <div>
                      <Label className="text-base font-semibold flex items-center space-x-2 mb-2">
                        <Clock className="h-4 w-4" />
                        <span>Tid</span>
                      </Label>
                      <Select value={selectedPickupTime} onValueChange={setSelectedPickupTime}>
                        <SelectTrigger>
                          <SelectValue placeholder="Velg tid" />
                        </SelectTrigger>
                        <SelectContent>
                          {timeSlots.map((slot) => (
                            <SelectItem key={slot.value} value={slot.value}>
                              {slot.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Selected Pickup Info */}
                  {(selectedPickupDate && selectedPickupTime) || isNowSelected ? (
                    <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                      <div className="flex items-center space-x-2 text-green-800">
                        <Calendar className="h-4 w-4" />
                        <span className="font-semibold">Hentetidspunkt</span>
                      </div>
                      <p className="text-green-700 mt-1">
                        {getPickupDateTime()}
                      </p>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Footer */}
            {state.items.length > 0 && (
              <div className="border-t p-4 space-y-4">
                {/* Total */}
                <div className="space-y-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{state.items.reduce((total, item) => total + item.totalPrice, 0)} kr</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-xl font-bold">
                    <span>Total</span>
                    <span className="text-orange-600">{state.totalPrice} kr</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <Button
                  onClick={handleCheckout}
                  className="w-full py-3 text-lg font-semibold"
                  size="lg"
                  disabled={!isNowSelected && (!selectedPickupDate || !selectedPickupTime)}
                >
                  {(selectedPickupDate && selectedPickupTime) || isNowSelected ? 'Bestill nå' : 'Velg hentetidspunkt'}
                </Button>

                <Button
                  variant="outline"
                  onClick={clearCart}
                  className="w-full"
                >
                  Tøm handlekurv
                </Button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartSidebar; 