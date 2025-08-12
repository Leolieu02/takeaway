// Unsplash API integration for open-source food images
// Free tier: 50 requests per hour

const UNSPLASH_ACCESS_KEY = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY || 'demo-key'
const UNSPLASH_BASE_URL = 'https://api.unsplash.com'

export interface UnsplashImage {
  id: string
  description: string | null
  alt_description: string | null
  urls: {
    raw: string
    full: string
    regular: string
    small: string
    thumb: string
  }
  user: {
    name: string
    username: string
  }
  links: {
    html: string
    download_location: string
  }
}

export interface UnsplashSearchResponse {
  total: number
  total_pages: number
  results: UnsplashImage[]
}

// Search for food images
export const searchFoodImages = async (query: string, page: number = 1, perPage: number = 12): Promise<UnsplashSearchResponse | null> => {
  try {
    // Add food-related keywords to improve results
    const foodQuery = `${query} food dish cuisine meal restaurant`
    
    const response = await fetch(
      `${UNSPLASH_BASE_URL}/search/photos?` + 
      new URLSearchParams({
        query: foodQuery,
        page: page.toString(),
        per_page: perPage.toString(),
        orientation: 'landscape',
        content_filter: 'high',
        order_by: 'relevant'
      }),
      {
        headers: {
          'Authorization': `Client-ID ${UNSPLASH_ACCESS_KEY}`,
        },
      }
    )

    if (!response.ok) {
      console.error('Unsplash API error:', response.status)
      return null
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error fetching images from Unsplash:', error)
    return null
  }
}

// Get optimized image URL for specific use case
export const getOptimizedImageUrl = (image: UnsplashImage, width: number = 400, height: number = 300): string => {
  // Use Unsplash's dynamic image transformation
  return `${image.urls.raw}&w=${width}&h=${height}&fit=crop&crop=center&auto=format&q=80`
}

// Download attribution (required by Unsplash API terms)
export const triggerDownload = async (image: UnsplashImage): Promise<void> => {
  try {
    await fetch(
      `${image.links.download_location}?client_id=${UNSPLASH_ACCESS_KEY}`,
      { method: 'GET' }
    )
  } catch (error) {
    console.error('Error triggering download attribution:', error)
  }
}

// Get curated food collections for better results
export const getFoodCollections = async (): Promise<UnsplashImage[]> => {
  try {
    // Search popular food-related collections
    const response = await fetch(
      `${UNSPLASH_BASE_URL}/search/photos?` + 
      new URLSearchParams({
        query: 'restaurant food gourmet cuisine',
        page: '1',
        per_page: '20',
        orientation: 'landscape',
        content_filter: 'high',
        order_by: 'popular'
      }),
      {
        headers: {
          'Authorization': `Client-ID ${UNSPLASH_ACCESS_KEY}`,
        },
      }
    )

    if (!response.ok) {
      return []
    }

    const data = await response.json()
    return data.results || []
  } catch (error) {
    console.error('Error fetching food collections:', error)
    return []
  }
}

// Fallback images for common dish types
export const getFallbackImage = (dishType: string): string => {
  const fallbacks: Record<string, string> = {
    pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop',
    burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
    pasta: 'https://images.unsplash.com/photo-1551892589-865f69869476?w=400&h=300&fit=crop',
    salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
    soup: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&h=300&fit=crop',
    sandwich: 'https://images.unsplash.com/photo-1539252554453-80ab65ce3586?w=400&h=300&fit=crop',
    chicken: 'https://images.unsplash.com/photo-1508615039623-a25605d2b022?w=400&h=300&fit=crop',
    fish: 'https://images.unsplash.com/photo-1544943748-ced4eb5715ef?w=400&h=300&fit=crop',
    dessert: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop',
    thai: 'https://images.unsplash.com/photo-1559847844-d939d3d40b0b?w=400&h=300&fit=crop',
    default: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop'
  }

  const type = dishType.toLowerCase()
  return fallbacks[type] || fallbacks.default
} 