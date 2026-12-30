import React, { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Flag,
  HelpCircle,
  MessageSquare,
  Star,
  Truck,
} from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { formatDateTime, formatINR } from '@/lib/utils'
import type { OrderStatus } from '@/types'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { SafetyModal } from '@/components/product/SafetyModal'

const ORDER_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'confirmed', label: 'Order confirmed' },
  { status: 'preparing', label: 'Seller preparing shipment' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'out_for_delivery', label: 'Out for delivery' },
  { status: 'delivered', label: 'Delivered' },
]

export function OrderTrackingPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const {
    currentUser,
    orders,
    reviews,
    getProductById,
    getUserById,
    getOrCreateConversation,
    advanceOrderStatus,
    addReview,
  } = useStore()

  const order = orders.find((o) => o.id === orderId)
  const product = order ? getProductById(order.product_id) : undefined
  const seller = order ? getUserById(order.seller_id) : undefined
  const existingReview = order ? reviews.find((r) => r.order_id === order.id) : undefined

  const [reportOpen, setReportOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold">Order not found</h1>
        <Link to="/orders" className="mt-5 inline-block">
          <Button>Back to My Orders</Button>
        </Link>
      </div>
    )
  }

  const currentIdx = ORDER_STEPS.findIndex((s) => s.status === order.order_status)
  const isSeller = currentUser?.id === order.seller_id
  const nextStep = currentIdx < ORDER_STEPS.length - 1 ? ORDER_STEPS[currentIdx + 1] : null

  const handleContactSeller = () => {
    if (!product || !seller) return
    const conv = getOrCreateConversation(product.id, seller.id)
    if (conv) navigate(`/chat?conv=${conv.id}`)
  }

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!reviewText.trim()) return
    addReview(order.id, order.seller_id, rating, reviewText)
    setReviewText('')
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to="/orders"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#77776F] hover:text-[#20231F]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to My Orders
      </Link>

      <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8E6E0] pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-heading text-2xl font-bold text-[#20231F]">
                Order #{order.id}
              </h1>
              <Badge variant="beige">{order.payment_method}</Badge>
            </div>
            <p className="mt-1 text-xs text-[#77776F]">
              Tracking Reference: <strong className="text-[#20231F]">{order.tracking_reference}</strong> ·{' '}
              {order.delivery_estimate}
            </p>
          </div>
          <div className="text-right">
            <p className="font-heading text-xl font-bold text-[#25352B]">
              {formatINR(order.total_amount)}
            </p>
            <p className="text-xs text-[#65765A] font-medium capitalize">
              Payment: {order.payment_status.replace(/_/g, ' ')}
            </p>
          </div>
        </div>

        {/* 5-step Progress Bar */}
        <div>
          <h2 className="mb-4 font-heading text-sm font-bold text-[#20231F]">
            Delivery Status
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {ORDER_STEPS.map((step, idx) => {
              const completed = idx <= currentIdx
              return (
                <div
                  key={step.status}
                  className={`rounded-[12px] border p-3 ${
                    completed
                      ? 'border-[#25352B] bg-[#25352B] text-white'
                      : 'border-[#E8E6E0] bg-[#F8F7F3] text-[#77776F]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Step {idx + 1}</span>
                  </div>
                  <p className="mt-1 text-xs leading-snug">{step.label}</p>
                </div>
              )
            })}
          </div>

          {/* Demo Seller / Order Simulation Control */}
          {nextStep && (isSeller || currentUser) && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-[#F8F7F3] p-3.5 text-xs">
              <span className="text-[#77776F]">
                Demo Tracking Control: Advance order to <strong>{nextStep.label}</strong>
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  advanceOrderStatus(
                    order.id,
                    nextStep.status,
                    `Updated to "${nextStep.label}" in demo tracking.`
                  )
                }
              >
                <Truck className="h-3.5 w-3.5" />
                Mark {nextStep.label}
              </Button>
            </div>
          )}
        </div>

        {/* Delivery Timeline */}
        <div className="border-t border-[#E8E6E0] pt-5">
          <h2 className="mb-3 font-heading text-sm font-bold text-[#20231F]">
            Delivery Timeline
          </h2>
          <div className="space-y-3">
            {[...order.tracking].reverse().map((ev) => (
              <div key={ev.id} className="flex items-start gap-3 text-xs">
                <span className="mt-1 h-2 w-2 rounded-full bg-[#25352B] shrink-0" />
                <div>
                  <p className="font-semibold text-[#20231F]">{ev.description}</p>
                  <p className="text-[#77776F]">{formatDateTime(ev.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Product & Shipping Address */}
        <div className="grid sm:grid-cols-2 gap-5 border-t border-[#E8E6E0] pt-5">
          {product && (
            <div className="flex items-center gap-3.5">
              <img
                src={product.images[0]?.image_url}
                alt={product.title}
                className="h-20 w-16 rounded-[10px] object-cover border border-[#E8E6E0]"
              />
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#65765A]">
                  {product.brand}
                </p>
                <Link
                  to={`/product/${product.id}`}
                  className="font-heading text-sm font-bold text-[#20231F] hover:underline"
                >
                  {product.title}
                </Link>
                <p className="text-xs text-[#77776F]">Size {product.size}</p>
              </div>
            </div>
          )}

          <div className="text-xs text-[#77776F]">
            <p className="font-semibold text-[#20231F]">Shipping Address</p>
            <p className="mt-1">{order.shipping_address.fullName}</p>
            <p>
              {order.shipping_address.line1}
              {order.shipping_address.line2 ? `, ${order.shipping_address.line2}` : ''}
            </p>
            <p>
              {order.shipping_address.city}, {order.shipping_address.state} –{' '}
              {order.shipping_address.pincode}
            </p>
            <p>{order.shipping_address.phone}</p>
          </div>
        </div>

        {/* Review section when delivered */}
        {order.order_status === 'delivered' && currentUser?.id === order.buyer_id && (
          <div className="border-t border-[#E8E6E0] pt-5">
            {existingReview ? (
              <div className="rounded-[12px] bg-[#F8F7F3] p-4 text-xs">
                <p className="font-semibold text-[#20231F]">Your Review</p>
                <div className="mt-1 flex items-center gap-1 text-[#B97850]">
                  {Array.from({ length: existingReview.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-1.5 text-[#77776F]">{existingReview.review}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-3">
                <h3 className="font-heading text-sm font-bold text-[#20231F]">
                  Rate your experience with {seller?.name}
                </h3>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="cursor-pointer"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          n <= rating ? 'fill-[#B97850] text-[#B97850]' : 'text-[#D6D3CB]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Was the item's condition accurate? How was packaging & delivery?"
                  className="w-full rounded-[10px] border border-[#E8E6E0] p-3 text-sm"
                />
                <Button type="submit" size="sm">
                  Submit Review
                </Button>
              </form>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 border-t border-[#E8E6E0] pt-5">
          <Button variant="outline" size="sm" onClick={handleContactSeller}>
            <MessageSquare className="h-4 w-4" /> Contact Seller
          </Button>
          <Button variant="outline" size="sm" onClick={() => setReportOpen(true)}>
            <Flag className="h-4 w-4" /> Report an Issue
          </Button>
          <Link to="/support">
            <Button variant="ghost" size="sm">
              <HelpCircle className="h-4 w-4" /> Help &amp; Support
            </Button>
          </Link>
        </div>
      </div>

      <SafetyModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="order"
        targetId={order.id}
        targetLabel={`Order #${order.id}`}
      />
    </div>
  )
}
