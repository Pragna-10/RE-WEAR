import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Ban,
  Check,
  Flag,
  IndianRupee,
  MessageSquare,
  Send,
  ShoppingBag,
  X,
} from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { formatINR, formatRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { SafetyModal } from '@/components/product/SafetyModal'

export function ChatPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const {
    currentUser,
    conversations,
    messages,
    offers,
    getProductById,
    getUserById,
    sendMessage,
    markConversationRead,
    createOffer,
    respondToOffer,
    blockUser,
    isUserBlocked,
  } = useStore()

  const myConversations = useMemo(() => {
    if (!currentUser) return []
    return conversations.filter((c) => {
      const isParticipant = c.buyer_id === currentUser.id || c.seller_id === currentUser.id
      if (!isParticipant) return false
      const otherId = c.buyer_id === currentUser.id ? c.seller_id : c.buyer_id
      return !isUserBlocked(otherId)
    })
  }, [conversations, currentUser, isUserBlocked])

  const selectedConvId = searchParams.get('conv') || myConversations[0]?.id || ''
  const selectedConv = myConversations.find((c) => c.id === selectedConvId)

  const [messageText, setMessageText] = useState('')
  const [offerInput, setOfferInput] = useState('')
  const [showOfferBox, setShowOfferBox] = useState(false)
  const [counterOfferId, setCounterOfferId] = useState<string | null>(null)
  const [counterAmount, setCounterAmount] = useState('')
  const [reportOpen, setReportOpen] = useState(false)

  useEffect(() => {
    if (selectedConv) {
      markConversationRead(selectedConv.id)
    }
  }, [selectedConv, markConversationRead])

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#20231F]">Sign in to view messages</h1>
        <p className="mt-2 text-sm text-[#77776F]">
          Chat directly with sellers and negotiate prices in INR.
        </p>
        <Button className="mt-6" onClick={() => navigate('/auth')}>
          Sign In
        </Button>
      </div>
    )
  }

  const convMessages = selectedConv
    ? messages.filter((m) => m.conversation_id === selectedConv.id)
    : []

  const product = selectedConv ? getProductById(selectedConv.product_id) : undefined
  const otherUserId = selectedConv
    ? selectedConv.buyer_id === currentUser.id
      ? selectedConv.seller_id
      : selectedConv.buyer_id
    : ''
  const otherUser = otherUserId ? getUserById(otherUserId) : undefined

  const activeOffer = selectedConv
    ? offers.find(
        (o) =>
          o.product_id === selectedConv.product_id &&
          o.buyer_id === selectedConv.buyer_id &&
          o.seller_id === selectedConv.seller_id
      )
    : undefined

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedConv || !messageText.trim()) return
    sendMessage(selectedConv.id, messageText)
    setMessageText('')
  }

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedConv || !product) return
    const amt = Number(offerInput)
    if (!amt || amt < 100) return
    createOffer(selectedConv.id, product.id, selectedConv.seller_id, amt)
    setOfferInput('')
    setShowOfferBox(false)
  }

  const handleCounterSubmit = (offerId: string) => {
    if (!selectedConv) return
    const amt = Number(counterAmount)
    if (!amt || amt < 100) return
    respondToOffer(offerId, selectedConv.id, 'counter', amt)
    setCounterOfferId(null)
    setCounterAmount('')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20231F]">
            Messages &amp; Negotiation
          </h1>
          <p className="text-xs text-[#77776F]">
            Local Demo Messaging · Offers link directly to checkout when accepted
          </p>
        </div>
      </div>

      {myConversations.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-6 w-6" />}
          title="No conversations yet"
          description="Browse items on Explore and tap Chat / Offer to start negotiating with a seller."
          actionLabel="Explore Listings"
          onAction={() => navigate('/explore')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[16px] border border-[#E8E6E0] bg-white min-h-[580px]">
          {/* Conversation List */}
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E8E6E0] overflow-y-auto max-h-[300px] lg:max-h-[650px]">
            {myConversations.map((conv) => {
              const prod = getProductById(conv.product_id)
              const peerId = conv.buyer_id === currentUser.id ? conv.seller_id : conv.buyer_id
              const peer = getUserById(peerId)
              const convMsgs = messages.filter((m) => m.conversation_id === conv.id)
              const lastMsg = convMsgs[convMsgs.length - 1]
              const unread = convMsgs.some(
                (m) => m.sender_id !== currentUser.id && !m.read_at
              )
              const isSelected = conv.id === selectedConv?.id

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setSearchParams({ conv: conv.id })}
                  className={`flex w-full items-center gap-3 border-b border-[#F0EFEA] p-4 text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#E9E1D4]/45' : 'hover:bg-[#F8F7F3]'
                  }`}
                >
                  <img
                    src={prod?.images[0]?.image_url}
                    alt={prod?.title || 'Product'}
                    className="h-12 w-12 rounded-[10px] object-cover shrink-0 border border-[#E8E6E0]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-heading text-sm font-semibold text-[#20231F]">
                        {peer?.name || 'Member'}
                      </p>
                      {lastMsg && (
                        <span className="text-[10px] text-[#77776F] shrink-0">
                          {formatRelativeTime(lastMsg.created_at)}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs font-medium text-[#65765A]">
                      {prod?.title}
                    </p>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-[#77776F]">
                        {lastMsg?.message || 'Start a conversation'}
                      </p>
                      {unread && (
                        <span className="h-2 w-2 rounded-full bg-[#B97850] shrink-0" />
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
          </aside>

          {/* Active Chat Thread */}
          <section className="lg:col-span-8 flex flex-col">
            {selectedConv && product && otherUser ? (
              <>
                {/* Thread Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E6E0] px-5 py-3.5 bg-[#F8F7F3]/70">
                  <Link
                    to={`/product/${product.id}`}
                    className="flex items-center gap-3 hover:opacity-85"
                  >
                    <img
                      src={product.images[0]?.image_url}
                      alt={product.title}
                      className="h-11 w-11 rounded-[10px] object-cover border border-[#E8E6E0]"
                    />
                    <div>
                      <p className="font-heading text-sm font-bold text-[#20231F]">
                        {product.title}
                      </p>
                      <p className="text-xs text-[#77776F]">
                        Listed at {formatINR(product.price)} · Chatting with {otherUser.name}
                      </p>
                    </div>
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReportOpen(true)}
                      className="rounded-[8px] border border-[#E8E6E0] bg-white px-2.5 py-1.5 text-xs text-[#77776F] hover:text-[#9E3B33] cursor-pointer inline-flex items-center gap-1"
                    >
                      <Flag className="h-3.5 w-3.5" /> Report
                    </button>
                    <button
                      type="button"
                      onClick={() => blockUser(otherUser.id)}
                      className="rounded-[8px] border border-[#E8E6E0] bg-white px-2.5 py-1.5 text-xs text-[#77776F] hover:text-[#9E3B33] cursor-pointer inline-flex items-center gap-1"
                    >
                      <Ban className="h-3.5 w-3.5" /> Block
                    </button>
                  </div>
                </div>

                {/* Active Offer Bar */}
                {activeOffer && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E6E0] bg-[#E9E1D4]/45 px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Badge
                        variant={
                          activeOffer.status === 'accepted'
                            ? 'forest'
                            : activeOffer.status === 'rejected'
                              ? 'terracotta'
                              : 'beige'
                        }
                      >
                        Offer {activeOffer.status.toUpperCase()}
                      </Badge>
                      <span className="font-heading text-sm font-bold text-[#20231F]">
                        {formatINR(activeOffer.amount)}
                      </span>
                      <span className="text-xs text-[#77776F]">
                        (Listed {formatINR(product.price)})
                      </span>
                    </div>

                    {/* Action buttons for the recipient of the latest offer/counter */}
                    <div className="flex flex-wrap items-center gap-2">
                      {(activeOffer.status === 'pending' || activeOffer.status === 'countered') &&
                        activeOffer.last_actor_id !== currentUser.id && (
                          <>
                            <Button
                              size="sm"
                              onClick={() =>
                                respondToOffer(activeOffer.id, selectedConv.id, 'accept')
                              }
                            >
                              <Check className="h-3.5 w-3.5" /> Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setCounterOfferId(activeOffer.id)
                                setCounterAmount(String(activeOffer.amount + 200))
                              }}
                            >
                              Counter
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                respondToOffer(activeOffer.id, selectedConv.id, 'reject')
                              }
                            >
                              <X className="h-3.5 w-3.5" /> Decline
                            </Button>
                          </>
                        )}

                      {activeOffer.status === 'accepted' &&
                        currentUser.id === activeOffer.buyer_id &&
                        product.status === 'active' && (
                          <Button
                            size="sm"
                            onClick={() =>
                              navigate(`/checkout/${product.id}?offerId=${activeOffer.id}`)
                            }
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            Proceed to Checkout ({formatINR(activeOffer.amount)})
                          </Button>
                        )}
                    </div>
                  </div>
                )}

                {/* Counteroffer inline input */}
                {counterOfferId && (
                  <div className="flex items-center gap-2 border-b border-[#E8E6E0] bg-[#F8F7F3] px-5 py-2.5">
                    <span className="text-xs font-medium text-[#20231F]">Counter amount (₹):</span>
                    <input
                      type="number"
                      value={counterAmount}
                      onChange={(e) => setCounterAmount(e.target.value)}
                      className="h-8 w-28 rounded-[8px] border border-[#E8E6E0] bg-white px-2.5 text-xs font-bold"
                    />
                    <Button size="sm" onClick={() => handleCounterSubmit(counterOfferId)}>
                      Send Counter
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setCounterOfferId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}

                {/* Messages */}
                <div className="flex-1 space-y-3 overflow-y-auto p-5 max-h-[380px]">
                  {convMessages.map((msg) => {
                    const isMine = msg.sender_id === currentUser.id
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-[14px] px-4 py-2.5 text-sm leading-relaxed ${
                            isMine
                              ? 'bg-[#25352B] text-white rounded-br-sm'
                              : 'bg-[#F8F7F3] border border-[#E8E6E0] text-[#20231F] rounded-bl-sm'
                          }`}
                        >
                          {msg.message}
                        </div>
                        <span className="mt-1 text-[10px] text-[#77776F]">
                          {formatRelativeTime(msg.created_at)}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {/* Offer Box */}
                {showOfferBox && (
                  <form
                    onSubmit={handleCreateOffer}
                    className="flex items-center gap-2 border-t border-[#E8E6E0] bg-[#F8F7F3] px-5 py-3"
                  >
                    <IndianRupee className="h-4 w-4 text-[#25352B]" />
                    <input
                      type="number"
                      min={100}
                      max={product.price}
                      value={offerInput}
                      onChange={(e) => setOfferInput(e.target.value)}
                      placeholder={`Enter offer (e.g. ${Math.round(product.price * 0.85)})`}
                      className="h-9 flex-1 rounded-[10px] border border-[#E8E6E0] bg-white px-3 text-sm focus:border-[#25352B] focus:outline-none"
                    />
                    <Button type="submit" size="sm">
                      Send Offer
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowOfferBox(false)}
                    >
                      Cancel
                    </Button>
                  </form>
                )}

                {/* Input Bar */}
                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2 border-t border-[#E8E6E0] p-4"
                >
                  {selectedConv.buyer_id === currentUser.id && product.status === 'active' && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowOfferBox((v) => !v)}
                    >
                      Make Offer
                    </Button>
                  )}
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Write a message..."
                    className="h-10 flex-1 rounded-full border border-[#E8E6E0] bg-[#F8F7F3] px-4 text-sm focus:border-[#25352B] focus:bg-white focus:outline-none"
                  />
                  <Button type="submit" size="sm" className="rounded-full px-4">
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-[#77776F]">
                Select a conversation to view messages.
              </div>
            )}
          </section>
        </div>
      )}

      {selectedConv && otherUser && (
        <SafetyModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType="conversation"
          targetId={selectedConv.id}
          targetLabel={`Chat with ${otherUser.name}`}
          allowBlockUserId={otherUser.id}
          allowBlockUserName={otherUser.name}
        />
      )}
    </div>
  )
}
