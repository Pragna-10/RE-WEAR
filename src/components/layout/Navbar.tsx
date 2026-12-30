import React, { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Heart,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  User as UserIcon,
} from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { cn, formatRelativeTime } from '@/lib/utils'

const LOCATIONS = ['All India', 'Mumbai', 'Bengaluru', 'New Delhi', 'Hyderabad', 'Pune']

export function Navbar() {
  const {
    currentUser,
    products,
    messages,
    conversations,
    notifications,
    selectedLocation,
    setSelectedLocation,
    markAllNotificationsRead,
    wishlistIds,
  } = useStore()
  const location = useLocation()
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)

  const unreadMessagesCount = useMemo(() => {
    if (!currentUser) return 0
    const myConvIds = new Set(
      conversations
        .filter((c) => c.buyer_id === currentUser.id || c.seller_id === currentUser.id)
        .map((c) => c.id)
    )
    return messages.filter(
      (m) => myConvIds.has(m.conversation_id) && m.sender_id !== currentUser.id && !m.read_at
    ).length
  }, [conversations, currentUser, messages])

  const unreadNotifCount = notifications.filter((n) => !n.read).length

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return products
      .filter(
        (p) =>
          p.status === 'active' &&
          (p.title.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q))
      )
      .slice(0, 5)
  }, [products, searchQuery])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setShowSuggestions(false)
    navigate(`/explore${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`)
  }

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Explore', to: '/explore' },
    { label: 'Sell', to: '/sell' },
    { label: 'Saved', to: '/wishlist' },
    { label: 'Profile', to: '/profile' },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8E6E0] bg-[#F8F7F3]/95 backdrop-blur-md">
      {/* Subtle Demo Mode Banner */}
      <div className="bg-[#25352B] px-4 py-1.5 text-center text-[11px] font-medium text-[#E9E1D4]">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-[#B97850]" />
          ReWear India — Fashion deserves a second life. Running in interactive Local Demo Mode.
        </span>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Logo + Location */}
        <div className="flex items-center gap-4 shrink-0">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#25352B] font-heading text-sm font-bold text-[#F8F7F3]">
              R
            </span>
            <span className="font-heading text-xl font-bold tracking-tight text-[#25352B]">
              ReWear
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1 rounded-full border border-[#E8E6E0] bg-white px-3 py-1.5 text-xs text-[#20231F]">
            <MapPin className="h-3.5 w-3.5 text-[#65765A]" />
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              aria-label="Select location"
              className="bg-transparent font-medium focus:outline-none cursor-pointer"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77776F]" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brands, jackets, sneakers..."
              className="h-10 w-full rounded-full border border-[#E8E6E0] bg-white pl-10 pr-4 text-sm text-[#20231F] placeholder:text-[#77776F] focus:border-[#25352B] focus:outline-none"
            />
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-[14px] border border-[#E8E6E0] bg-white shadow-lg">
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={() => {
                    setShowSuggestions(false)
                    navigate(`/product/${item.id}`)
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-[#F8F7F3] cursor-pointer"
                >
                  <img
                    src={item.images[0]?.image_url}
                    alt={item.title}
                    className="h-9 w-9 rounded-[8px] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#20231F]">{item.title}</p>
                    <p className="text-xs text-[#77776F]">
                      {item.brand} · {item.category}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#25352B] text-white'
                    : 'text-[#20231F] hover:bg-[#E9E1D4]/60'
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/sell"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#B97850] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#A36640] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Sell
          </Link>

          <Link
            to="/chat"
            aria-label="Messages"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E6E0] bg-white text-[#20231F] hover:border-[#25352B]"
          >
            <MessageSquare className="h-4 w-4" />
            {unreadMessagesCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#B97850] text-[10px] font-bold text-white">
                {unreadMessagesCount}
              </span>
            )}
          </Link>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="hidden sm:flex relative h-9 w-9 items-center justify-center rounded-full border border-[#E8E6E0] bg-white text-[#20231F] hover:border-[#25352B]"
          >
            <Heart className="h-4 w-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#25352B] text-[10px] font-bold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifs((v) => !v)
                if (!showNotifs && unreadNotifCount > 0) markAllNotificationsRead()
              }}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E6E0] bg-white text-[#20231F] hover:border-[#25352B] cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#B97850] ring-2 ring-white" />
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 top-11 z-50 w-80 rounded-[14px] border border-[#E8E6E0] bg-white p-3 shadow-xl">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="font-heading text-sm font-semibold">Notifications</span>
                  <button
                    type="button"
                    onClick={() => setShowNotifs(false)}
                    className="text-xs text-[#77776F] hover:text-[#20231F] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#77776F]">No notifications yet.</p>
                ) : (
                  <div className="space-y-1.5 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <Link
                        key={n.id}
                        to={n.link || '/'}
                        onClick={() => setShowNotifs(false)}
                        className="block rounded-[10px] p-2.5 hover:bg-[#F8F7F3]"
                      >
                        <p className="text-xs font-semibold text-[#20231F]">{n.title}</p>
                        <p className="mt-0.5 text-xs text-[#77776F]">{n.body}</p>
                        <p className="mt-1 text-[10px] text-[#77776F]">
                          {formatRelativeTime(n.created_at)}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile / Auth */}
          <Link
            to={currentUser ? '/profile' : '/auth'}
            className="flex h-9 items-center gap-2 rounded-full border border-[#E8E6E0] bg-white pl-1.5 pr-3 text-xs font-medium text-[#20231F] hover:border-[#25352B]"
          >
            {currentUser ? (
              <>
                <img
                  src={currentUser.avatar_url}
                  alt={currentUser.name}
                  className="h-6 w-6 rounded-full object-cover"
                />
                <span className="hidden lg:inline max-w-[90px] truncate">
                  {currentUser.name.split(' ')[0]}
                </span>
              </>
            ) : (
              <>
                <UserIcon className="h-4 w-4 ml-1" />
                <span>Sign In</span>
              </>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
