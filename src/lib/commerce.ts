import { generateId } from '@/lib/utils'
import type { Offer, Order, OrderStatus, ProductStatus } from '@/types'

const INDIAN_PHONE_REGEX = /^(\+91[\s-]?)?[6-9]\d{9}$/
const INDIAN_PINCODE_REGEX = /^\d{6}$/

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'confirmed',
  'preparing',
  'shipped',
  'out_for_delivery',
  'delivered',
]

export function isValidIndianPhone(phone: string): boolean {
  const normalized = phone.trim().replace(/\s+/g, ' ')
  return INDIAN_PHONE_REGEX.test(normalized)
}

export function isValidIndianPincode(pincode: string): boolean {
  return INDIAN_PINCODE_REGEX.test(pincode.trim())
}

export function calculateOrderTotals(itemPrice: number): {
  itemPrice: number
  shippingFee: number
  totalAmount: number
} {
  const safePrice = Math.max(0, Math.round(itemPrice))
  const shippingFee = safePrice >= 4999 ? 0 : 99
  return {
    itemPrice: safePrice,
    shippingFee,
    totalAmount: safePrice + shippingFee,
  }
}

export function validateCheckout(params: {
  buyerId: string
  sellerId: string
  productStatus: ProductStatus
  fullName: string
  phone: string
  line1: string
  city: string
  pincode: string
}): { ok: boolean; error?: string } {
  if (params.buyerId === params.sellerId) {
    return { ok: false, error: 'You cannot purchase your own listing.' }
  }
  if (params.productStatus !== 'active') {
    return { ok: false, error: 'This listing is no longer available for purchase.' }
  }
  if (
    !params.fullName.trim() ||
    !params.line1.trim() ||
    !params.city.trim() ||
    !params.phone.trim() ||
    !params.pincode.trim()
  ) {
    return { ok: false, error: 'Please complete all required delivery address fields.' }
  }
  if (!isValidIndianPhone(params.phone)) {
    return {
      ok: false,
      error: 'Please enter a valid 10-digit Indian mobile number (e.g. +91 98450 11223 or 9845011223).',
    }
  }
  if (!isValidIndianPincode(params.pincode)) {
    return { ok: false, error: 'Please enter a valid 6-digit Indian pincode.' }
  }
  return { ok: true }
}

export function applyOfferAction(
  offer: Offer,
  actorId: string,
  action: 'accept' | 'reject' | 'counter',
  counterAmount?: number
): { ok: boolean; offer?: Offer; messageText?: string; error?: string } {
  if (offer.status !== 'pending' && offer.status !== 'countered') {
    return { ok: false, error: `Cannot ${action} an offer that is already ${offer.status}.` }
  }
  if (offer.last_actor_id === actorId) {
    return { ok: false, error: 'Waiting for the other party to respond.' }
  }
  if (action === 'accept') {
    return {
      ok: true,
      offer: { ...offer, status: 'accepted', last_actor_id: actorId },
      messageText: `Accepted the offer of ₹${offer.amount.toLocaleString('en-IN')}. Ready for checkout.`,
    }
  }
  if (action === 'reject') {
    return {
      ok: true,
      offer: { ...offer, status: 'rejected', last_actor_id: actorId },
      messageText: `Declined the offer of ₹${offer.amount.toLocaleString('en-IN')}.`,
    }
  }
  if (!counterAmount || counterAmount < 100) {
    return { ok: false, error: 'Counteroffer amount must be at least ₹100.' }
  }
  return {
    ok: true,
    offer: {
      ...offer,
      amount: counterAmount,
      status: 'countered',
      last_actor_id: actorId,
    },
    messageText: `Countered with ₹${counterAmount.toLocaleString('en-IN')}.`,
  }
}

export function advanceOrderTracking(
  order: Order,
  nextStatus: OrderStatus,
  description: string,
  timestamp = new Date().toISOString()
): { ok: boolean; order?: Order; error?: string } {
  const currentIdx = ORDER_STATUS_SEQUENCE.indexOf(order.order_status)
  const nextIdx = ORDER_STATUS_SEQUENCE.indexOf(nextStatus)
  if (nextIdx <= currentIdx) {
    return {
      ok: false,
      error: `Cannot move order from ${order.order_status} to ${nextStatus}.`,
    }
  }
  return {
    ok: true,
    order: {
      ...order,
      order_status: nextStatus,
      delivery_estimate: nextStatus === 'delivered' ? 'Delivered' : order.delivery_estimate,
      tracking: [
        ...order.tracking,
        {
          id: generateId('trk'),
          order_id: order.id,
          status: nextStatus,
          description,
          timestamp,
        },
      ],
    },
  }
}
