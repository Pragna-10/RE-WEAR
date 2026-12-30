import { Link } from 'react-router-dom'
import { ArrowRight, Leaf } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  CircularFashionGraphic,
  ConditionSealGraphic,
  NegotiationGraphic,
} from '@/components/ui/BrandGraphics'

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-12">
      {/* Hero with Editorial Photography */}
      <section className="overflow-hidden rounded-[18px] border border-[#E8E6E0] bg-[#E9E1D4]/55">
        <div className="grid md:grid-cols-12 items-center">
          <div className="md:col-span-7 p-8 sm:p-12">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#25352B]">
              <Leaf className="h-3.5 w-3.5 text-[#65765A]" />
              About ReWear
            </span>
            <h1 className="mt-4 font-heading text-3xl sm:text-4xl font-bold text-[#20231F]">
              Fashion deserves a second life.
            </h1>
            <p className="mt-3 text-base text-[#20231F]/80 leading-relaxed">
              ReWear is a customer-to-customer (C2C) fashion recommerce marketplace built for India.
              We make buying and selling pre-owned clothing, footwear, bags, watches, and vintage
              pieces as convenient, editorial, and trustworthy as shopping brand new.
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
          </div>
          <div className="md:col-span-5 h-64 md:h-full">
            <img
              src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80"
              alt="Curated pre-loved wardrobe"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="grid sm:grid-cols-3 gap-5">
        <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-3">
          <ConditionSealGraphic />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            Transparent Condition Reports
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            Every item is graded as Like New, Good, or Used with clear notes on fabric, colour
            fading, stitching, and any disclosed defects.
          </p>
        </div>

        <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-3">
          <NegotiationGraphic />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            Structured Negotiation
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            Buyers and sellers communicate directly in-app with clear INR offers, counteroffers, and
            accepted prices linked straight to checkout.
          </p>
        </div>

        <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-3">
          <CircularFashionGraphic />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            Circular Fashion in India
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            Extending the life of quality garments keeps fashion circulating locally across Mumbai,
            Bengaluru, Delhi, and beyond.
          </p>
        </div>
      </section>
    </div>
  )
}
