import React from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'forest' | 'sage' | 'terracotta' | 'beige' | 'outline'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-[#F0EFEA] text-[#20231F] border-[#E8E6E0]',
    forest: 'bg-[#25352B] text-white border-[#25352B]',
    sage: 'bg-[#65765A]/15 text-[#25352B] border-[#65765A]/30',
    terracotta: 'bg-[#B97850]/15 text-[#8E5330] border-[#B97850]/30',
    beige: 'bg-[#E9E1D4] text-[#25352B] border-[#D8CEBE]',
    outline: 'bg-white text-[#77776F] border-[#E8E6E0]',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium rounded-full border',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
