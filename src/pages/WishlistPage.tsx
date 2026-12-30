import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { ProductCard } from '@/components/product/ProductCard'
import { EmptyState } from '@/components/ui/EmptyState'

export function WishlistPage() {
  const navigate = useNavigate()
  const { currentUser, wishlistIds, products } = useStore()

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title="Sign in to view saved items"
          description="Save your favourite pre-loved finds across sessions."
          actionLabel="Sign In"
          onAction={() => navigate('/auth')}
        />
      </div>
    )
  }

  const savedProducts = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const available = savedProducts.filter((p) => p.status === 'active')
  const unavailable = savedProducts.filter((p) => p.status !== 'active')

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#20231F]">
          Saved Wishlist
        </h1>
        <p className="mt-1 text-sm text-[#77776F]">
          {savedProducts.length} saved {savedProducts.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title="Your wishlist is empty"
          description="Tap the heart icon on any listing to save it here for later."
          actionLabel="Explore Collection"
          onAction={() => navigate('/explore')}
        />
      ) : (
        <div className="space-y-10">
          {available.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {available.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {unavailable.length > 0 && (
            <div className="border-t border-[#E8E6E0] pt-8">
              <h2 className="mb-4 font-heading text-lg font-bold text-[#77776F]">
                Unavailable / Sold Items
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 opacity-75">
                {unavailable.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
