import { Link } from 'react-router-dom'
import { ShieldCheck, Leaf } from 'lucide-react'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#E8E6E0] bg-white pb-24 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#25352B] font-heading text-sm font-bold text-white">
                R
              </span>
              <span className="font-heading text-lg font-bold text-[#25352B]">ReWear</span>
            </div>
            <p className="mt-3 max-w-sm text-sm text-[#77776F] leading-relaxed">
              Fashion deserves a second life. India&apos;s minimalist C2C fashion recommerce
              marketplace built around transparent condition reports and safe communication.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#65765A]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F7F3] px-3 py-1 border border-[#E8E6E0]">
                <Leaf className="h-3.5 w-3.5" /> Circular Fashion
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F7F3] px-3 py-1 border border-[#E8E6E0]">
                <ShieldCheck className="h-3.5 w-3.5" /> Condition Transparency
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold text-[#20231F]">Marketplace</h4>
            <ul className="mt-3 space-y-2 text-sm text-[#77776F]">
              <li><Link to="/explore" className="hover:text-[#25352B]">Explore Collection</Link></li>
              <li><Link to="/sell" className="hover:text-[#25352B]">Sell an Item</Link></li>
              <li><Link to="/wishlist" className="hover:text-[#25352B]">Saved Wishlist</Link></li>
              <li><Link to="/orders" className="hover:text-[#25352B]">My Orders & Tracking</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold text-[#20231F]">Trust & Support</h4>
            <ul className="mt-3 space-y-2 text-sm text-[#77776F]">
              <li><Link to="/about" className="hover:text-[#25352B]">About ReWear</Link></li>
              <li><Link to="/support" className="hover:text-[#25352B]">Help & Support</Link></li>
              <li><Link to="/support#safety" className="hover:text-[#25352B]">Trust & Safety Policy</Link></li>
              <li><Link to="/support#disputes" className="hover:text-[#25352B]">Dispute Assistance</Link></li>
              <li><Link to="/auth" className="hover:text-[#25352B]">Demo Accounts</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E8E6E0] pt-6 text-xs text-[#77776F]">
          <p>© {new Date().getFullYear()} ReWear India. Built as a functional recommerce demo.</p>
          <p>Simulated checkout &amp; local persistence active when Supabase is disconnected.</p>
        </div>
      </div>
    </footer>
  )
}
