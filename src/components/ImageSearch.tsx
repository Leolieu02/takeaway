'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Search, Download, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  searchFoodImages, 
  getFoodCollections, 
  getOptimizedImageUrl, 
  triggerDownload,
  UnsplashImage 
} from '@/lib/unsplash'
import Image from 'next/image'

interface ImageSearchProps {
  onImageSelect: (imageUrl: string) => void
  initialQuery?: string
  className?: string
}

export default function ImageSearch({ onImageSelect, initialQuery = '', className = '' }: ImageSearchProps) {
  const [query, setQuery] = useState(initialQuery)
  const [images, setImages] = useState<UnsplashImage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedImage, setSelectedImage] = useState<UnsplashImage | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  // Popular food search terms
  const popularSearches = [
    'pizza', 'burger', 'pasta', 'salad', 'soup', 'sushi', 
    'thai food', 'italian food', 'mexican food', 'dessert',
    'chicken', 'beef', 'seafood', 'vegetarian', 'vegan'
  ]

  // Load initial popular images
  useEffect(() => {
    loadFoodCollections()
  }, [])

  // Search when query changes
  useEffect(() => {
    if (query.trim()) {
      searchImages(query, 1)
    }
  }, [query])

  const loadFoodCollections = async () => {
    setIsLoading(true)
    try {
      const popularImages = await getFoodCollections()
      setImages(popularImages)
    } catch (error) {
      console.error('Error loading food collections:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const searchImages = async (searchQuery: string, pageNum: number = 1) => {
    if (!searchQuery.trim()) return

    setIsLoading(true)
    try {
      const result = await searchFoodImages(searchQuery, pageNum, 12)
      if (result) {
        if (pageNum === 1) {
          setImages(result.results)
        } else {
          setImages(prev => [...prev, ...result.results])
        }
        setHasMore(result.total_pages > pageNum)
        setPage(pageNum)
      }
    } catch (error) {
      console.error('Error searching images:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleImageSelect = async (image: UnsplashImage) => {
    setSelectedImage(image)
    const optimizedUrl = getOptimizedImageUrl(image, 400, 300)
    onImageSelect(optimizedUrl)
    
    // Trigger download attribution (required by Unsplash)
    await triggerDownload(image)
  }

  const handleLoadMore = () => {
    if (hasMore && !isLoading && query.trim()) {
      searchImages(query, page + 1)
    }
  }

  const handlePopularSearch = (term: string) => {
    setQuery(term)
    setSelectedImage(null)
  }

  const clearSelection = () => {
    setSelectedImage(null)
    onImageSelect('')
  }

  const optimizedImages = useMemo(() => {
    return images.map(image => ({
      ...image,
      optimizedUrl: getOptimizedImageUrl(image, 300, 200)
    }))
  }, [images])

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Søk etter bilder av mat (f.eks. 'pizza', 'thai mat', 'burger')"
            className="pl-10 pr-4"
          />
        </div>
      </div>

      {/* Popular Searches */}
      {!query.trim() && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Populære søk:</p>
          <div className="flex flex-wrap gap-2">
            {popularSearches.map((term) => (
              <Badge
                key={term}
                variant="outline"
                className="cursor-pointer hover:bg-blue-50 hover:border-blue-300"
                onClick={() => handlePopularSearch(term)}
              >
                {term}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Selected Image */}
      {selectedImage && (
        <div className="border-2 border-blue-500 rounded-lg p-4 bg-blue-50">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-blue-800">Valgt bilde:</p>
            <Button
              size="sm"
              variant="ghost"
              onClick={clearSelection}
              className="text-blue-600 hover:text-blue-800"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center space-x-3">
            <Image
              src={getOptimizedImageUrl(selectedImage, 80, 60)}
              alt={selectedImage.alt_description || 'Selected image'}
              width={80}
              height={60}
              className="rounded object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 truncate">
                {selectedImage.description || selectedImage.alt_description || 'Untitled'}
              </p>
              <p className="text-xs text-gray-500">
                Av {selectedImage.user.name} på Unsplash
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Images Grid */}
      <div className="space-y-4">
        {isLoading && images.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-blue-500" />
              <p className="text-sm text-gray-600">Søker etter bilder...</p>
            </div>
          </div>
        ) : images.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {optimizedImages.map((image) => (
                <div
                  key={image.id}
                  onClick={() => handleImageSelect(image)}
                  className={`
                    relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all duration-200
                    ${selectedImage?.id === image.id 
                      ? 'border-blue-500 ring-2 ring-blue-200' 
                      : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  <div className="aspect-video relative">
                    <Image
                      src={image.optimizedUrl}
                      alt={image.alt_description || 'Food image'}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Download className="h-6 w-6 text-white" />
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                    <p className="text-white text-xs truncate">
                      {image.description || image.alt_description || 'Untitled'}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && query.trim() && (
              <div className="text-center">
                <Button
                  onClick={handleLoadMore}
                  disabled={isLoading}
                  variant="outline"
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Laster flere bilder...
                    </>
                  ) : (
                    'Last flere bilder'
                  )}
                </Button>
              </div>
            )}
          </>
        ) : (
          !isLoading && query.trim() && (
            <div className="text-center py-12">
                             <p className="text-gray-600">Ingen bilder funnet for &ldquo;{query}&rdquo;</p>
              <p className="text-sm text-gray-500 mt-1">
                Prøv et annet søkeord eller velg fra populære søk
              </p>
            </div>
          )
        )}
      </div>

      {/* Attribution */}
      <div className="text-xs text-gray-500 text-center">
        Bilder levert av{' '}
        <a
          href="https://unsplash.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gray-700"
        >
          Unsplash
        </a>
      </div>
    </div>
  )
} 