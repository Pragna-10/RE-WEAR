import { Link, useLocation } from 'react-router-dom'
import { Compass, Heart, Home, PlusCircle, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export function MobileNav() {
  const location = useLocation()

  const items = [
    { label: 'Home', to: '/', icon: Home },
    { label: 'Explore', to: '/explore', icon: Compass },
    { label: 'Sell', to: '/sell', icon: PlusCircle },
    { label: 'Saved', to: '/wishlist', icon: Heart },
    { label: 'Profile', to: '/profile', icon: User },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E8E6E0] bg-white/95 backdrop-blur-md md:hidden">
      <div className="grid grid-cols-5 h-16">
        {items.map((item) => {
          const Icon = item.icon
          const active =
            item.to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.to)
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                active ? 'text-[#25352B]' : 'text-[#77776F]'
              )}
            >
              <Icon className={cn('h-5 w-5', active && 'stroke-[2.3]')} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
