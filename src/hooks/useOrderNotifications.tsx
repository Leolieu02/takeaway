'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export interface Order {
  id: string;
  orderId: string;
  customerName: string;
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
}

export interface OrderSummary {
  totalOrders: number;
  totalRevenue: number;
  todayOrders: number;
}

interface UseOrderNotificationsProps {
  enabled?: boolean;
  pollInterval?: number;
  onNewOrder?: (order: Order) => void;
}

export function useOrderNotifications({
  enabled = true,
  pollInterval = 30000, // 30 seconds
  onNewOrder
}: UseOrderNotificationsProps = {}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState<OrderSummary | null>(null);
  const [lastOrderCount, setLastOrderCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const previousOrdersRef = useRef<Set<string>>(new Set());

  // Initialize audio
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        audioRef.current = new Audio('/notification-sound.mp3');
        audioRef.current.preload = 'auto';
      } catch (error) {
        console.error('Failed to load notification sound:', error);
      }

      return () => {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
      };
    }
  }, []);

  // Request notification permission
  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationsEnabled(permission === 'granted');
      return permission === 'granted';
    }
    return false;
  }, []);

  // Play notification sound
  const playNotificationSound = useCallback(() => {
    if (!soundEnabled) return;
    
    try {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(error => {
          console.error('Failed to play notification sound:', error);
        });
      }
    } catch (error) {
      console.error('Error playing notification sound:', error);
    }
  }, [soundEnabled]);

  // Show browser notification
  const showNotification = useCallback((order: Order) => {
    if (!notificationsEnabled || !('Notification' in window)) return;

    const notification = new Notification('Ny bestilling! 🎉', {
      body: `${order.customerName} har bestilt for ${order.totalAmount} kr`,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: `order-${order.id}`,
      requireInteraction: true,
      
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    // Auto close after 10 seconds
    setTimeout(() => {
      notification.close();
    }, 10000);
  }, [notificationsEnabled]);

  // Fetch orders from API - removed all dependencies to avoid infinite loop
  const fetchOrders = useCallback(async () => {
    if (!enabled) return;

    try {
      setIsLoading(true);
      const response = await fetch('/api/get-supabase-orders?limit=10');
      
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const data = await response.json();
      const newOrders = data.orders || [];
      const newSummary = data.summary || null;

      // Check for new orders
      const currentOrderIds = new Set(newOrders.map((order: Order) => order.id));
      const newOrderIds = Array.from(currentOrderIds).filter((id) => !previousOrdersRef.current.has(id as string));

      if (newOrderIds.length > 0 && previousOrdersRef.current.size > 0) {
        // We have new orders and this isn't the first load
        const newOrdersList = newOrders.filter((order: Order) => newOrderIds.includes(order.id));
        
        // Process each new order
        newOrdersList.forEach((order: Order) => {
          // Call sound and notification functions directly to avoid dependency issues
          if (soundEnabled && audioRef.current) {
            try {
              audioRef.current.currentTime = 0;
              audioRef.current.play().catch(console.error);
            } catch (error) {
              console.error('Error playing sound:', error);
            }
          }

          if (notificationsEnabled && 'Notification' in window) {
            try {
              const notification = new Notification('Ny bestilling! 🎉', {
                body: `${order.customerName} har bestilt for ${order.totalAmount} kr`,
                icon: '/favicon.ico',
                badge: '/favicon.ico',
                tag: `order-${order.id}`,
                requireInteraction: true,
              });

              notification.onclick = () => {
                window.focus();
                notification.close();
              };

              setTimeout(() => notification.close(), 10000);
            } catch (error) {
              console.error('Error showing notification:', error);
            }
          }

          onNewOrder?.(order);
        });
      }

      // Update refs and state
      previousOrdersRef.current = currentOrderIds as Set<string>;
      setOrders(newOrders);
      setSummary(newSummary);
      setLastOrderCount(newOrders.length);

    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setIsLoading(false);
    }
  }, [enabled, notificationsEnabled, soundEnabled, onNewOrder]); // Include all dependencies

  // Setup polling - with minimal dependencies
  useEffect(() => {
    if (!enabled) return;

    // Initial fetch
    fetchOrders();

    // Setup interval
    intervalRef.current = setInterval(fetchOrders, pollInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, pollInterval]); // Removed fetchOrders dependency

  // Update notification settings when they change
  useEffect(() => {
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    orders,
    summary,
    isLoading,
    lastOrderCount,
    notificationsEnabled,
    soundEnabled,
    setSoundEnabled,
    requestNotificationPermission,
    playNotificationSound,
    showNotification,
    fetchOrders
  };
} 