'use client';

import React, { useState } from 'react';
import { Search, ShoppingCart, ArrowLeft, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import Link from 'next/link';

interface HeaderProps {
  onSearch: (query: string) => void;
  onCartClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSearch, onCartClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { state } = useCart();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch(query);
  };

  const totalItems = state.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left side - Back button and location (Wolt style) */}
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" className="p-2">
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </Button>
            <div className="hidden sm:flex items-center space-x-1 text-sm">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="text-gray-700">Kunnskap...</span>
            </div>
          </div>

          {/* Center - Logo */}
          <div className="flex-1 text-center">
            <h1 className="text-xl font-bold text-gray-900">Wolt</h1>
          </div>

          {/* Right side - Search and Cart */}
          <div className="flex items-center space-x-2">
            {/* Search icon for mobile */}
            <Button variant="ghost" size="sm" className="p-2 md:hidden">
              <Search className="h-5 w-5 text-gray-600" />
            </Button>

            {/* Desktop Search */}
            <div className="hidden md:block w-64">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <Input
                  type="text"
                  placeholder="Søk i Wolt..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="pl-10 pr-3 py-2 text-sm border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Cart Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onCartClick}
              className="relative p-2"
            >
              <ShoppingCart className="h-5 w-5 text-gray-600" />
              {totalItems > 0 && (
                <Badge
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs bg-blue-600 text-white"
                >
                  {totalItems}
                </Badge>
              )}
            </Button>

            {/* Profile/Login buttons */}
            <div className="hidden sm:flex items-center space-x-2 ml-2">
              <Button variant="ghost" size="sm" className="text-sm text-gray-700">
                Logg inn
              </Button>
              <Button size="sm" className="text-sm bg-blue-600 hover:bg-blue-700 text-white">
                Registrer
              </Button>
              <Link href="/">
                <Button variant="outline" className="ml-2">
                  Restaurant Portal
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header; 