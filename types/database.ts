export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type ItemStatus = 'in_stock' | 'reserved' | 'sold'

export interface Category {
  id: string
  name: string
  description: string | null
  color: string
  icon: string
  created_at: string
  updated_at: string
}

export interface Item {
  id: string
  name: string
  category_id: string | null
  description: string | null
  purchase_location: string | null
  estimated_price: number
  quantity: number
  status: ItemStatus
  notes: string | null
  published: boolean
  days_in_stock: number
  created_at: string
  updated_at: string
  // Relations
  category?: Category | null
  images?: ItemImage[]
}

export interface ItemImage {
  id: string
  item_id: string
  url: string
  storage_path: string
  is_primary: boolean
  created_at: string
}

export interface CustomerProfile {
  id: string
  name: string
  email: string
  phone: string | null
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  customer_id: string | null
  customer_name: string
  customer_email: string
  customer_phone: string | null
  status: 'pending' | 'confirmed' | 'cancelled'
  notes: string | null
  total_amount: number
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  item_id: string
  item_name: string
  item_price: number
  quantity: number
  created_at: string
  item?: Item
}
