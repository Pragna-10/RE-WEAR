import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StoreProvider } from '@/context/StoreContext'
import { Layout } from '@/components/layout/Layout'

const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage }))
)
const ExplorePage = lazy(() =>
  import('@/pages/ExplorePage').then((m) => ({ default: m.ExplorePage }))
)
const ProductDetailsPage = lazy(() =>
  import('@/pages/ProductDetailsPage').then((m) => ({ default: m.ProductDetailsPage }))
)
const SellPage = lazy(() =>
  import('@/pages/SellPage').then((m) => ({ default: m.SellPage }))
)
const ChatPage = lazy(() =>
  import('@/pages/ChatPage').then((m) => ({ default: m.ChatPage }))
)
const CheckoutPage = lazy(() =>
  import('@/pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
)
const OrdersPage = lazy(() =>
  import('@/pages/OrdersPage').then((m) => ({ default: m.OrdersPage }))
)
const OrderTrackingPage = lazy(() =>
  import('@/pages/OrderTrackingPage').then((m) => ({ default: m.OrderTrackingPage }))
)
const WishlistPage = lazy(() =>
  import('@/pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
)
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
)
const AuthPage = lazy(() =>
  import('@/pages/AuthPage').then((m) => ({ default: m.AuthPage }))
)
const SupportPage = lazy(() =>
  import('@/pages/SupportPage').then((m) => ({ default: m.SupportPage }))
)
const AboutPage = lazy(() =>
  import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage }))
)

const queryClient = new QueryClient()

function PageLoader() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#77776F]">
      Loading...
    </div>
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <BrowserRouter>
          <Layout>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/sell" element={<SellPage />} />
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/checkout/:productId" element={<CheckoutPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/orders/:orderId" element={<OrderTrackingPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/support" element={<SupportPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </StoreProvider>
    </QueryClientProvider>
  )
}

export default App
