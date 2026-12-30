import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ConditionGrade } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function calculateDiscount(price: number, originalPrice?: number | null): number | null {
  if (!originalPrice || originalPrice <= price) return null
  return Math.round(((originalPrice - price) / originalPrice) * 100)
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate)
  const diffMs = Date.now() - date.getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function formatDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`
}

export const CONDITION_META: Record<
  ConditionGrade,
  { label: string; shortDesc: string; badgeClass: string }
> = {
  LIKE_NEW: {
    label: 'Like New',
    shortDesc: 'Minimal or no visible signs of use',
    badgeClass: 'bg-[#E9E1D4] text-[#25352B] border-[#D8CEBE]',
  },
  GOOD: {
    label: 'Good',
    shortDesc: 'Minor signs of wear, well maintained',
    badgeClass: 'bg-[#F0EFEA] text-[#20231F] border-[#E8E6E0]',
  },
  USED: {
    label: 'Used',
    shortDesc: 'Noticeable signs of wear disclosed',
    badgeClass: 'bg-[#F6EBE4] text-[#8E5330] border-[#E9D1C2]',
  },
}

export const FALLBACK_PRODUCT_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750" fill="none">
      <rect width="600" height="750" fill="#E9E1D4"/>
      <rect x="210" y="290" width="180" height="170" rx="16" stroke="#25352B" stroke-width="4" fill="#F8F7F3"/>
      <path d="M250 390L290 345L330 385L350 365L375 390" stroke="#65765A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="270" cy="335" r="10" fill="#B97850"/>
      <text x="300" y="510" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#25352B">ReWear Pre-Loved</text>
    </svg>`
  )
