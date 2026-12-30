import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Eye,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShoppingBag,
  Star,
  Tag,
} from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { formatINR } from '@/lib/utils'
import type { ProductStatus } from '@/types'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

export function ProfilePage() {
  const navigate = useNavigate()
  const {
    currentUser,
    users,
    products,
    offers,
    orders,
    reviews,
    logout,
    loginDemoUser,
    updateProductStatus,
    updateCurrentUser,
    resetDemoData,
  } = useStore()

  const [activeTab, setActiveTab] = useState<'listings' | 'analytics' | 'settings'>('listings')
  const [listingFilter, setListingFilter] = useState<ProductStatus | 'all'>('all')
  const [editName, setEditName] = useState(currentUser?.name || '')
  const [editCity, setEditCity] = useState(currentUser?.city || '')
  const [editBio, setEditBio] = useState(currentUser?.bio || '')

  const myListings = useMemo(
    () => (currentUser ? products.filter((p) => p.seller_id === currentUser.id) : []),
    [products, currentUser]
  )

  const filteredListings = useMemo(
    () =>
      listingFilter === 'all'
        ? myListings
        : myListings.filter((p) => p.status === listingFilter),
    [myListings, listingFilter]
  )

  const analytics = useMemo(() => {
    if (!currentUser) {
      return {
        activeCount: 0,
        soldCount: 0,
        totalViews: 0,
        offersReceived: 0,
        estimatedValue: 0,
        chartData: [],
      }
    }
    const activeCount = myListings.filter((p) => p.status === 'active').length
    const soldCount = myListings.filter((p) => p.status === 'sold').length
    const totalViews = myListings.reduce((sum, p) => sum + p.views_count, 0)
    const offersReceived = offers.filter((o) => o.seller_id === currentUser.id).length
    const estimatedValue = myListings
      .filter((p) => p.status === 'active' || p.status === 'sold')
      .reduce((sum, p) => sum + p.price, 0)

    const chartData = myListings.slice(0, 6).map((p) => ({
      name: p.brand,
      views: p.views_count,
      price: p.price,
    }))

    return {
      activeCount,
      soldCount,
      totalViews,
      offersReceived,
      estimatedValue,
      chartData,
    }
  }, [currentUser, myListings, offers])

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#20231F]">Sign in to your profile</h1>
        <p className="mt-2 text-sm text-[#77776F]">
          Manage your listings, seller analytics, orders, and saved addresses.
        </p>
        <Button className="mt-6" onClick={() => navigate('/auth')}>
          Go to Sign In
        </Button>
      </div>
    )
  }

  const myReviews = reviews.filter((r) => r.seller_id === currentUser.id)
  const myOrdersCount = orders.filter(
    (o) => o.buyer_id === currentUser.id || o.seller_id === currentUser.id
  ).length

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    updateCurrentUser({ name: editName, city: editCity, bio: editBio })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-[16px] border border-[#E8E6E0] bg-white p-6">
        <div className="flex items-center gap-4">
          <img
            src={currentUser.avatar_url}
            alt={currentUser.name}
            className="h-16 w-16 rounded-full object-cover border border-[#E8E6E0]"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-2xl font-bold text-[#20231F]">
                {currentUser.name}
              </h1>
              <Badge variant="beige">
                {currentUser.is_verified ? 'Verified' : currentUser.is_demo ? 'Demo Account' : 'Member'}
              </Badge>
            </div>
            <p className="text-xs text-[#77776F] mt-0.5">{currentUser.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#77776F]">
              <span className="inline-flex items-center gap-1 text-[#20231F] font-medium">
                <Star className="h-3.5 w-3.5 fill-[#B97850] text-[#B97850]" />
                {currentUser.rating.toFixed(1)} rating
              </span>
              <span>·</span>
              <span>{currentUser.completed_sales} completed sales</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {currentUser.city}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/orders">
            <Button variant="outline" size="sm">
              <Package className="h-4 w-4" /> My Orders ({myOrdersCount})
            </Button>
          </Link>
          <Link to="/sell">
            <Button size="sm">
              <Plus className="h-4 w-4" /> New Listing
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </div>

      {/* Quick Demo Switcher */}
      <div className="rounded-[14px] border border-[#E8E6E0] bg-[#E9E1D4]/45 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#25352B]">
          <strong>Switch Demo Account:</strong> Test buyer &amp; seller journeys instantly.
        </div>
        <div className="flex flex-wrap gap-2">
          {users.slice(0, 4).map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => loginDemoUser(u.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer ${
                u.id === currentUser.id
                  ? 'bg-[#25352B] text-white border-[#25352B]'
                  : 'bg-white text-[#20231F] border-[#E8E6E0] hover:border-[#25352B]'
              }`}
            >
              {u.name.split(' ')[0]} ({u.role === 'seller' ? 'Seller' : 'Buyer/Seller'})
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#E8E6E0] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('listings')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium cursor-pointer ${
            activeTab === 'listings' ? 'bg-[#25352B] text-white' : 'text-[#77776F] hover:text-[#20231F]'
          }`}
        >
          Seller Listings ({myListings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium cursor-pointer ${
            activeTab === 'analytics' ? 'bg-[#25352B] text-white' : 'text-[#77776F] hover:text-[#20231F]'
          }`}
        >
          Seller Analytics
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium cursor-pointer inline-flex items-center gap-1.5 ${
            activeTab === 'settings' ? 'bg-[#25352B] text-white' : 'text-[#77776F] hover:text-[#20231F]'
          }`}
        >
          <Settings className="h-3.5 w-3.5" /> Settings &amp; Reviews
        </button>
      </div>

      {/* TAB 1: LISTINGS MANAGEMENT */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'active', 'draft', 'paused', 'sold'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setListingFilter(status)}
                className={`rounded-full border px-3 py-1 text-xs font-medium capitalize cursor-pointer ${
                  listingFilter === status
                    ? 'border-[#25352B] bg-[#25352B] text-white'
                    : 'border-[#E8E6E0] bg-white text-[#20231F]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {filteredListings.length === 0 ? (
            <div className="rounded-[14px] border border-dashed border-[#E8E6E0] bg-white p-10 text-center">
              <p className="text-sm text-[#77776F]">No listings in this category yet.</p>
              <Link to="/sell" className="mt-4 inline-block">
                <Button size="sm">Create a Listing</Button>
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredListings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-[14px] border border-[#E8E6E0] bg-white p-4"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={item.images[0]?.image_url}
                      alt={item.title}
                      className="h-24 w-20 rounded-[10px] object-cover border border-[#E8E6E0]"
                    />
                    <div className="min-w-0 flex-1">
                      <Badge variant={item.status === 'active' ? 'forest' : 'beige'}>
                        {item.status.toUpperCase()}
                      </Badge>
                      <Link
                        to={`/product/${item.id}`}
                        className="mt-1.5 block truncate font-heading text-sm font-bold text-[#20231F] hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-1 font-heading text-base font-bold text-[#25352B]">
                        {formatINR(item.price)}
                      </p>
                      <p className="mt-1 text-[11px] text-[#77776F]">
                        {item.views_count} views
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F0EFEA] pt-3">
                    {item.status !== 'active' && item.status !== 'sold' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateProductStatus(item.id, 'active')}
                      >
                        Publish
                      </Button>
                    )}
                    {item.status === 'active' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateProductStatus(item.id, 'paused')}
                      >
                        Pause
                      </Button>
                    )}
                    {item.status !== 'sold' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => updateProductStatus(item.id, 'sold')}
                      >
                        Mark Sold
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SELLER ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              icon={<Tag className="h-4 w-4" />}
              label="Active Listings"
              value={String(analytics.activeCount)}
            />
            <StatCard
              icon={<ShoppingBag className="h-4 w-4" />}
              label="Sold Items"
              value={String(analytics.soldCount)}
            />
            <StatCard
              icon={<Eye className="h-4 w-4" />}
              label="Total Views"
              value={String(analytics.totalViews)}
            />
            <StatCard
              icon={<Heart className="h-4 w-4" />}
              label="Offers Received"
              value={String(analytics.offersReceived)}
            />
            <StatCard
              icon={<Package className="h-4 w-4" />}
              label="Est. Catalog Value"
              value={formatINR(analytics.estimatedValue)}
            />
          </div>

          <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6">
            <h2 className="font-heading text-base font-bold text-[#20231F]">
              Listing Views by Item
            </h2>
            <p className="text-xs text-[#77776F] mb-4">
              Live view counts across your ReWear listings
            </p>
            {analytics.chartData.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#77776F]">
                Publish a listing to see view analytics.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.chartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#77776F' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#77776F' }} />
                    <Tooltip />
                    <Bar dataKey="views" fill="#25352B" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SETTINGS & REVIEWS */}
      {activeTab === 'settings' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <form
            onSubmit={handleSaveSettings}
            className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-4"
          >
            <h2 className="font-heading text-lg font-bold text-[#20231F]">Account Settings</h2>
            <div>
              <label className="mb-1 block text-xs font-medium">Display Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">City</label>
              <input
                type="text"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Bio</label>
              <textarea
                rows={3}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="w-full rounded-[10px] border border-[#E8E6E0] p-3 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="sm">
                Save Changes
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={resetDemoData}>
                <RefreshCw className="h-3.5 w-3.5" /> Reset Demo Data
              </Button>
            </div>
          </form>

          <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#20231F]">
              Reviews Received ({myReviews.length})
            </h2>
            {myReviews.length === 0 ? (
              <p className="text-sm text-[#77776F]">No buyer reviews yet.</p>
            ) : (
              <div className="space-y-3">
                {myReviews.map((rev) => (
                  <div key={rev.id} className="rounded-[12px] bg-[#F8F7F3] p-4 text-xs">
                    <div className="flex items-center gap-1 text-[#B97850]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-1.5 text-sm text-[#20231F]">{rev.review}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-[14px] border border-[#E8E6E0] bg-white p-4">
      <div className="flex items-center justify-between text-[#65765A]">
        <span className="text-xs font-medium text-[#77776F]">{label}</span>
        {icon}
      </div>
      <p className="mt-2 font-heading text-2xl font-bold text-[#20231F]">{value}</p>
    </div>
  )
}
