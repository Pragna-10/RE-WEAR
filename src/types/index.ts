export type UserRole = 'buyer' | 'seller' | 'both'

export type ProductCategory =
  | 'Clothing'
  | 'Shoes'
  | 'Bags'
  | 'Accessories'
  | 'Watches'
  | 'Vintage'

export type ConditionGrade = 'LIKE_NEW' | 'GOOD' | 'USED'

export type ProductStatus = 'active' | 'draft' | 'sold' | 'paused'

export type OfferStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'countered'
  | 'expired'

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'

export type PaymentStatus = 'pending' | 'demo_paid' | 'paid' | 'refunded'

export interface Address {
  id: string
  label: string
  fullName: string
  phone: string
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar_url: string
  role: UserRole
  city: string
  bio?: string
  is_verified: boolean // True only for verified accounts; demo accounts clearly labelled
  is_demo?: boolean
  rating: number
  completed_sales: number
  response_time?: string
  saved_addresses?: Address[]
  created_at: string
}

export interface ProductImage {
  id: string
  product_id: string
  image_url: string
  display_order: number
  is_defect_photo?: boolean
}

export interface ProductConditionReport {
  id: string
  product_id: string
  fabric_condition: string
  colour_condition: string
  stitching_condition: string
  sole_condition?: string
  defects?: string
  additional_notes?: string
}

export interface Product {
  id: string
  seller_id: string
  title: string
  brand: string
  category: ProductCategory
  subcategory?: string
  size: string
  colour: string
  description: string
  price: number
  original_price?: number | null
  condition: ConditionGrade
  status: ProductStatus
  views_count: number
  city: string
  created_at: string
  images: ProductImage[]
  condition_report: ProductConditionReport
}

export interface WishlistItem {
  id: string
  user_id: string
  product_id: string
  created_at: string
}

export interface Offer {
  id: string
  product_id: string
  buyer_id: string
  seller_id: string
  amount: number
  last_actor_id: string
  status: OfferStatus
  created_at: string
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  message: string
  offer_id?: string
  created_at: string
  read_at?: string | null
}

export interface Conversation {
  id: string
  buyer_id: string
  seller_id: string
  product_id: string
  created_at: string
}

export interface OrderTrackingEvent {
  id: string
  order_id: string
  status: OrderStatus
  description: string
  timestamp: string
}

export interface Order {
  id: string
  buyer_id: string
  seller_id: string
  product_id: string
  total_amount: number
  shipping_fee: number
  payment_status: PaymentStatus
  payment_method: string
  order_status: OrderStatus
  shipping_address: Address
  tracking_reference: string
  delivery_estimate: string
  created_at: string
  tracking: OrderTrackingEvent[]
}

export interface Review {
  id: string
  order_id: string
  buyer_id: string
  seller_id: string
  rating: number
  review: string
  created_at: string
}

export interface SafetyReport {
  id: string
  reporter_id: string
  target_type: 'product' | 'conversation' | 'order' | 'user'
  target_id: string
  reason: string
  details?: string
  created_at: string
}

export interface AppNotification {
  id: string
  title: string
  body: string
  link?: string
  read: boolean
  created_at: string
}
