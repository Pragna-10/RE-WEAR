import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import {
  calculateDiscount,
  CONDITION_META,
  FALLBACK_PRODUCT_IMAGE,
  formatINR,
} from '@/lib/utils'
import { ConditionBadge } from '@/components/product/ConditionBadge'
import { SafetyModal } from '@/components/product/SafetyModal'
import { Button } from '@/components/ui/Button'

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    getProductById,
    getUserById,
    currentUser,
    isWishlisted,
    toggleWishlist,
    incrementProductViews,
    recordRecentlyViewed,
    getOrCreateConversation,
    showToast,
  } = useStore()

  const product = id ? getProductById(id) : undefined
  const seller = product ? getUserById(product.seller_id) : undefined
  const [selectedImageIdx, setSelectedImageIdx] = useState(0)
  const [reportOpen, setReportOpen] = useState(false)

  useEffect(() => {
    if (!product) return
    setSelectedImageIdx(0)
    incrementProductViews(product.id)
    recordRecentlyViewed(product.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id])

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#20231F]">Listing not found</h1>
        <p className="mt-2 text-sm text-[#77776F]">
          This item may have been removed or is no longer available.
        </p>
        <Link to="/explore" className="mt-6 inline-block">
          <Button>Back to Explore</Button>
        </Link>
      </div>
    )
  }

  const wishlisted = isWishlisted(product.id)
  const discount = calculateDiscount(product.price, product.original_price)
  const isOwner = currentUser?.id === product.seller_id
  const images =
    product.images.length > 0
      ? product.images
      : [{ id: 'fallback', product_id: product.id, image_url: FALLBACK_PRODUCT_IMAGE, display_order: 0 }]

  const handleChatWithSeller = () => {
    if (!currentUser) {
      showToast('Please sign in to message the seller', 'info')
      navigate('/auth')
      return
    }
    const conv = getOrCreateConversation(product.id, product.seller_id)
    if (conv) navigate(`/chat?conv=${conv.id}`)
  }

  const handleBuyNow = () => {
    if (!currentUser) {
      showToast('Please sign in to continue to checkout', 'info')
      navigate('/auth')
      return
    }
    navigate(`/checkout/${product.id}`)
  }

  const handleShare = async () => {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
      showToast('Product link copied to clipboard')
    } catch {
      showToast('Share URL ready in address bar', 'info')
    }
  }

  const condMeta = CONDITION_META[product.condition]
  const defectPhotos = images.filter((img) => img.is_defect_photo)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#77776F] hover:text-[#20231F] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[16px] border border-[#E8E6E0] bg-white">
            <img
              src={images[selectedImageIdx]?.image_url || FALLBACK_PRODUCT_IMAGE}
              alt={product.title}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE
              }}
              className="h-full w-full object-cover"
            />
            {product.status === 'sold' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                <span className="rounded-full bg-white px-5 py-2 font-heading text-sm font-bold uppercase tracking-wider text-[#20231F]">
                  Sold Out
                </span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-[10px] border-2 cursor-pointer ${
                    idx === selectedImageIdx ? 'border-[#25352B]' : 'border-[#E8E6E0]'
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={`${product.title} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#65765A]">
                {product.brand}
              </span>
              <ConditionBadge condition={product.condition} />
            </div>

            <h1 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[#20231F]">
              {product.title}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-heading text-2xl font-bold text-[#20231F]">
                {formatINR(product.price)}
              </span>
              {product.original_price && product.original_price > product.price && (
                <>
                  <span className="text-sm text-[#77776F] line-through">
                    {formatINR(product.original_price)}
                  </span>
                  {discount && (
                    <span className="rounded-full bg-[#E9E1D4] px-2.5 py-0.5 text-xs font-semibold text-[#25352B]">
                      Save {discount}%
                    </span>
                  )}
                </>
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-[12px] border border-[#E8E6E0] bg-white p-3 text-xs">
              <div>
                <p className="text-[#77776F]">Size</p>
                <p className="mt-0.5 font-semibold text-[#20231F]">{product.size}</p>
              </div>
              <div>
                <p className="text-[#77776F]">Colour</p>
                <p className="mt-0.5 font-semibold text-[#20231F]">{product.colour}</p>
              </div>
              <div>
                <p className="text-[#77776F]">Category</p>
                <p className="mt-0.5 font-semibold text-[#20231F]">{product.category}</p>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5">
            {isOwner ? (
              <div className="rounded-[12px] border border-[#E8E6E0] bg-[#E9E1D4]/40 p-3.5 text-xs text-[#25352B]">
                This is your listing. Manage its status from your{' '}
                <Link to="/profile" className="font-semibold underline">
                  Seller Dashboard
                </Link>
                .
              </div>
            ) : (
              <>
                <Button
                  fullWidth
                  size="lg"
                  disabled={product.status !== 'active'}
                  onClick={handleBuyNow}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {product.status === 'active' ? 'Buy Now' : 'Item Unavailable'}
                </Button>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button variant="outline" onClick={handleChatWithSeller}>
                    <MessageSquare className="h-4 w-4" />
                    Chat / Offer
                  </Button>
                  <Button variant="outline" onClick={() => toggleWishlist(product.id)}>
                    <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#25352B] text-[#25352B]' : ''}`} />
                    {wishlisted ? 'Saved' : 'Wishlist'}
                  </Button>
                </div>
              </>
            )}

            <div className="flex items-center justify-between pt-1 text-xs text-[#77776F]">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 hover:text-[#20231F] cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" /> Share Product
              </button>
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#9E3B33] cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" /> Report Listing
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="border-t border-[#E8E6E0] pt-5">
            <h2 className="font-heading text-sm font-bold text-[#20231F]">Description</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#77776F]">{product.description}</p>
          </div>

          {/* Condition Transparency Report */}
          <div className="rounded-[14px] border border-[#E8E6E0] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-sm font-bold text-[#20231F]">
                Condition Transparency Report
              </h2>
              <ConditionBadge condition={product.condition} />
            </div>
            <p className="mt-1 text-xs text-[#77776F]">{condMeta.shortDesc}</p>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4 border-b border-[#F0EFEA] pb-2">
                <dt className="text-[#77776F]">Fabric / Material</dt>
                <dd className="text-right font-medium text-[#20231F]">
                  {product.condition_report.fabric_condition}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#F0EFEA] pb-2">
                <dt className="text-[#77776F]">Colour Fading</dt>
                <dd className="text-right font-medium text-[#20231F]">
                  {product.condition_report.colour_condition}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#F0EFEA] pb-2">
                <dt className="text-[#77776F]">Stitching &amp; Hardware</dt>
                <dd className="text-right font-medium text-[#20231F]">
                  {product.condition_report.stitching_condition}
                </dd>
              </div>
              {product.condition_report.sole_condition && (
                <div className="flex justify-between gap-4 border-b border-[#F0EFEA] pb-2">
                  <dt className="text-[#77776F]">Sole Condition</dt>
                  <dd className="text-right font-medium text-[#20231F]">
                    {product.condition_report.sole_condition}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-[#77776F]">Visible Defects</dt>
                <dd className="text-right font-medium text-[#8E5330]">
                  {product.condition_report.defects || 'None disclosed'}
                </dd>
              </div>
            </dl>

            {defectPhotos.length > 0 && (
              <div className="mt-4 border-t border-[#E8E6E0] pt-3">
                <p className="mb-2 text-xs font-medium text-[#77776F]">
                  Seller-uploaded defect photos
                </p>
                <div className="flex gap-2">
                  {defectPhotos.map((dp) => (
                    <img
                      key={dp.id}
                      src={dp.image_url}
                      alt="Disclosed defect"
                      className="h-14 w-14 rounded-[8px] border border-[#E8E6E0] object-cover"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Seller Card */}
          {seller && (
            <div className="rounded-[14px] border border-[#E8E6E0] bg-white p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={seller.avatar_url}
                    alt={seller.name}
                    className="h-12 w-12 rounded-full object-cover border border-[#E8E6E0]"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading text-sm font-bold text-[#20231F]">
                        {seller.name}
                      </h3>
                      <span className="rounded-full bg-[#F8F7F3] px-2 py-0.5 text-[10px] font-medium text-[#77776F] border border-[#E8E6E0]">
                        {seller.is_verified ? 'Verified' : seller.is_demo ? 'Demo Seller' : 'Unverified'}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-[#77776F]">
                      <span className="inline-flex items-center gap-1 text-[#20231F] font-medium">
                        <Star className="h-3.5 w-3.5 fill-[#B97850] text-[#B97850]" />
                        {seller.rating.toFixed(1)}
                      </span>
                      <span>·</span>
                      <span>{seller.completed_sales} sales</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <MapPin className="h-3 w-3" /> {seller.city}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-xs text-[#77776F]">
                Member since {new Date(seller.created_at).getFullYear()} ·{' '}
                {seller.response_time || 'Active seller'}
              </p>
            </div>
          )}

          {/* Delivery & Dispute Policy */}
          <div className="rounded-[14px] border border-[#E8E6E0] bg-[#F8F7F3] p-4 space-y-2.5 text-xs text-[#77776F]">
            <div className="flex items-start gap-2.5">
              <Truck className="h-4 w-4 text-[#25352B] shrink-0 mt-0.5" />
              <p>
                <strong className="text-[#20231F]">Pan-India Shipping:</strong> Dispatched within
                48 hours from {product.city}. Flat ₹99 shipping (free on orders above ₹4,999).
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#25352B] shrink-0 mt-0.5" />
              <p>
                <strong className="text-[#20231F]">Buyer Protection &amp; Disputes:</strong> Report
                condition mismatches within 48 hours of delivery. Checkout runs in simulated demo
                mode unless live payment credentials are connected.
              </p>
            </div>
          </div>
        </div>
      </div>

      <SafetyModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="product"
        targetId={product.id}
        targetLabel={product.title}
      />
    </div>
  )
}
