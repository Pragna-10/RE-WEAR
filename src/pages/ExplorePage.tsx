import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { CONDITION_META } from '@/lib/utils'
import type { ConditionGrade, ProductCategory } from '@/types'
import { ProductCard } from '@/components/product/ProductCard'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'

const CATEGORIES: ProductCategory[] = [
  'Clothing',
  'Shoes',
  'Bags',
  'Accessories',
  'Watches',
  'Vintage',
]
const CONDITIONS: ConditionGrade[] = ['LIKE_NEW', 'GOOD', 'USED']

export function ExplorePage() {
  const { products, recentlyViewedIds, selectedLocation } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()

  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [brand, setBrand] = useState(searchParams.get('brand') || '')
  const [condition, setCondition] = useState(searchParams.get('condition') || '')
  const [size, setSize] = useState(searchParams.get('size') || '')
  const [maxPrice, setMaxPrice] = useState<number>(
    Number(searchParams.get('maxPrice')) || 25000
  )
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  useEffect(() => {
    setQuery(searchParams.get('q') || '')
    setCategory(searchParams.get('category') || '')
    setBrand(searchParams.get('brand') || '')
    setSortBy(searchParams.get('sort') || 'newest')
  }, [searchParams])

  const activeProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.status === 'active' &&
          (selectedLocation === 'All India' || p.city === selectedLocation)
      ),
    [products, selectedLocation]
  )

  const uniqueBrands = useMemo(
    () => Array.from(new Set(activeProducts.map((p) => p.brand))).sort(),
    [activeProducts]
  )
  const uniqueSizes = useMemo(
    () => Array.from(new Set(activeProducts.map((p) => p.size))).sort(),
    [activeProducts]
  )

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = activeProducts.filter((p) => {
      if (q) {
        const hay = `${p.title} ${p.brand} ${p.category} ${p.description} ${p.colour}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      if (category && p.category !== category) return false
      if (brand && p.brand.toLowerCase() !== brand.toLowerCase()) return false
      if (condition && p.condition !== condition) return false
      if (size && p.size !== size) return false
      if (p.price > maxPrice) return false
      return true
    })

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price)
    }
    if (sortBy === 'relevance') {
      return [...list].sort((a, b) => b.views_count - a.views_count)
    }
    return [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  }, [activeProducts, query, category, brand, condition, size, maxPrice, sortBy])

  const recentlyViewed = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [products, recentlyViewedIds]
  )

  const activeChips: { label: string; onRemove: () => void }[] = []
  if (query.trim()) activeChips.push({ label: `"${query.trim()}"`, onRemove: () => setQuery('') })
  if (category) activeChips.push({ label: category, onRemove: () => setCategory('') })
  if (brand) activeChips.push({ label: brand, onRemove: () => setBrand('') })
  if (condition)
    activeChips.push({
      label: CONDITION_META[condition as ConditionGrade]?.label || condition,
      onRemove: () => setCondition(''),
    })
  if (size) activeChips.push({ label: `Size ${size}`, onRemove: () => setSize('') })
  if (maxPrice < 25000)
    activeChips.push({
      label: `Under ₹${maxPrice.toLocaleString('en-IN')}`,
      onRemove: () => setMaxPrice(25000),
    })

  const clearAllFilters = () => {
    setQuery('')
    setCategory('')
    setBrand('')
    setCondition('')
    setSize('')
    setMaxPrice(25000)
    setSearchParams({})
  }

  const filterSidebar = (
    <div className="space-y-6">
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#77776F]">
          Category
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(category === cat ? '' : cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#25352B] text-white border-[#25352B]'
                  : 'bg-white text-[#20231F] border-[#E8E6E0] hover:border-[#25352B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#77776F]">
          Condition
        </label>
        <div className="space-y-1.5">
          {CONDITIONS.map((cond) => (
            <button
              key={cond}
              type="button"
              onClick={() => setCondition(condition === cond ? '' : cond)}
              className={`flex w-full items-center justify-between rounded-[10px] border px-3 py-2 text-xs font-medium cursor-pointer ${
                condition === cond
                  ? 'border-[#25352B] bg-[#E9E1D4]/50 text-[#25352B]'
                  : 'border-[#E8E6E0] bg-white text-[#20231F]'
              }`}
            >
              <span>{CONDITION_META[cond].label}</span>
              <span className="text-[10px] text-[#77776F]">
                {activeProducts.filter((p) => p.condition === cond).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#77776F]">
            Max Price
          </label>
          <span className="font-heading text-xs font-bold text-[#25352B]">
            ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={25000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#25352B]"
        />
        <div className="mt-1 flex justify-between text-[10px] text-[#77776F]">
          <span>₹500</span>
          <span>₹25,000+</span>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#77776F]">
          Brand
        </label>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full rounded-[10px] border border-[#E8E6E0] bg-white px-3 py-2 text-sm text-[#20231F] focus:border-[#25352B] focus:outline-none"
        >
          <option value="">All Brands</option>
          {uniqueBrands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#77776F]">
          Size
        </label>
        <select
          value={size}
          onChange={(e) => setSize(e.target.value)}
          className="w-full rounded-[10px] border border-[#E8E6E0] bg-white px-3 py-2 text-sm text-[#20231F] focus:border-[#25352B] focus:outline-none"
        >
          <option value="">All Sizes</option>
          {uniqueSizes.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {activeChips.length > 0 && (
        <Button variant="outline" size="sm" fullWidth onClick={clearAllFilters}>
          Clear All Filters
        </Button>
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#20231F]">
            Explore Pre-Loved Fashion
          </h1>
          <p className="mt-1 text-sm text-[#77776F]">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'} available
            {selectedLocation !== 'All India' ? ` in ${selectedLocation}` : ' across India'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77776F]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by keyword..."
              className="h-10 w-full rounded-[10px] border border-[#E8E6E0] bg-white pl-9 pr-3 text-sm focus:border-[#25352B] focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="h-10 rounded-[10px] border border-[#E8E6E0] bg-white px-3 text-sm text-[#20231F] focus:border-[#25352B] focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="relevance">Sort: Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden h-10"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      {/* Active filter chips */}
      {activeChips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E9E1D4] px-3 py-1 text-xs font-medium text-[#25352B] hover:bg-[#DED4C4] cursor-pointer"
            >
              {chip.label}
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-medium text-[#77776F] underline hover:text-[#20231F] cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="mt-4 rounded-[14px] border border-[#E8E6E0] bg-white p-5 lg:hidden">
          {filterSidebar}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-[14px] border border-[#E8E6E0] bg-white p-5">
            <h2 className="mb-4 font-heading text-sm font-bold text-[#20231F]">Filters</h2>
            {filterSidebar}
          </div>
        </aside>

        {/* Product Grid (2-column responsive) */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No matching pieces found"
              description="Try adjusting your price range, clearing a filter, or searching another brand."
              actionLabel="Clear all filters"
              onAction={clearAllFilters}
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Recently Viewed */}
          {recentlyViewed.length > 0 && (
            <div className="mt-14 border-t border-[#E8E6E0] pt-8">
              <h2 className="mb-4 font-heading text-lg font-bold text-[#20231F]">
                Recently Viewed
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {recentlyViewed.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
