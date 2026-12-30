import React, { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Info, Lock, ShieldCheck, Truck } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { calculateOrderTotals, validateCheckout } from '@/lib/commerce'
import { formatINR } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { ConditionBadge } from '@/components/product/ConditionBadge'

export function CheckoutPage() {
  const { productId } = useParams<{ productId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { currentUser, getProductById, offers, placeOrder, addSavedAddress } = useStore()

  const product = productId ? getProductById(productId) : undefined
  const offerId = searchParams.get('offerId')
  const acceptedOffer = offerId
    ? offers.find((o) => o.id === offerId && o.status === 'accepted')
    : undefined

  const saved = currentUser?.saved_addresses?.[0]
  const [fullName, setFullName] = useState(saved?.fullName || currentUser?.name || '')
  const [phone, setPhone] = useState(saved?.phone || '+91 ')
  const [line1, setLine1] = useState(saved?.line1 || '')
  const [line2, setLine2] = useState(saved?.line2 || '')
  const [city, setCity] = useState(saved?.city || currentUser?.city || 'Mumbai')
  const [stateName, setStateName] = useState(saved?.state || 'Maharashtra')
  const [pincode, setPincode] = useState(saved?.pincode || '')
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI')
  const [error, setError] = useState('')

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold">Sign in to checkout</h1>
        <Button className="mt-5" onClick={() => navigate('/auth')}>
          Sign In
        </Button>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold">Product not found</h1>
        <Button className="mt-5" onClick={() => navigate('/explore')}>
          Back to Explore
        </Button>
      </div>
    )
  }

  if (currentUser.id === product.seller_id) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F6EBE4] text-[#8E5330]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#20231F]">
          You cannot buy your own listing
        </h1>
        <p className="text-sm text-[#77776F]">
          Self-purchase is disabled. Manage this item from your Seller Dashboard instead.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button variant="outline" onClick={() => navigate('/profile')}>
            Go to Profile
          </Button>
          <Button onClick={() => navigate('/explore')}>Explore Other Items</Button>
        </div>
      </div>
    )
  }

  const rawPrice = acceptedOffer ? acceptedOffer.amount : product.price
  const { itemPrice, shippingFee, totalAmount } = calculateOrderTotals(rawPrice)

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const check = validateCheckout({
      buyerId: currentUser.id,
      sellerId: product.seller_id,
      productStatus: product.status,
      fullName,
      phone,
      line1,
      city,
      pincode,
    })

    if (!check.ok) {
      setError(check.error || 'Please check your delivery details.')
      return
    }

    const address = {
      id: saved?.id || 'addr_new',
      label: 'Delivery',
      fullName: fullName.trim(),
      phone: phone.trim(),
      line1: line1.trim(),
      line2: line2.trim(),
      city: city.trim(),
      state: stateName.trim(),
      pincode: pincode.trim(),
    }

    if (!saved) {
      addSavedAddress(address)
    }

    const order = placeOrder({
      productId: product.id,
      amount: itemPrice,
      shippingFee,
      paymentMethod,
      shippingAddress: address,
    })

    if (order) {
      navigate(`/orders/${order.id}`)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#20231F]">Checkout</h1>
      <p className="mt-1 text-sm text-[#77776F]">
        Complete your delivery details and review your order.
      </p>

      {/* Clear Demo Payment Disclosure */}
      <div className="mt-5 flex items-start gap-3 rounded-[14px] border border-[#D8CEBE] bg-[#E9E1D4]/55 p-4 text-xs text-[#25352B]">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Simulated Demo Payment Flow</p>
          <p className="mt-0.5 text-[#20231F]/80">
            No real payment gateway is connected and no real money is charged. Confirming places a
            simulated order with live tracking in your Order History.
          </p>
        </div>
      </div>

      <form onSubmit={handleConfirmOrder} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Address & Payment */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#20231F]">Delivery Address</h2>
            {error && (
              <p className="rounded-[10px] bg-[#F6EBE4] px-3 py-2 text-xs text-[#8E5330]">
                {error}
              </p>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium">Full Name *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Indian Mobile Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98450 11223"
                  className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">
                  House / Flat / Street Address *
                </label>
                <input
                  type="text"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="e.g. 402 Palm Grove, 12th Main"
                  className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">Area / Landmark</label>
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="e.g. Indiranagar"
                  className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">City *</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">State *</label>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Pincode (6 digits) *</label>
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="560038"
                  className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#20231F]">
              Payment Method (Demo Simulation)
            </h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {(['UPI', 'Card', 'NetBanking'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-[12px] border p-3.5 text-left text-sm font-medium cursor-pointer ${
                    paymentMethod === method
                      ? 'border-[#25352B] bg-[#E9E1D4]/45 text-[#25352B]'
                      : 'border-[#E8E6E0] text-[#20231F]'
                  }`}
                >
                  {method}
                  <span className="block text-[10px] text-[#77776F] mt-0.5">Demo Mode</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-5">
            <h2 className="font-heading text-lg font-bold text-[#20231F]">Order Summary</h2>

            <div className="flex gap-3.5 border-b border-[#E8E6E0] pb-4">
              <img
                src={product.images[0]?.image_url}
                alt={product.title}
                className="h-20 w-16 rounded-[10px] object-cover border border-[#E8E6E0]"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase text-[#65765A]">
                  {product.brand}
                </p>
                <p className="font-heading text-sm font-bold text-[#20231F] line-clamp-2">
                  {product.title}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <ConditionBadge condition={product.condition} />
                  <span className="text-xs text-[#77776F]">Size {product.size}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#77776F]">
                <span>{acceptedOffer ? 'Accepted Offer Price' : 'Item Price'}</span>
                <span className="font-medium text-[#20231F]">{formatINR(itemPrice)}</span>
              </div>
              <div className="flex justify-between text-[#77776F]">
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5" /> Shipping
                </span>
                <span>{shippingFee === 0 ? 'Free' : formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E8E6E0] pt-3 font-heading text-base font-bold text-[#20231F]">
                <span>Order Total</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            <Button type="submit" fullWidth size="lg" disabled={product.status !== 'active'}>
              <Lock className="h-4 w-4" />
              Place Demo Order ({formatINR(totalAmount)})
            </Button>

            <div className="flex items-center gap-2 text-xs text-[#77776F]">
              <ShieldCheck className="h-4 w-4 text-[#65765A] shrink-0" />
              <span>Protected by ReWear&apos;s 48-hour condition mismatch dispute policy.</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#77776F]">
              <CheckCircle2 className="h-4 w-4 text-[#65765A] shrink-0" />
              <span>Simulated transaction — no real funds debited.</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
