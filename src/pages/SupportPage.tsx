import { ShieldCheck, MessageSquareWarning, HelpCircle, Scale } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function SupportPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-[#20231F]">
          Help, Trust &amp; Safety
        </h1>
        <p className="mt-2 text-sm text-[#77776F]">
          Everything you need to know about buying, selling, condition grades, and dispute
          assistance on ReWear.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div id="safety" className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-2">
          <ShieldCheck className="h-6 w-6 text-[#25352B]" />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            Condition Transparency
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            Every listing is graded as Like New, Good, or Used with required disclosures for fabric,
            colour fading, stitching, and visible defects.
          </p>
        </div>

        <div id="disputes" className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-2">
          <Scale className="h-6 w-6 text-[#B97850]" />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            48-Hour Dispute Assistance
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            If an item arrives with undisclosed damage or differs from the condition report, use
            &ldquo;Report an Issue&rdquo; on your order tracking page within 48 hours of delivery.
          </p>
        </div>

        <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-2">
          <MessageSquareWarning className="h-6 w-6 text-[#25352B]" />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            Safe Communication
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            Keep all negotiations, offers, and shipping updates inside ReWear Chat. You can report
            suspicious conversations or block any user with one tap.
          </p>
        </div>

        <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 space-y-2">
          <HelpCircle className="h-6 w-6 text-[#65765A]" />
          <h2 className="font-heading text-lg font-bold text-[#20231F]">
            Demo Environment Notice
          </h2>
          <p className="text-sm text-[#77776F] leading-relaxed">
            When Supabase or live payment keys are not configured, ReWear runs in Local Demo Mode
            with simulated checkout and browser persistence.
          </p>
        </div>
      </div>

      <div className="rounded-[16px] border border-[#E8E6E0] bg-[#E9E1D4]/50 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-base font-bold text-[#20231F]">
            Need to check an active order?
          </h3>
          <p className="text-xs text-[#77776F]">
            View live order tracking or contact the seller directly.
          </p>
        </div>
        <Link to="/orders">
          <Button size="sm">Go to My Orders</Button>
        </Link>
      </div>
    </div>
  )
}
