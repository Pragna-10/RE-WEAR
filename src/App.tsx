import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StoreProvider } from '@/context/StoreContext'
import { Layout } from '@/components/layout/Layout'
import { HomePage } from '@/pages/HomePage'
import { ExplorePage } from '@/pages/ExplorePage'
import { ProductDetailsPage } from '@/pages/ProductDetailsPage'
import { SellPage } from '@/pages/SellPage'
import { ChatPage } from '@/pages/ChatPage'
import { CheckoutPage } from '@/pages/CheckoutPage'
import { OrdersPage } from '@/pages/OrdersPage'
import { OrderTrackingPage } from '@/pages/OrderTrackingPage'
import { WishlistPage } from '@/pages/WishlistPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { AuthPage } from '@/pages/AuthPage'
import { SupportPage } from '@/pages/SupportPage'
import { AboutPage } from '@/pages/AboutPage'

const queryClient = new QueryClient()

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <BrowserRouter>
          <Layout>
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
          </Layout>
        </BrowserRouter>
      </StoreProvider>
    </QueryClientProvider>
  )
}

export default App
