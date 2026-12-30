import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, MapPin } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import {
  calculateDiscount,
  cn,
  FALLBACK_PRODUCT_IMAGE,
  formatINR,
} from '@/lib/utils'
import type { Product } from '@/types'
import { ConditionBadge } from './ConditionBadge'

interface ProductCardProps {
  product: Product
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { isWishlisted, toggleWishlist } = useStore()
  const wishlisted = isWishlisted(product.id)
  const discount = calculateDiscount(product.price, product.original_price)
  const primaryImage = product.images[0]?.image_url || FALLBACK_PRODUCT_IMAGE

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(product.id)
  }

  return (
    <Link
      to={`/product/${product.id}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-[14px] border border-[#E8E6E0] bg-white transition-all duration-200 hover:border-[#65765A]/60 hover:shadow-sm',
        className
      )}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E9E1D4]/40">
        <img
          src={primaryImage}
          alt={product.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {product.status === 'sold' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="rounded-full bg-white px-3.5 py-1 font-heading text-xs font-semibold uppercase tracking-wider text-[#20231F]">
              Sold
            </span>
          </div>
        )}

        <div className="absolute left-2.5 top-2.5 pr-10">
          <ConditionBadge condition={product.condition} />
        </div>

        {discount && discount >= 20 && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#25352B]/90 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
            {discount}% off
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={cn(
            'absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-colors cursor-pointer',
            wishlisted
              ? 'border-[#25352B] bg-[#25352B] text-white'
              : 'border-white/60 bg-white/85 text-[#20231F] hover:bg-white'
          )}
        >
          <Heart className={cn('h-4 w-4', wishlisted && 'fill-current')} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#77776F]">
              {product.brand}
            </span>
            <span className="text-[11px] text-[#77776F]">Size {product.size}</span>
          </div>
          <h3 className="mt-1 line-clamp-2 font-heading text-sm font-semibold leading-snug text-[#20231F] group-hover:text-[#25352B]">
            {product.title}
          </h3>
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-heading text-base font-bold text-[#20231F]">
              {formatINR(product.price)}
            </span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-xs text-[#77776F] line-through">
                {formatINR(product.original_price)}
              </span>
            )}
          </div>
          <span className="hidden sm:inline-flex items-center gap-0.5 text-[11px] text-[#77776F]">
            <MapPin className="h-3 w-3" />
            {product.city}
          </span>
        </div>
      </div>
    </Link>
  )
}
