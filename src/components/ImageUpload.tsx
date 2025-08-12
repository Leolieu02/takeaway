'use client'

import React, { useState, useRef, useCallback } from 'react'
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { uploadDishImage, compressImage } from '@/lib/supabase'
import Image from 'next/image'

interface ImageUploadProps {
  onImageUpload: (imageUrl: string, imagePath?: string) => void
  currentImage?: string
  restaurantId: string
  className?: string
}

export default function ImageUpload({ onImageUpload, currentImage, restaurantId, className = '' }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = useCallback(async (file: File) => {
    if (!restaurantId) {
      console.error('Restaurant ID required for image upload')
      return
    }

    setIsUploading(true)
    setUploadProgress(0)

    try {
      // Compress image before upload
      const compressedFile = await compressImage(file)
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90))
      }, 100)

      // Upload to Supabase Storage
      const result = await uploadDishImage(compressedFile, restaurantId)
      
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (result) {
        onImageUpload(result.url, result.path)
      } else {
        console.error('Failed to upload image - check console for Supabase error details')
        alert('Failed to upload image. Please check the console for details and ensure Supabase storage is set up correctly.')
      }
    } catch (error) {
      console.error('Upload error:', error)
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }, [restaurantId, onImageUpload])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = Array.from(e.dataTransfer.files)
    const imageFile = files.find(file => file.type.startsWith('image/'))
    
    if (imageFile) {
      await handleFileUpload(imageFile)
    }
  }, [handleFileUpload])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      handleFileUpload(file)
    }
  }, [handleFileUpload])

  const handleRemoveImage = () => {
    onImageUpload('', '')
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {currentImage ? (
        // Show current image with remove option
        <div className="relative">
          <div className="relative w-full h-48 rounded-lg overflow-hidden border-2 border-gray-200">
            <Image
              src={currentImage}
              alt="Dish image"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center opacity-0 hover:opacity-100">
              <Button
                onClick={handleRemoveImage}
                size="sm"
                variant="destructive"
                className="absolute top-2 right-2"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-gray-600 text-center mt-2">
            Klikk for å endre bilde
          </p>
        </div>
      ) : (
        // Show upload area
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={openFileDialog}
          className={`
            relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200
            ${isDragging 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            }
            ${isUploading ? 'pointer-events-none' : ''}
          `}
        >
          {isUploading ? (
            <div className="space-y-4">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-500" />
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">
                  Laster opp bilde...
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500">{uploadProgress}%</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 text-gray-400">
                <Upload className="w-full h-full" />
              </div>
              <div className="space-y-2">
                <p className="text-lg font-medium text-gray-700">
                  Dra og slipp bilde her
                </p>
                <p className="text-sm text-gray-500">
                  eller klikk for å velge fil
                </p>
                <p className="text-xs text-gray-400">
                  Støtter JPEG, PNG, WebP (maks 5MB)
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Upload button as alternative */}
      {!currentImage && !isUploading && (
        <Button 
          onClick={openFileDialog}
          variant="outline" 
          className="w-full"
        >
          <ImageIcon className="h-4 w-4 mr-2" />
          Velg bilde fra datamaskinen
        </Button>
      )}
    </div>
  )
} 