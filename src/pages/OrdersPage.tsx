import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package, ArrowRight } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { formatDateTime, formatINR } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'

export function OrdersPage() {
  const navigate = useNavigate()
  const { currentUser, orders, getProductById } = useStore()
  const [tab, setTab] = useState<'buying' | 'selling'>('buying')

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold">Sign in to view orders</h1>
        <Button className="mt-5" onClick={() => navigate('/auth')}>
          Sign In
        </Button>
      </div>
    )
  }

  const buyingOrders = orders.filter((o) => o.buyer_id === currentUser.id)
  const sellingOrders = orders.filter((o) => o.seller_id === currentUser.id)
  const list = tab === 'buying' ? buyingOrders : sellingOrders

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#20231F]">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-[#77776F]">
            Track deliveries, manage shipments, and review completed purchases.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[#E8E6E0] bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('buying')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer ${
              tab === 'buying' ? 'bg-[#25352B] text-white' : 'text-[#77776F]'
            }`}
          >
            Purchases ({buyingOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('selling')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer ${
              tab === 'selling' ? 'bg-[#25352B] text-white' : 'text-[#77776F]'
            }`}
          >
            Sales ({sellingOrders.length})
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title={tab === 'buying' ? 'No purchases yet' : 'No sales orders yet'}
          description="When you buy or sell an item on ReWear, its live tracking timeline appears here."
          actionLabel="Explore Collection"
          onAction={() => navigate('/explore')}
        />
      ) : (
        <div className="space-y-4">
          {list.map((order) => {
            const product = getProductById(order.product_id)
            return (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[14px] border border-[#E8E6E0] bg-white p-5 hover:border-[#25352B] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product?.images[0]?.image_url}
                    alt={product?.title || 'Order item'}
                    className="h-20 w-16 rounded-[10px] object-cover border border-[#E8E6E0]"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-xs font-bold text-[#65765A]">
                        #{order.id}
                      </span>
                      <Badge variant={order.order_status === 'delivered' ? 'forest' : 'beige'}>
                        {order.order_status.replace(/_/g, ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <h3 className="mt-1 font-heading text-base font-bold text-[#20231F]">
                      {product?.title || 'Pre-loved Item'}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#77776F]">
                      Ordered {formatDateTime(order.created_at)} · {order.delivery_estimate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2">
                  <span className="font-heading text-lg font-bold text-[#20231F]">
                    {formatINR(order.total_amount)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#25352B]">
                    Track Order <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
