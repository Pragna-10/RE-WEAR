import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Leaf, ShieldCheck, Sparkles, Tag } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { calculateDiscount, formatINR } from '@/lib/utils'
import { ProductCard } from '@/components/product/ProductCard'
import { Button } from '@/components/ui/Button'
import {
  CircularFashionGraphic,
  ConditionSealGraphic,
  NegotiationGraphic,
} from '@/components/ui/BrandGraphics'
import type { ProductCategory } from '@/types'

const CATEGORIES: { name: ProductCategory; image: string; countLabel: string }[] = [
  {
    name: 'Clothing',
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=500&q=80',
    countLabel: 'Blazers, Denim & Dresses',
  },
  {
    name: 'Shoes',
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=500&q=80',
    countLabel: 'Sneakers & Sandals',
  },
  {
    name: 'Bags',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=500&q=80',
    countLabel: 'Totes & Crossbody',
  },
  {
    name: 'Accessories',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=500&q=80',
    countLabel: 'Eyewear, Belts & Scarves',
  },
  {
    name: 'Watches',
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=500&q=80',
    countLabel: 'Automatic & Vintage',
  },
  {
    name: 'Vintage',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=500&q=80',
    countLabel: '90s & Archive Finds',
  },
]

const STYLE_EDITS = [
  {
    title: 'Minimalist Linen & Tailoring',
    subtitle: 'Breathable blazers, trousers & everyday neutrals',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    to: '/explore?category=Clothing',
  },
  {
    title: 'Curated Sneaker Rotation',
    subtitle: 'Authenticated silhouettes with sole tread reports',
    image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
    to: '/explore?category=Shoes',
  },
  {
    title: 'Structured Leather & Timepieces',
    subtitle: 'Carryalls and watches built to outlast trends',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    to: '/explore?category=Bags',
  },
]

const POPULAR_BRANDS = [
  'Massimo Dutti',
  'Zara',
  'Coach',
  'New Balance',
  'Nike',
  "Levi's",
  'COS',
  'Seiko',
  'Uniqlo',
  'Fabindia',
]

export function HomePage() {
  const { products, selectedLocation } = useStore()

  const activeProducts = products.filter(
    (p) =>
      p.status === 'active' &&
      (selectedLocation === 'All India' || p.city === selectedLocation)
  )

  const featuredSpot = activeProducts[0]

  const trending = [...activeProducts]
    .sort((a, b) => b.views_count - a.views_count)
    .slice(0, 4)

  const recentlyListed = [...activeProducts]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 4)

  const bestDeals = [...activeProducts]
    .filter((p) => (calculateDiscount(p.price, p.original_price) ?? 0) >= 45)
    .slice(0, 4)

  const recommended = activeProducts.slice(4, 8)

  return (
    <div className="pb-12">
      {/* Editorial Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="relative overflow-hidden rounded-[18px] border border-[#E8E6E0] bg-[#E9E1D4]">
          <div className="grid lg:grid-cols-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 p-7 sm:p-12 lg:p-14"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-[#25352B]">
                <Leaf className="h-3.5 w-3.5 text-[#65765A]" />
                Curated Pre-Loved Fashion · India
              </span>

              <h1 className="mt-5 font-heading text-3xl sm:text-5xl font-bold leading-[1.08] text-[#20231F]">
                Good fashion deserves another life.
              </h1>

              <p className="mt-4 max-w-md text-base text-[#20231F]/80 leading-relaxed">
                Discover pre-loved styles. Find your next favourite. Transparent condition
                reports, direct negotiation, and doorstep delivery across India.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/explore">
                  <Button size="lg">
                    Explore Collection
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/sell">
                  <Button variant="outline" size="lg" className="bg-white/90">
                    Sell an Item
                  </Button>
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#25352B]/15 pt-5 text-xs">
                <div>
                  <p className="font-heading text-base font-bold text-[#25352B]">3-Grade</p>
                  <p className="text-[#77776F]">Condition Clarity</p>
                </div>
                <div>
                  <p className="font-heading text-base font-bold text-[#25352B]">Direct</p>
                  <p className="text-[#77776F]">Offer Negotiation</p>
                </div>
                <div>
                  <p className="font-heading text-base font-bold text-[#25352B]">INR ₹</p>
                  <p className="text-[#77776F]">Transparent Pricing</p>
                </div>
              </div>
            </motion.div>

            <div className="lg:col-span-6 relative h-80 sm:h-[420px] lg:h-[520px]">
              <img
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85"
                alt="Curated pre-loved editorial fashion"
                className="h-full w-full object-cover"
              />

              {/* Floating Spotlight Card */}
              {featuredSpot && (
                <Link
                  to={`/product/${featuredSpot.id}`}
                  className="hidden sm:flex items-center gap-3 absolute top-5 right-5 rounded-[14px] border border-white/60 bg-white/92 backdrop-blur-md p-2.5 pr-4 shadow-md hover:scale-[1.02] transition-transform"
                >
                  <img
                    src={featuredSpot.images[0]?.image_url}
                    alt={featuredSpot.title}
                    className="h-12 w-12 rounded-[10px] object-cover"
                  />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#65765A]">
                      Featured Drop
                    </p>
                    <p className="max-w-[160px] truncate font-heading text-xs font-bold text-[#20231F]">
                      {featuredSpot.title}
                    </p>
                    <p className="font-heading text-xs font-bold text-[#25352B]">
                      {formatINR(featuredSpot.price)}
                    </p>
                  </div>
                </Link>
              )}

              <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-auto rounded-[12px] bg-white/92 backdrop-blur-sm px-4 py-3 border border-[#E8E6E0] shadow-sm">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#25352B]" />
                  <p className="text-xs font-medium text-[#20231F]">
                    Every listing includes a fabric, colour &amp; stitching condition report
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Value Pillars with Custom SVG Graphics */}
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="flex items-center gap-4 rounded-[14px] border border-[#E8E6E0] bg-white p-5">
            <ConditionSealGraphic />
            <div>
              <h3 className="font-heading text-sm font-bold text-[#20231F]">
                Verified Condition Grades
              </h3>
              <p className="mt-0.5 text-xs text-[#77776F]">
                Like New, Good, or Used with fabric &amp; defect disclosures.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-[14px] border border-[#E8E6E0] bg-white p-5">
            <NegotiationGraphic />
            <div>
              <h3 className="font-heading text-sm font-bold text-[#20231F]">
                Fair INR Negotiation
              </h3>
              <p className="mt-0.5 text-xs text-[#77776F]">
                Send offers &amp; counteroffers directly inside ReWear Chat.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-[14px] border border-[#E8E6E0] bg-white p-5">
            <CircularFashionGraphic />
            <div>
              <h3 className="font-heading text-sm font-bold text-[#20231F]">
                Circular Wardrobe Impact
              </h3>
              <p className="mt-0.5 text-xs text-[#77776F]">
                Extend garment lifespans and keep quality pieces in rotation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F]">
              Shop by Category
            </h2>
            <p className="mt-0.5 text-sm text-[#77776F]">
              Pre-loved wardrobe essentials across six curated departments
            </p>
          </div>
          <Link
            to="/explore"
            className="text-sm font-medium text-[#25352B] hover:underline inline-flex items-center gap-1"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/explore?category=${encodeURIComponent(cat.name)}`}
              className="group relative overflow-hidden rounded-[14px] border border-[#E8E6E0] bg-white"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#E9E1D4]/40">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <h3 className="font-heading text-sm font-semibold text-[#20231F]">{cat.name}</h3>
                <p className="mt-0.5 truncate text-[11px] text-[#77776F]">{cat.countLabel}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Curated Style Edits (Lookbook Visuals) */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <div className="mb-5">
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F]">
            Editorial Style Edits
          </h2>
          <p className="mt-0.5 text-sm text-[#77776F]">
            Handpicked looks curated from our community closets
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {STYLE_EDITS.map((edit) => (
            <Link
              key={edit.title}
              to={edit.to}
              className="group relative aspect-[4/5] sm:aspect-[3/4] overflow-hidden rounded-[16px] border border-[#E8E6E0]"
            >
              <img
                src={edit.image}
                alt={edit.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <h3 className="font-heading text-lg font-bold">{edit.title}</h3>
                <p className="mt-1 text-xs text-white/85">{edit.subtitle}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#E9E1D4]">
                  Shop Edit <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Now */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <SectionHeader
          title="Trending Now"
          subtitle="Most viewed pieces in the community right now"
          linkTo="/explore?sort=relevance"
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {trending.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Editorial Banner */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-[16px] bg-[#25352B] text-white">
          <div className="grid md:grid-cols-12 items-center">
            <div className="md:col-span-7 p-7 sm:p-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-[#E9E1D4]">
                <Sparkles className="h-3.5 w-3.5" />
                Smart Seller Assistant
              </span>
              <h2 className="mt-4 font-heading text-2xl sm:text-3xl font-bold">
                Turn unworn pieces into wardrobe credit.
              </h2>
              <p className="mt-2.5 max-w-lg text-sm text-[#E9E1D4]/90 leading-relaxed">
                List in under 3 minutes with our guided 5-step wizard and AI-assisted title,
                description, and comparable INR pricing suggestions.
              </p>
              <div className="mt-6">
                <Link to="/sell">
                  <Button variant="secondary" size="md">
                    Start Selling Today
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="md:col-span-5 h-56 md:h-72">
              <img
                src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=900&q=80"
                alt="Curated fashion rack"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Recently Listed */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <SectionHeader
          title="Recently Listed"
          subtitle="Fresh arrivals from closets across India"
          linkTo="/explore?sort=newest"
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {recentlyListed.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Best Deals */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <SectionHeader
          title="Best Deals"
          subtitle="45%+ off verified original retail prices"
          linkTo="/explore?sort=price_asc"
          badge={<Tag className="h-3.5 w-3.5 text-[#B97850]" />}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {bestDeals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Recommended for You */}
      {recommended.length > 0 && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
          <SectionHeader
            title="Recommended for You"
            subtitle="Selected based on popular silhouettes and condition grades"
            linkTo="/explore"
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {recommended.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Brands */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <h2 className="font-heading text-xl font-bold text-[#20231F]">Popular Brands</h2>
        <p className="mt-0.5 text-sm text-[#77776F]">Tap a label to filter available pre-loved finds</p>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {POPULAR_BRANDS.map((brand) => (
            <Link
              key={brand}
              to={`/explore?brand=${encodeURIComponent(brand)}`}
              className="flex items-center gap-2.5 rounded-[12px] border border-[#E8E6E0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#20231F] transition-colors hover:border-[#25352B] hover:bg-[#E9E1D4]/35"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F8F7F3] font-heading text-xs font-bold text-[#25352B] border border-[#E8E6E0]">
                {brand[0]}
              </span>
              <span className="truncate">{brand}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

function SectionHeader({
  title,
  subtitle,
  linkTo,
  badge,
}: {
  title: string
  subtitle: string
  linkTo: string
  badge?: React.ReactNode
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-2">
          {badge}
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#20231F]">{title}</h2>
        </div>
        <p className="mt-0.5 text-sm text-[#77776F]">{subtitle}</p>
      </div>
      <Link
        to={linkTo}
        className="shrink-0 text-sm font-medium text-[#25352B] hover:underline inline-flex items-center gap-1"
      >
        See all <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  )
}
