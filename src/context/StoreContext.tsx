import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  DEMO_CONVERSATIONS,
  DEMO_MESSAGES,
  DEMO_OFFERS,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
  DEMO_REVIEWS,
  DEMO_USERS,
} from '@/data/seed'
import { advanceOrderTracking, applyOfferAction } from '@/lib/commerce'
import { generateId } from '@/lib/utils'
import { isSupabaseConfigured, supabase } from '@/services/supabaseClient'
import {
  createSupabaseProduct,
  fetchSupabaseProducts,
  fetchSupabaseUserProfile,
  signInWithSupabase,
  signOutSupabase,
  signUpWithSupabase,
  updateSupabaseProductStatus,
} from '@/services/supabaseService'
import type {
  Address,
  AppNotification,
  Conversation,
  Message,
  Offer,
  Order,
  OrderStatus,
  Product,
  ProductStatus,
  Review,
  SafetyReport,
  User,
} from '@/types'

const STORAGE_KEY = 'rewear_marketplace_state_v1'

interface ToastItem {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

interface StoreState {
  users: User[]
  currentUserId: string | null
  products: Product[]
  wishlists: Record<string, string[]> // userId -> productId[]
  recentlyViewed: string[] // productId[]
  conversations: Conversation[]
  messages: Message[]
  offers: Offer[]
  orders: Order[]
  reviews: Review[]
  reports: SafetyReport[]
  blockedUsers: Record<string, string[]> // blockerId -> blockedId[]
  notifications: AppNotification[]
  selectedLocation: string
  localPasswords?: Record<string, string>
}

function getInitialState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as StoreState
      if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
        return parsed
      }
    }
  } catch {
    // ignore corrupted local storage
  }

  return {
    users: DEMO_USERS,
    currentUserId: 'buyer_aarav', // Default demo session for immediate exploration
    products: DEMO_PRODUCTS,
    wishlists: {
      buyer_aarav: ['prod_1', 'prod_3', 'prod_5'],
      buyer_riya: ['prod_1', 'prod_6', 'prod_15'],
    },
    recentlyViewed: ['prod_1', 'prod_2', 'prod_3'],
    conversations: DEMO_CONVERSATIONS,
    messages: DEMO_MESSAGES,
    offers: DEMO_OFFERS,
    orders: DEMO_ORDERS,
    reviews: DEMO_REVIEWS,
    reports: [],
    blockedUsers: {},
    notifications: [
      {
        id: 'notif_1',
        title: 'Offer accepted',
        body: "Kabir accepted your ₹2,200 offer on Levi's 501 Vintage Wash Denim.",
        link: '/chat?conv=conv_1',
        read: false,
        created_at: new Date(Date.now() - 3600 * 1000).toISOString(),
      },
      {
        id: 'notif_2',
        title: 'Order out for delivery',
        body: 'Order #RW-10440 is out for delivery in Indiranagar, Bengaluru.',
        link: '/orders/RW-10440',
        read: false,
        created_at: new Date(Date.now() - 7200 * 1000).toISOString(),
      },
    ],
    selectedLocation: 'All India',
  }
}

interface StoreContextValue {
  users: User[]
  currentUser: User | null
  products: Product[]
  wishlistIds: string[]
  recentlyViewedIds: string[]
  conversations: Conversation[]
  messages: Message[]
  offers: Offer[]
  orders: Order[]
  reviews: Review[]
  notifications: AppNotification[]
  selectedLocation: string
  toasts: ToastItem[]

  setSelectedLocation: (loc: string) => void
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void
  dismissToast: (id: string) => void

  // Auth
  loginDemoUser: (userId: string) => void
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  registerUser: (data: {
    name: string
    email: string
    password: string
    city: string
    role: User['role']
  }) => Promise<{ ok: boolean; error?: string; user?: User }>
  logout: () => Promise<void>
  updateCurrentUser: (patch: Partial<User>) => void
  addSavedAddress: (addr: Omit<Address, 'id'>) => void

  // Products & Wishlist
  getUserById: (id: string) => User | undefined
  getProductById: (id: string) => Product | undefined
  addProduct: (product: Omit<Product, 'id' | 'created_at' | 'views_count'>) => Product
  updateProductStatus: (productId: string, status: ProductStatus) => void
  incrementProductViews: (productId: string) => void
  toggleWishlist: (productId: string) => void
  isWishlisted: (productId: string) => boolean
  recordRecentlyViewed: (productId: string) => void

  // Chat & Offers
  getOrCreateConversation: (productId: string, sellerId: string) => Conversation | null
  sendMessage: (conversationId: string, text: string, offerId?: string) => void
  markConversationRead: (conversationId: string) => void
  createOffer: (conversationId: string, productId: string, sellerId: string, amount: number) => Offer | null
  respondToOffer: (
    offerId: string,
    conversationId: string,
    action: 'accept' | 'reject' | 'counter',
    counterAmount?: number
  ) => void

  // Orders & Reviews
  placeOrder: (params: {
    productId: string
    amount: number
    shippingFee: number
    paymentMethod: string
    shippingAddress: Address
  }) => Order | null
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus, description: string) => void
  addReview: (orderId: string, sellerId: string, rating: number, review: string) => void

  // Trust & Safety
  submitReport: (
    targetType: SafetyReport['target_type'],
    targetId: string,
    reason: string,
    details?: string
  ) => void
  blockUser: (targetUserId: string) => void
  isUserBlocked: (targetUserId: string) => boolean
  markAllNotificationsRead: () => void
  resetDemoData: () => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(getInitialState)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota errors
    }
  }, [state])

  // Sync with Supabase when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    let active = true

    const hydrate = async () => {
      const [{ data: sessionData }, remoteProducts] = await Promise.all([
        supabase!.auth.getSession(),
        fetchSupabaseProducts(),
      ])
      if (!active) return

      if (remoteProducts && remoteProducts.length > 0) {
        setState((prev) => ({ ...prev, products: remoteProducts }))
      }

      const authUser = sessionData.session?.user
      if (authUser) {
        const profile = await fetchSupabaseUserProfile(authUser.id, authUser.email || '')
        if (profile && active) {
          setState((prev) => ({
            ...prev,
            users: prev.users.some((u) => u.id === profile.id)
              ? prev.users.map((u) => (u.id === profile.id ? profile : u))
              : [profile, ...prev.users],
            currentUserId: profile.id,
          }))
        }
      }
    }

    hydrate()

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return
      if (!session?.user) {
        setState((prev) => ({ ...prev, currentUserId: null }))
        return
      }
      const profile = await fetchSupabaseUserProfile(session.user.id, session.user.email || '')
      if (profile && active) {
        setState((prev) => ({
          ...prev,
          users: prev.users.some((u) => u.id === profile.id)
            ? prev.users.map((u) => (u.id === profile.id ? profile : u))
            : [profile, ...prev.users],
          currentUserId: profile.id,
        }))
      }
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = generateId('toast')
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3400)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? null
  const wishlistIds = currentUser ? state.wishlists[currentUser.id] ?? [] : []

  const setSelectedLocation = useCallback((loc: string) => {
    setState((prev) => ({ ...prev, selectedLocation: loc }))
  }, [])

  const loginDemoUser = useCallback(
    (userId: string) => {
      setState((prev) => ({ ...prev, currentUserId: userId }))
      const user = state.users.find((u) => u.id === userId)
      if (user) showToast(`Signed in as ${user.name} (Demo)`, 'info')
    },
    [state.users, showToast]
  )

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (isSupabaseConfigured) {
        const { user, error } = await signInWithSupabase(email, password)
        if (error || !user) {
          return { ok: false, error: error || 'Invalid email or password.' }
        }
        setState((prev) => ({
          ...prev,
          users: prev.users.some((u) => u.id === user.id)
            ? prev.users
            : [user, ...prev.users],
          currentUserId: user.id,
        }))
        showToast(`Welcome back, ${user.name}!`)
        return { ok: true }
      }

      const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
      if (!found) {
        return {
          ok: false,
          error: 'No account found with that email. Try a Demo account or register.',
        }
      }
      const expectedPassword = state.localPasswords?.[found.id] ?? (found.is_demo ? 'demo1234' : '')
      if (!password || password !== expectedPassword) {
        return {
          ok: false,
          error: found.is_demo
            ? 'Incorrect password. Demo accounts use "demo1234" or 1-Click Demo Sign-In below.'
            : 'Incorrect password.',
        }
      }
      setState((prev) => ({ ...prev, currentUserId: found.id }))
      showToast(`Welcome back, ${found.name}!`)
      return { ok: true }
    },
    [state.users, state.localPasswords, showToast]
  )

  const registerUser = useCallback(
    async (data: {
      name: string
      email: string
      password: string
      city: string
      role: User['role']
    }): Promise<{ ok: boolean; error?: string; user?: User }> => {
      if (isSupabaseConfigured) {
        const { user, error } = await signUpWithSupabase(data)
        if (error || !user) {
          return { ok: false, error: error || 'Could not create account.' }
        }
        setState((prev) => ({
          ...prev,
          users: [user, ...prev.users],
          currentUserId: user.id,
        }))
        showToast(`Welcome to ReWear, ${user.name}!`)
        return { ok: true, user }
      }

      const exists = state.users.some(
        (u) => u.email.toLowerCase() === data.email.trim().toLowerCase()
      )
      if (exists) {
        return { ok: false, error: 'An account with this email already exists.' }
      }

      const newUser: User = {
        id: generateId('user'),
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=25352B&color=fff`,
        role: data.role,
        city: data.city,
        bio: 'New ReWear community member.',
        is_verified: false,
        is_demo: false,
        rating: 5.0,
        completed_sales: 0,
        response_time: 'New member',
        saved_addresses: [],
        created_at: new Date().toISOString(),
      }
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
        localPasswords: {
          ...(prev.localPasswords ?? {}),
          [newUser.id]: data.password,
        },
      }))
      showToast(`Welcome to ReWear, ${newUser.name}!`)
      return { ok: true, user: newUser }
    },
    [state.users, showToast]
  )

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) {
      await signOutSupabase()
    }
    setState((prev) => ({ ...prev, currentUserId: null }))
    showToast('Signed out', 'info')
  }, [showToast])

  const updateCurrentUser = useCallback(
    (patch: Partial<User>) => {
      if (!state.currentUserId) return
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...patch } : u)),
      }))
      showToast('Profile updated')
    },
    [state.currentUserId, showToast]
  )

  const addSavedAddress = useCallback(
    (addr: Omit<Address, 'id'>) => {
      if (!state.currentUserId) return
      const newAddr: Address = { ...addr, id: generateId('addr') }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === prev.currentUserId
            ? { ...u, saved_addresses: [...(u.saved_addresses ?? []), newAddr] }
            : u
        ),
      }))
      showToast('Address saved')
    },
    [state.currentUserId, showToast]
  )

  const getUserById = useCallback(
    (id: string) => state.users.find((u) => u.id === id),
    [state.users]
  )

  const getProductById = useCallback(
    (id: string) => state.products.find((p) => p.id === id),
    [state.products]
  )

  const addProduct = useCallback(
    (productInput: Omit<Product, 'id' | 'created_at' | 'views_count'>) => {
      const id = generateId('prod')
      const newProduct: Product = {
        ...productInput,
        id,
        views_count: 1,
        created_at: new Date().toISOString(),
        images: productInput.images.map((img, idx) => ({
          ...img,
          product_id: id,
          display_order: idx,
        })),
        condition_report: {
          ...productInput.condition_report,
          product_id: id,
        },
      }
      setState((prev) => ({
        ...prev,
        products: [newProduct, ...prev.products],
      }))
      if (isSupabaseConfigured) {
        void createSupabaseProduct(productInput)
      }
      showToast(
        newProduct.status === 'draft' ? 'Listing saved as draft' : 'Listing published to ReWear!'
      )
      return newProduct
    },
    [showToast]
  )

  const updateProductStatus = useCallback(
    (productId: string, status: ProductStatus) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, status } : p)),
      }))
      if (isSupabaseConfigured) {
        void updateSupabaseProductStatus(productId, status)
      }
      showToast(`Listing marked as ${status}`)
    },
    [showToast]
  )

  const incrementProductViews = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, views_count: p.views_count + 1 } : p
      ),
    }))
  }, [])

  const toggleWishlist = useCallback(
    (productId: string) => {
      if (!state.currentUserId) {
        showToast('Please sign in to save items to your wishlist', 'info')
        return
      }
      const userId = state.currentUserId
      const existing = state.wishlists[userId] ?? []
      const exists = existing.includes(productId)
      setState((prev) => ({
        ...prev,
        wishlists: {
          ...prev.wishlists,
          [userId]: exists ? existing.filter((id) => id !== productId) : [productId, ...existing],
        },
      }))
      showToast(exists ? 'Removed from Saved' : 'Saved to Wishlist')
    },
    [state.currentUserId, state.wishlists, showToast]
  )

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  )

  const recordRecentlyViewed = useCallback((productId: string) => {
    setState((prev) => {
      const filtered = prev.recentlyViewed.filter((id) => id !== productId)
      return {
        ...prev,
        recentlyViewed: [productId, ...filtered].slice(0, 8),
      }
    })
  }, [])

  const getOrCreateConversation = useCallback(
    (productId: string, sellerId: string) => {
      if (!state.currentUserId) {
        showToast('Please sign in to message sellers', 'info')
        return null
      }
      const buyerId = state.currentUserId
      const existing = state.conversations.find(
        (c) => c.product_id === productId && c.buyer_id === buyerId && c.seller_id === sellerId
      )
      if (existing) return existing

      const newConv: Conversation = {
        id: generateId('conv'),
        buyer_id: buyerId,
        seller_id: sellerId,
        product_id: productId,
        created_at: new Date().toISOString(),
      }
      setState((prev) => ({
        ...prev,
        conversations: [newConv, ...prev.conversations],
      }))
      return newConv
    },
    [state.currentUserId, state.conversations, showToast]
  )

  const sendMessage = useCallback(
    (conversationId: string, text: string, offerId?: string) => {
      if (!state.currentUserId || !text.trim()) return
      const newMsg: Message = {
        id: generateId('msg'),
        conversation_id: conversationId,
        sender_id: state.currentUserId,
        message: text.trim(),
        offer_id: offerId,
        created_at: new Date().toISOString(),
        read_at: null,
      }
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, newMsg],
      }))
    },
    [state.currentUserId]
  )

  const markConversationRead = useCallback(
    (conversationId: string) => {
      if (!state.currentUserId) return
      const nowIso = new Date().toISOString()
      setState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m.conversation_id === conversationId &&
          m.sender_id !== prev.currentUserId &&
          !m.read_at
            ? { ...m, read_at: nowIso }
            : m
        ),
      }))
    },
    [state.currentUserId]
  )

  const createOffer = useCallback(
    (conversationId: string, productId: string, sellerId: string, amount: number) => {
      if (!state.currentUserId) return null
      const newOffer: Offer = {
        id: generateId('offer'),
        product_id: productId,
        buyer_id: state.currentUserId,
        seller_id: sellerId,
        amount,
        last_actor_id: state.currentUserId,
        status: 'pending',
        created_at: new Date().toISOString(),
      }
      const newMsg: Message = {
        id: generateId('msg'),
        conversation_id: conversationId,
        sender_id: state.currentUserId,
        message: `Sent an offer of ₹${amount.toLocaleString('en-IN')}`,
        offer_id: newOffer.id,
        created_at: new Date().toISOString(),
        read_at: null,
      }
      setState((prev) => ({
        ...prev,
        offers: [newOffer, ...prev.offers],
        messages: [...prev.messages, newMsg],
      }))
      showToast(`Offer of ₹${amount.toLocaleString('en-IN')} sent`)
      return newOffer
    },
    [state.currentUserId, showToast]
  )

  const respondToOffer = useCallback(
    (
      offerId: string,
      conversationId: string,
      action: 'accept' | 'reject' | 'counter',
      counterAmount?: number
    ) => {
      if (!state.currentUserId) return
      const actorId = state.currentUserId
      const target = state.offers.find((o) => o.id === offerId)
      if (!target) return

      const result = applyOfferAction(target, actorId, action, counterAmount)
      if (!result.ok || !result.offer || !result.messageText) {
        showToast(result.error || 'Could not update offer', 'error')
        return
      }

      const newMsg: Message = {
        id: generateId('msg'),
        conversation_id: conversationId,
        sender_id: actorId,
        message: result.messageText,
        offer_id: offerId,
        created_at: new Date().toISOString(),
        read_at: null,
      }

      setState((prev) => ({
        ...prev,
        offers: prev.offers.map((o) => (o.id === offerId ? result.offer! : o)),
        messages: [...prev.messages, newMsg],
      }))
      showToast(
        action === 'accept'
          ? 'Offer accepted!'
          : action === 'reject'
            ? 'Offer declined'
            : 'Counteroffer sent'
      )
    },
    [state.currentUserId, state.offers, showToast]
  )

  const placeOrder = useCallback(
    (params: {
      productId: string
      amount: number
      shippingFee: number
      paymentMethod: string
      shippingAddress: Address
    }) => {
      if (!state.currentUserId) return null
      const product = state.products.find((p) => p.id === params.productId)
      if (!product) return null
      if (product.seller_id === state.currentUserId) {
        showToast('You cannot purchase your own listing.', 'error')
        return null
      }
      if (product.status !== 'active') {
        showToast('This listing is no longer available.', 'error')
        return null
      }

      const orderId = `RW-${Math.floor(10500 + Math.random() * 89000)}`
      const nowIso = new Date().toISOString()
      const newOrder: Order = {
        id: orderId,
        buyer_id: state.currentUserId,
        seller_id: product.seller_id,
        product_id: product.id,
        total_amount: params.amount + params.shippingFee,
        shipping_fee: params.shippingFee,
        payment_status: 'demo_paid',
        payment_method: `${params.paymentMethod} (Demo Simulation)`,
        order_status: 'confirmed',
        shipping_address: params.shippingAddress,
        tracking_reference: `DLV-${Math.floor(1000000 + Math.random() * 8999999)}IN`,
        delivery_estimate: 'Estimated 3–5 business days',
        created_at: nowIso,
        tracking: [
          {
            id: generateId('trk'),
            order_id: orderId,
            status: 'confirmed',
            description: 'Order confirmed & demo payment recorded.',
            timestamp: nowIso,
          },
        ],
      }

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        products: prev.products.map((p) =>
          p.id === product.id ? { ...p, status: 'sold' as const } : p
        ),
        notifications: [
          {
            id: generateId('notif'),
            title: `Order ${orderId} confirmed`,
            body: `Your demo order for ${product.title} has been placed.`,
            link: `/orders/${orderId}`,
            read: false,
            created_at: nowIso,
          },
          ...prev.notifications,
        ],
      }))
      showToast(`Order ${orderId} placed successfully!`)
      return newOrder
    },
    [state.currentUserId, state.products, showToast]
  )

  const advanceOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus, description: string) => {
      const target = state.orders.find((o) => o.id === orderId)
      if (!target) return
      const res = advanceOrderTracking(target, nextStatus, description)
      if (!res.ok || !res.order) {
        showToast(res.error || 'Invalid order status transition', 'error')
        return
      }
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? res.order! : o)),
      }))
      showToast(`Order ${orderId} updated to ${nextStatus.replace(/_/g, ' ')}`)
    },
    [state.orders, showToast]
  )

  const addReview = useCallback(
    (orderId: string, sellerId: string, rating: number, review: string) => {
      if (!state.currentUserId) return
      const newRev: Review = {
        id: generateId('rev'),
        order_id: orderId,
        buyer_id: state.currentUserId,
        seller_id: sellerId,
        rating,
        review: review.trim(),
        created_at: new Date().toISOString(),
      }
      setState((prev) => ({
        ...prev,
        reviews: [newRev, ...prev.reviews],
      }))
      showToast('Thank you for your review!')
    },
    [state.currentUserId, showToast]
  )

  const submitReport = useCallback(
    (
      targetType: SafetyReport['target_type'],
      targetId: string,
      reason: string,
      details?: string
    ) => {
      const report: SafetyReport = {
        id: generateId('rep'),
        reporter_id: state.currentUserId ?? 'anonymous',
        target_type: targetType,
        target_id: targetId,
        reason,
        details,
        created_at: new Date().toISOString(),
      }
      setState((prev) => ({
        ...prev,
        reports: [report, ...prev.reports],
      }))
      showToast('Report submitted. Our Trust & Safety team will review it.')
    },
    [state.currentUserId, showToast]
  )

  const blockUser = useCallback(
    (targetUserId: string) => {
      if (!state.currentUserId) return
      const uid = state.currentUserId
      setState((prev) => {
        const current = prev.blockedUsers[uid] ?? []
        if (current.includes(targetUserId)) return prev
        return {
          ...prev,
          blockedUsers: {
            ...prev.blockedUsers,
            [uid]: [...current, targetUserId],
          },
        }
      })
      showToast('User blocked. You will no longer see their messages.')
    },
    [state.currentUserId, showToast]
  )

  const isUserBlocked = useCallback(
    (targetUserId: string) => {
      if (!state.currentUserId) return false
      return (state.blockedUsers[state.currentUserId] ?? []).includes(targetUserId)
    },
    [state.currentUserId, state.blockedUsers]
  )

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }))
  }, [])

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setState(getInitialState())
    showToast('Demo data reset to defaults', 'info')
  }, [showToast])

  return (
    <StoreContext.Provider
      value={{
        users: state.users,
        currentUser,
        products: state.products,
        wishlistIds,
        recentlyViewedIds: state.recentlyViewed,
        conversations: state.conversations,
        messages: state.messages,
        offers: state.offers,
        orders: state.orders,
        reviews: state.reviews,
        notifications: state.notifications,
        selectedLocation: state.selectedLocation,
        toasts,
        setSelectedLocation,
        showToast,
        dismissToast,
        loginDemoUser,
        loginWithEmail,
        registerUser,
        logout,
        updateCurrentUser,
        addSavedAddress,
        getUserById,
        getProductById,
        addProduct,
        updateProductStatus,
        incrementProductViews,
        toggleWishlist,
        isWishlisted,
        recordRecentlyViewed,
        getOrCreateConversation,
        sendMessage,
        markConversationRead,
        createOffer,
        respondToOffer,
        placeOrder,
        advanceOrderStatus,
        addReview,
        submitReport,
        blockUser,
        isUserBlocked,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
