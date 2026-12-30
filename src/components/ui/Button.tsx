import React from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-[#25352B] text-white hover:bg-[#1B2720] active:scale-[0.99]',
    secondary: 'bg-[#E9E1D4] text-[#20231F] hover:bg-[#DED4C4]',
    outline: 'bg-white border border-[#E8E6E0] text-[#20231F] hover:border-[#25352B] hover:bg-[#F8F7F3]',
    ghost: 'bg-transparent text-[#20231F] hover:bg-[#E9E1D4]/50',
    danger: 'bg-[#9E3B33] text-white hover:bg-[#822F28]',
  }

  const sizes = {
    sm: 'h-9 px-3.5 text-xs rounded-[10px]',
    md: 'h-11 px-5 text-sm rounded-[12px]',
    lg: 'h-12 px-6 text-base rounded-[14px]',
  }

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
