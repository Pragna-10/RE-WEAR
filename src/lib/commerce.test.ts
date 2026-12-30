import { describe, expect, it } from 'vitest'
import {
  advanceOrderTracking,
  applyOfferAction,
  calculateOrderTotals,
  isValidIndianPhone,
  isValidIndianPincode,
  validateCheckout,
} from './commerce'
import type { Offer, Order } from '@/types'

const baseOffer: Offer = {
  id: 'offer_test_1',
  product_id: 'prod_1',
  buyer_id: 'buyer_aarav',
  seller_id: 'seller_ananya',
  amount: 2000,
  last_actor_id: 'buyer_aarav',
  status: 'pending',
  created_at: '2026-12-30T08:00:00Z',
}

const baseOrder: Order = {
  id: 'RW-10001',
  buyer_id: 'buyer_aarav',
  seller_id: 'seller_ananya',
  product_id: 'prod_1',
  total_amount: 4299,
  shipping_fee: 99,
  payment_status: 'demo_paid',
  payment_method: 'UPI (Demo Simulation)',
  order_status: 'confirmed',
  shipping_address: {
    id: 'addr_1',
    label: 'Home',
    fullName: 'Aarav Sharma',
    phone: '+91 98450 11223',
    line1: '402 Palm Grove',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
  },
  tracking_reference: 'DLV-123456IN',
  delivery_estimate: 'Estimated 3-5 days',
  created_at: '2026-12-30T08:00:00Z',
  tracking: [
    {
      id: 'trk_1',
      order_id: 'RW-10001',
      status: 'confirmed',
      description: 'Order confirmed.',
      timestamp: '2026-12-30T08:00:00Z',
    },
  ],
}

describe('Indian phone & pincode validation', () => {
  it('accepts valid 10-digit Indian mobile numbers with or without +91', () => {
    expect(isValidIndianPhone('9845011223')).toBe(true)
    expect(isValidIndianPhone('+91 9845011223')).toBe(true)
    expect(isValidIndianPhone('+91-9845011223')).toBe(true)
  })

  it('rejects invalid phone numbers', () => {
    expect(isValidIndianPhone('1234567890')).toBe(false) // cannot start with 1
    expect(isValidIndianPhone('98450')).toBe(false)
    expect(isValidIndianPhone('+91 ')).toBe(false)
  })

  it('validates 6-digit Indian pincodes', () => {
    expect(isValidIndianPincode('560038')).toBe(true)
    expect(isValidIndianPincode('56003')).toBe(false)
    expect(isValidIndianPincode('56003a')).toBe(false)
  })
})

describe('Checkout validation & order totals', () => {
  it('blocks self-purchase when buyer and seller are the same', () => {
    const res = validateCheckout({
      buyerId: 'seller_ananya',
      sellerId: 'seller_ananya',
      productStatus: 'active',
      fullName: 'Ananya Verma',
      phone: '9820077889',
      line1: '701 Crest View',
      city: 'Mumbai',
      pincode: '400050',
    })
    expect(res.ok).toBe(false)
    expect(res.error).toContain('own listing')
  })

  it('rejects checkout when phone number is invalid', () => {
    const res = validateCheckout({
      buyerId: 'buyer_aarav',
      sellerId: 'seller_ananya',
      productStatus: 'active',
      fullName: 'Aarav Sharma',
      phone: '12345',
      line1: '402 Palm Grove',
      city: 'Bengaluru',
      pincode: '560038',
    })
    expect(res.ok).toBe(false)
    expect(res.error).toContain('mobile number')
  })

  it('calculates ₹99 shipping below ₹4,999 and free shipping at or above ₹4,999', () => {
    expect(calculateOrderTotals(2499)).toEqual({
      itemPrice: 2499,
      shippingFee: 99,
      totalAmount: 2598,
    })
    expect(calculateOrderTotals(4999)).toEqual({
      itemPrice: 4999,
      shippingFee: 0,
      totalAmount: 4999,
    })
  })
})

describe('Offer negotiation lifecycle', () => {
  it('allows seller to counter, and buyer to accept the counteroffer', () => {
    const countered = applyOfferAction(baseOffer, 'seller_ananya', 'counter', 2200)
    expect(countered.ok).toBe(true)
    expect(countered.offer?.status).toBe('countered')
    expect(countered.offer?.amount).toBe(2200)

    const accepted = applyOfferAction(countered.offer!, 'buyer_aarav', 'accept')
    expect(accepted.ok).toBe(true)
    expect(accepted.offer?.status).toBe('accepted')
  })

  it('prevents the same actor from responding to their own offer', () => {
    const res = applyOfferAction(baseOffer, 'buyer_aarav', 'accept')
    expect(res.ok).toBe(false)
  })

  it('prevents acting on an already rejected offer', () => {
    const rejected = applyOfferAction(baseOffer, 'seller_ananya', 'reject')
    expect(rejected.ok).toBe(true)
    const after = applyOfferAction(rejected.offer!, 'buyer_aarav', 'accept')
    expect(after.ok).toBe(false)
  })
})

describe('Order tracking progression', () => {
  it('advances order status forward and appends tracking event', () => {
    const next = advanceOrderTracking(baseOrder, 'preparing', 'Seller packed item.')
    expect(next.ok).toBe(true)
    expect(next.order?.order_status).toBe('preparing')
    expect(next.order?.tracking).toHaveLength(2)

    const delivered = advanceOrderTracking(next.order!, 'delivered', 'Delivered to buyer.')
    expect(delivered.ok).toBe(true)
    expect(delivered.order?.delivery_estimate).toBe('Delivered')
  })

  it('rejects moving backwards in order status', () => {
    const res = advanceOrderTracking(baseOrder, 'confirmed', 'Duplicate')
    expect(res.ok).toBe(false)
  })
})
