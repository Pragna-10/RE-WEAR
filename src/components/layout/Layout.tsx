import React from 'react'
import { Navbar } from './Navbar'
import { MobileNav } from './MobileNav'
import { Footer } from './Footer'
import { ToastContainer } from '@/components/ui/ToastContainer'

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F3] text-[#20231F]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileNav />
      <ToastContainer />
    </div>
  )
}
