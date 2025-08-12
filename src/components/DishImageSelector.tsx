'use client'

import React, { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Upload, Search } from 'lucide-react'
import ImageUpload from '@/components/ImageUpload'
import ImageSearch from '@/components/ImageSearch'

interface DishImageSelectorProps {
  onImageSelect: (imageUrl: string, imagePath?: string) => void
  currentImage?: string
  restaurantId: string
  dishName?: string
  className?: string
}

export default function DishImageSelector({ 
  onImageSelect, 
  currentImage, 
  restaurantId, 
  dishName = '',
  className = '' 
}: DishImageSelectorProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'search'>('search')

  const handleImageUpload = (imageUrl: string, imagePath?: string) => {
    onImageSelect(imageUrl, imagePath)
  }

  const handleImageSearch = (imageUrl: string) => {
    onImageSelect(imageUrl, undefined)
  }

  // Generate search query from dish name
  const getSearchQuery = () => {
    if (!dishName) return ''
    
    // Extract keywords from dish name for better search results
    const keywords = dishName
      .toLowerCase()
      .replace(/[^\w\s]/g, '') // Remove special characters
      .split(/\s+/)
      .filter(word => word.length > 2) // Filter out short words
      .slice(0, 3) // Take first 3 words
      .join(' ')
    
    return keywords
  }

  return (
    <div className={className}>
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'upload' | 'search')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="search" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Søk bilder
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Last opp
          </TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="mt-4">
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700">
              Søk i bibliotek med gratis bilder
            </h3>
            <p className="text-xs text-gray-500">
              Finn profesjonelle bilder fra Unsplash - perfekt for å gjøre menyen din mer attraktiv
            </p>
            <ImageSearch
              onImageSelect={handleImageSearch}
              initialQuery={getSearchQuery()}
            />
          </div>
        </TabsContent>

        <TabsContent value="upload" className="mt-4">
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700">
              Last opp eget bilde
            </h3>
            <p className="text-xs text-gray-500">
              Last opp bilder av dine egne retter - bilder lagres sikkert i skyen
            </p>
            <ImageUpload
              onImageUpload={handleImageUpload}
              currentImage={currentImage}
              restaurantId={restaurantId}
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Show current image preview if set */}
      {currentImage && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium text-green-800">
              Bilde valgt
            </span>
          </div>
          <p className="text-xs text-green-600 mt-1">
            Bildet vil brukes for denne retten
          </p>
        </div>
      )}
    </div>
  )
} 