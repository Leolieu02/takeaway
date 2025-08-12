import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// Generate a URL-friendly slug from restaurant name
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[æøå]/g, (match) => {
      switch (match) {
        case 'æ': return 'ae';
        case 'ø': return 'o';
        case 'å': return 'a';
        default: return match;
      }
    })
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .trim()
    .substring(0, 50); // Limit length
}

// Ensure slug is unique by adding a number suffix if needed
async function ensureUniqueSlug(baseSlug: string, restaurantId?: string): Promise<string> {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const { data, error } = await supabase
      .from('restaurants')
      .select('id')
      .eq('slug', slug)
      .neq('id', restaurantId || ''); // Exclude current restaurant when updating

    if (error) {
      console.error('Error checking slug uniqueness:', error);
      break;
    }

    if (!data || data.length === 0) {
      break; // Slug is unique
    }

    // Add counter to make it unique
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

export async function POST() {
  try {
    // Get all restaurants that need updates (no slug OR not live yet)
    const { data: restaurants, error: fetchError } = await supabase
      .from('restaurants')
      .select('id, name, slug, is_live')
      .or('slug.is.null,slug.eq.,is_live.eq.false')

    if (fetchError) {
      return NextResponse.json({ error: 'Failed to fetch restaurants' }, { status: 500 })
    }

    if (!restaurants || restaurants.length === 0) {
      return NextResponse.json({ message: 'No restaurants need updates (all have slugs and are live)' })
    }

    const results = []

    for (const restaurant of restaurants) {
      try {
        const updates: { slug?: string; is_live?: boolean } = {};
        
        // Generate slug if missing
        if (!restaurant.slug) {
          const baseSlug = generateSlug(restaurant.name)
          const uniqueSlug = await ensureUniqueSlug(baseSlug, restaurant.id)
          updates.slug = uniqueSlug;
        }
        
        // Set to live if not already live
        if (!restaurant.is_live) {
          updates.is_live = true;
        }

        const { error: updateError } = await supabase
          .from('restaurants')
          .update(updates)
          .eq('id', restaurant.id)

        if (updateError) {
          console.error(`Failed to update restaurant ${restaurant.id}:`, updateError)
          results.push({
            id: restaurant.id,
            name: restaurant.name,
            slug: restaurant.slug,
            error: updateError.message
          })
        } else {
          results.push({
            id: restaurant.id,
            name: restaurant.name,
            slug: updates.slug || restaurant.slug,
            is_live: updates.is_live !== undefined ? updates.is_live : restaurant.is_live,
            success: true,
            updates: Object.keys(updates)
          })
        }
      } catch (err) {
        console.error(`Error processing restaurant ${restaurant.id}:`, err)
        results.push({
          id: restaurant.id,
          name: restaurant.name,
          slug: null,
          error: 'Processing error'
        })
      }
    }

    return NextResponse.json({ 
      message: `Processed ${results.length} restaurants`,
      results 
    })

  } catch (error) {
    console.error('Error in slug generation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET() {
  try {
    // Just return info about restaurants and their slug status
    const { data: restaurants, error } = await supabase
      .from('restaurants')
      .select('id, name, slug, is_live, is_active')
      .order('created_at', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch restaurants' }, { status: 500 })
    }

    return NextResponse.json({ 
      restaurants: restaurants || [],
      needingSlugs: (restaurants || []).filter(r => !r.slug).length
    })

  } catch (error) {
    console.error('Error fetching restaurants:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
} 