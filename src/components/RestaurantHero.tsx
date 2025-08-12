'use client';

import React from 'react';
import Image from 'next/image';
import { Clock, Calendar } from 'lucide-react';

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

interface RestaurantHeroProps {
  restaurant?: RestaurantData;
}

interface OpeningHour {
  day: string;
  isOpen: boolean;
  openTime?: string;
  closeTime?: string;
}

// Function to format opening hours from JSON to readable text
function formatOpeningHours(openingHoursData: string | undefined): string {
  if (!openingHoursData) {
    return 'Åpent til 23:00';
  }

  // If it's already a simple string (fallback), return it
  if (!openingHoursData.startsWith('[') && !openingHoursData.startsWith('{')) {
    return openingHoursData;
  }

  try {
    const hours: OpeningHour[] = JSON.parse(openingHoursData);
    
    // Get current day of week (0 = Sunday, 1 = Monday, etc.)
    const today = new Date().getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const todayName = dayNames[today];
    
    // Find today's hours
    const todayHours = hours.find(h => h.day === todayName);
    
    if (todayHours && todayHours.isOpen && todayHours.openTime && todayHours.closeTime) {
      return `Åpent til ${todayHours.closeTime}`;
    } else if (todayHours && !todayHours.isOpen) {
      // Find next open day
      const nextOpenDay = hours.find(h => h.isOpen);
      if (nextOpenDay) {
        const dayNameMap: { [key: string]: string } = {
          'monday': 'mandag',
          'tuesday': 'tirsdag', 
          'wednesday': 'onsdag',
          'thursday': 'torsdag',
          'friday': 'fredag',
          'saturday': 'lørdag',
          'sunday': 'søndag'
        };
        return `Stengt i dag, åpner ${dayNameMap[nextOpenDay.day]} ${nextOpenDay.openTime}`;
      }
      return 'Stengt i dag';
    }
    
    // Fallback - show general hours
    const openDays = hours.filter(h => h.isOpen);
    if (openDays.length > 0) {
      const firstOpenDay = openDays[0];
      return `Åpent ${firstOpenDay.openTime}-${firstOpenDay.closeTime}`;
    }
    
    return 'Se åpningstider';
  } catch (error) {
    console.error('Error parsing opening hours:', error);
    return 'Se åpningstider';
  }
}

export default function RestaurantHero({ restaurant }: RestaurantHeroProps) {
  // Use provided restaurant data or fallback to defaults
  const restaurantName = restaurant?.name || 'Thai Takeaway';
  const restaurantDescription = restaurant?.description || 'Autentisk thailandsk kulinarisk kunst';
  const coverImage = restaurant?.cover_image_url || '/images/hero-background.jpg';
  const logoUrl = restaurant?.logo_url;
  const openingHours = formatOpeningHours(restaurant?.opening_hours);

  return (
    <div className="relative">
      {/* Hero Background */}
      <div className="relative h-80 md:h-96 overflow-hidden">
        <Image
          src={coverImage}
          alt={`${restaurantName} background`}
          fill
          className="object-cover"
          priority
        />
        
        {/* Elegant Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/40 to-transparent" />
        
        {/* Restaurant Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="mx-auto px-4 sm:px-6 lg:px-8 xl:px-12" style={{ maxWidth: '88rem' }}>
            <div className="flex items-center space-x-6">
              {/* Elegant Logo */}
              <div className="w-20 h-20 bg-white rounded-xl flex items-center justify-center flex-shrink-0 elegant-shadow">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={`${restaurantName} logo`}
                    width={60}
                    height={60}
                    className="object-cover rounded-lg"
                  />
                ) : (
                  <span className="text-3xl font-bold text-slate-900 serif-heading">
                    {restaurantName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              {/* Restaurant Details */}
              <div className="flex-1">
                <h1 className="serif-heading text-4xl md:text-5xl font-medium mb-2 text-white">
                  {restaurantName}
                </h1>
                <p className="text-xl text-gray-200 text-elegant">
                  {restaurantDescription}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Elegant Info Bar */}
      <div className="bg-white border-b border-slate-200 elegant-shadow">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8" style={{ maxWidth: '88rem' }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm justify-items-center md:justify-items-start">
            {/* Delivery Information */}
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-slate-600" />
              </div>
              <div>
                <div className="font-medium text-slate-900 text-lg">Henting 5-15 min</div>
                <div className="text-slate-600">Levering 25-35 min · Gratis over 200 kr</div>
              </div>
            </div>

            {/* Opening Hours */}
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="font-medium text-slate-900 text-lg">{openingHours}</div>
                <div className="text-slate-600">Man-Søn · Se fullstendige åpningstider</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 