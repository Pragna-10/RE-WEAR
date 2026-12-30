import { isSupabaseConfigured, supabase } from '@/services/supabaseClient'
import type { Product, ProductStatus, User, UserRole } from '@/types'

export async function signInWithSupabase(email: string, password: string) {
  if (!supabase || !isSupabaseConfigured) {
    return { user: null, error: 'Supabase is not configured.' }
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })
  if (error || !data.user) {
    return { user: null, error: error?.message || 'Invalid credentials.' }
  }
  const profile = await fetchSupabaseUserProfile(data.user.id, data.user.email || email)
  return { user: profile, error: null }
}

export async function signUpWithSupabase(params: {
  name: string
  email: string
  password: string
  city: string
  role: UserRole
}) {
  if (!supabase || !isSupabaseConfigured) {
    return { user: null, error: 'Supabase is not configured.' }
  }
  const { data, error } = await supabase.auth.signUp({
    email: params.email.trim().toLowerCase(),
    password: params.password,
    options: {
      data: {
        name: params.name.trim(),
        city: params.city.trim(),
        role: params.role,
      },
    },
  })
  if (error || !data.user) {
    return { user: null, error: error?.message || 'Sign up failed.' }
  }

  const profileRow = {
    id: data.user.id,
    name: params.name.trim(),
    email: params.email.trim().toLowerCase(),
    avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(params.name)}&background=25352B&color=fff`,
    role: params.role,
    city: params.city.trim(),
    is_verified: false,
  }

  await supabase.from('users').upsert(profileRow)

  const user: User = {
    ...profileRow,
    bio: 'New ReWear community member.',
    is_demo: false,
    rating: 5.0,
    completed_sales: 0,
    response_time: 'New member',
    saved_addresses: [],
    created_at: new Date().toISOString(),
  }
  return { user, error: null }
}

export async function signOutSupabase() {
  if (!supabase || !isSupabaseConfigured) return
  await supabase.auth.signOut()
}

export async function fetchSupabaseUserProfile(
  userId: string,
  fallbackEmail = ''
): Promise<User | null> {
  if (!supabase || !isSupabaseConfigured) return null
  const { data, error } = await supabase.from('users').select('*').eq('id', userId).maybeSingle()
  if (error || !data) {
    return {
      id: userId,
      name: fallbackEmail.split('@')[0] || 'ReWear Member',
      email: fallbackEmail,
      avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(fallbackEmail || 'RW')}&background=25352B&color=fff`,
      role: 'both',
      city: 'Mumbai',
      is_verified: false,
      is_demo: false,
      rating: 5.0,
      completed_sales: 0,
      created_at: new Date().toISOString(),
    }
  }
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    avatar_url:
      data.avatar_url ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=25352B&color=fff`,
    role: data.role,
    city: data.city || 'Mumbai',
    bio: data.bio || '',
    is_verified: Boolean(data.is_verified),
    is_demo: false,
    rating: 5.0,
    completed_sales: 0,
    created_at: data.created_at,
  }
}

export async function fetchSupabaseProducts(): Promise<Product[] | null> {
  if (!supabase || !isSupabaseConfigured) return null
  const { data, error } = await supabase
    .from('products')
    .select('*, product_images(*), product_condition_reports(*)')
    .order('created_at', { ascending: false })

  if (error || !data) return null

  return data.map((row: Record<string, unknown>) => {
    const imgs = (row.product_images as Array<Record<string, unknown>> | undefined) ?? []
    const crRaw = row.product_condition_reports
    const cr = Array.isArray(crRaw) ? crRaw[0] : (crRaw as Record<string, unknown> | null)
    return {
      id: String(row.id),
      seller_id: String(row.seller_id),
      title: String(row.title),
      brand: String(row.brand),
      category: row.category as Product['category'],
      subcategory: row.subcategory ? String(row.subcategory) : undefined,
      size: String(row.size),
      colour: String(row.colour),
      description: String(row.description),
      price: Number(row.price),
      original_price: row.original_price ? Number(row.original_price) : null,
      condition: row.condition as Product['condition'],
      status: row.status as Product['status'],
      views_count: Number(row.views_count || 0),
      city: String(row.city || 'Mumbai'),
      created_at: String(row.created_at),
      images: imgs.map((img) => ({
        id: String(img.id),
        product_id: String(row.id),
        image_url: String(img.image_url),
        display_order: Number(img.display_order || 0),
        is_defect_photo: Boolean(img.is_defect_photo),
      })),
      condition_report: {
        id: cr ? String(cr.id) : `cr_${row.id}`,
        product_id: String(row.id),
        fabric_condition: cr ? String(cr.fabric_condition) : 'Good',
        colour_condition: cr ? String(cr.colour_condition) : 'Even',
        stitching_condition: cr ? String(cr.stitching_condition) : 'Intact',
        sole_condition: cr?.sole_condition ? String(cr.sole_condition) : undefined,
        defects: cr?.defects ? String(cr.defects) : 'None disclosed',
      },
    }
  })
}

export async function createSupabaseProduct(
  product: Omit<Product, 'id' | 'created_at' | 'views_count'>
): Promise<Product | null> {
  if (!supabase || !isSupabaseConfigured) return null

  const { data: inserted, error } = await supabase
    .from('products')
    .insert({
      seller_id: product.seller_id,
      title: product.title,
      brand: product.brand,
      category: product.category,
      subcategory: product.subcategory ?? null,
      size: product.size,
      colour: product.colour,
      description: product.description,
      price: product.price,
      original_price: product.original_price ?? null,
      condition: product.condition,
      status: product.status,
      city: product.city,
    })
    .select()
    .single()

  if (error || !inserted) return null

  if (product.images.length > 0) {
    await supabase.from('product_images').insert(
      product.images.map((img, idx) => ({
        product_id: inserted.id,
        image_url: img.image_url,
        display_order: idx,
        is_defect_photo: Boolean(img.is_defect_photo),
      }))
    )
  }

  await supabase.from('product_condition_reports').insert({
    product_id: inserted.id,
    fabric_condition: product.condition_report.fabric_condition,
    colour_condition: product.condition_report.colour_condition,
    stitching_condition: product.condition_report.stitching_condition,
    sole_condition: product.condition_report.sole_condition ?? null,
    defects: product.condition_report.defects ?? null,
  })

  return {
    ...product,
    id: inserted.id,
    views_count: 0,
    created_at: inserted.created_at,
  }
}

export async function updateSupabaseProductStatus(productId: string, status: ProductStatus) {
  if (!supabase || !isSupabaseConfigured) return
  await supabase.from('products').update({ status }).eq('id', productId)
}
