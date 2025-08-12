'use client';

import React, { createContext, useContext, useReducer } from 'react';
import { CartItem, Campaign } from '@/types';

interface CartState {
  items: CartItem[];
  appliedCampaign?: Campaign;
  totalPrice: number;
  totalEstimatedTime: number;
  pickupInfo?: {
    date: string;
    time: string;
    isNow: boolean;
    displayText: string;
  };
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { itemId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'APPLY_CAMPAIGN'; payload: Campaign }
  | { type: 'REMOVE_CAMPAIGN' }
  | { type: 'SET_PICKUP_INFO'; payload: { date: string; time: string; isNow: boolean; displayText: string } };

interface CartContextType {
  state: CartState;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCampaign: (campaign: Campaign) => void;
  removeCampaign: () => void;
  setPickupInfo: (pickupInfo: { date: string; time: string; isNow: boolean; displayText: string }) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const calculateTotalPrice = (items: CartItem[], campaign?: Campaign): number => {
  const subtotal = items.reduce((total, item) => total + item.totalPrice, 0);
  
  if (campaign) {
    if (campaign.minimumOrder && subtotal < campaign.minimumOrder) {
      return subtotal;
    }
    
    if (campaign.applicableDishes) {
      const applicableItemsTotal = items
        .filter(item => campaign.applicableDishes!.includes(item.dishId))
        .reduce((total, item) => total + item.totalPrice, 0);
      const nonApplicableItemsTotal = subtotal - applicableItemsTotal;
      const discount = applicableItemsTotal * (campaign.discount / 100);
      return nonApplicableItemsTotal + applicableItemsTotal - discount;
    } else {
      const discount = subtotal * (campaign.discount / 100);
      return subtotal - discount;
    }
  }
  
  return subtotal;
};

const calculateTotalTime = (items: CartItem[]): number => {
  return Math.max(...items.map(item => item.dish.estimatedTime), 0);
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_ITEM':
      const existingItemIndex = state.items.findIndex(
        item => 
          item.dishId === action.payload.dishId &&
          item.selectedSize?.id === action.payload.selectedSize?.id &&
          item.selectedSpiceLevel?.id === action.payload.selectedSpiceLevel?.id &&
          JSON.stringify(item.selectedCustomizations) === JSON.stringify(action.payload.selectedCustomizations) &&
          item.selectedDrink?.id === action.payload.selectedDrink?.id
      );

      let newItems;
      if (existingItemIndex > -1) {
        newItems = [...state.items];
        newItems[existingItemIndex].quantity += action.payload.quantity;
        newItems[existingItemIndex].totalPrice = newItems[existingItemIndex].totalPrice + action.payload.totalPrice;
      } else {
        newItems = [...state.items, action.payload];
      }

      return {
        ...state,
        items: newItems,
        totalPrice: calculateTotalPrice(newItems, state.appliedCampaign),
        totalEstimatedTime: calculateTotalTime(newItems)
      };

    case 'REMOVE_ITEM':
      const filteredItems = state.items.filter((_, index) => index.toString() !== action.payload);
      return {
        ...state,
        items: filteredItems,
        totalPrice: calculateTotalPrice(filteredItems, state.appliedCampaign),
        totalEstimatedTime: calculateTotalTime(filteredItems)
      };

    case 'UPDATE_QUANTITY':
      const updatedItems = state.items.map((item, index) => {
        if (index.toString() === action.payload.itemId) {
          const pricePerUnit = item.totalPrice / item.quantity;
          return {
            ...item,
            quantity: action.payload.quantity,
            totalPrice: pricePerUnit * action.payload.quantity
          };
        }
        return item;
      });

      return {
        ...state,
        items: updatedItems,
        totalPrice: calculateTotalPrice(updatedItems, state.appliedCampaign),
        totalEstimatedTime: calculateTotalTime(updatedItems)
      };

    case 'CLEAR_CART':
      return {
        items: [],
        totalPrice: 0,
        totalEstimatedTime: 0
      };

    case 'APPLY_CAMPAIGN':
      return {
        ...state,
        appliedCampaign: action.payload,
        totalPrice: calculateTotalPrice(state.items, action.payload)
      };

    case 'REMOVE_CAMPAIGN':
      return {
        ...state,
        appliedCampaign: undefined,
        totalPrice: calculateTotalPrice(state.items)
      };

    case 'SET_PICKUP_INFO':
      return {
        ...state,
        pickupInfo: action.payload
      };

    default:
      return state;
  }
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    totalPrice: 0,
    totalEstimatedTime: 0
  });

  const addItem = (item: CartItem) => {
    dispatch({ type: 'ADD_ITEM', payload: item });
  };

  const removeItem = (itemId: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: itemId });
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
    } else {
      dispatch({ type: 'UPDATE_QUANTITY', payload: { itemId, quantity } });
    }
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const applyCampaign = (campaign: Campaign) => {
    dispatch({ type: 'APPLY_CAMPAIGN', payload: campaign });
  };

  const removeCampaign = () => {
    dispatch({ type: 'REMOVE_CAMPAIGN' });
  };

  const setPickupInfo = (pickupInfo: { date: string; time: string; isNow: boolean; displayText: string }) => {
    dispatch({ type: 'SET_PICKUP_INFO', payload: pickupInfo });
  };

  return (
    <CartContext.Provider
      value={{
        state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        applyCampaign,
        removeCampaign,
        setPickupInfo
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}; 