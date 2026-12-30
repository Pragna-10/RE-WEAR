import { Link } from 'react-router-dom'
import { ArrowRight, Leaf, MessageSquare, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-12">
      {/* Hero */}
      <section className="rounded-[16px] border border-[#E8E6E0] bg-[#E9E1D4]/55 p-8 sm:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#25352B]">
          <Leaf className="h-3.5 w-3.5 text-[#65765A]" />
          About ReWear
        </span>
        <h1 className="mt-4 font-heading text-3xl sm:text-4xl font-bold text-[#20231F]">
          Fashion deserves a second life.
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[#20231F]/80 leading-relaxed">
          ReWear is a customer-to-customer (C2C) fashion recommerce marketplace built for India. We
          make buying and selling pre-owned clothing, footwear, bags, watches, and vintage pieces as
          convenient, editorial, and trustworthy as shopping brand new.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/explore">
            <Button>
              Explore Collection <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/sell">
            <Button variant="outline" className="bg-white">
              Sell an Item
            </Button>
          </Link>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="grid sm:grid-cols-3 gap-5">
        <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-2.5">
          <ShieldCheck className="h-6 w-6 text-[#25352B]" />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            Transparent Condition Reports
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            Every item is graded as Like New, Good, or Used with clear notes on fabric, colour
            fading, stitching, and any disclosed defects.
          </p>
        </div>

        <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-2.5">
          <MessageSquare className="h-6 w-6 text-[#B97850]" />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            Structured Negotiation
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            Buyers and sellers communicate directly in-app with clear INR offers, counteroffers, and
            accepted prices linked straight to checkout.
          </p>
        </div>

        <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-2.5">
          <Sparkles className="h-6 w-6 text-[#65765A]" />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            Smart Seller Assistance
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            Our 5-step listing wizard helps sellers craft editorial descriptions, choose categories,
            and estimate competitive resale pricing in INR.
          </p>
        </div>
      </section>
    </div>
  )
}
