'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useAdminNotifications } from '@/hooks/useAdmin'
import { 
  ChevronDown, 
  Settings, 
  LogOut, 
  LayoutDashboard, 
  Package, 
  Tag, 
  ShoppingCart, 
  Sparkles, 
  Star, 
  MessageSquare, 
  Users, 
  Award,
  Globe,
  Calendar,
  Mail,
  Shield,
  X,
  Ticket
} from 'lucide-react'

interface AdminSidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export function AdminSidebar({ isOpen, setIsOpen, isMobileOpen, setIsMobileOpen }: AdminSidebarProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const { data: notifications = [] } = useAdminNotifications()
  const [readIds, setReadIds] = useState<string[]>([])

  useEffect(() => {
    const loadRead = () => {
      try {
        const saved = localStorage.getItem('admin_read_notifications')
        if (saved) setReadIds(JSON.parse(saved))
      } catch (e) {}
    }
    loadRead()
    window.addEventListener('notifications-updated', loadRead)
    return () => window.removeEventListener('notifications-updated', loadRead)
  }, [])

  const unreadNotifs = notifications.filter(n => !readIds.includes(n.id))
  const returnsCount = unreadNotifs.filter(n => n.type === 'RETURN').length
  const ordersCount = unreadNotifs.filter(n => n.type === 'ORDER').length
  const customCount = unreadNotifs.filter(n => n.type === 'CUSTOM_REQUEST').length
  const inquiriesCount = unreadNotifs.filter(n => n.type === 'INQUIRY').length

  const menuItems = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Best Sellers', href: '/admin/best-sellers', icon: Award },
    { label: 'Products', href: '/admin/products', icon: Package },
    { label: 'Categories', href: '/admin/categories', icon: Tag },
    { label: 'Events & Offers', href: '/admin/events', icon: Calendar },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
    { label: 'Custom Requests', href: '/admin/custom-requests', icon: Sparkles },
    { label: 'Reviews', href: '/admin/reviews', icon: Star },
    { label: 'Email Inquiries', href: '/admin/inquiries', icon: Mail },
    // { label: 'Roles & Permissions', href: '/admin/roles', icon: Shield },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ]

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  const showFullSidebar = isOpen || isMobileOpen

  return (
    <>
      {/* Backdrop for mobile */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/65 backdrop-blur-xs z-40 lg:hidden cursor-pointer"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen bg-[#0B0C0E] border-r border-neutral-800/60 z-50 lg:z-40 transition-all duration-300 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isOpen ? 'w-64' : 'lg:w-20 w-64'}`}
      >
        <div className="flex flex-col h-full text-white">
          {/* Header */}
          <div className="p-6 border-b border-neutral-800/60 flex items-center justify-between">
            {showFullSidebar ? <h1 className="font-bold text-lg text-white">Skulture</h1> : <div className="w-5" />}
            
            {/* Mobile close button */}
            <button
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden p-2 hover:bg-white/5 rounded-lg smooth-transition text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Desktop toggle button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="hidden lg:block p-2 hover:bg-white/5 rounded-lg smooth-transition text-neutral-400 hover:text-white cursor-pointer"
            >
              <ChevronDown className={`w-5 h-5 smooth-transition ${isOpen ? '' : 'rotate-90'}`} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
            {menuItems.map((item) => {
              const IconComponent = item.icon
              
              const renderBadge = () => {
                if (!showFullSidebar) return null
                if (item.href === '/admin/orders') {
                  if (returnsCount > 0) {
                    return (
                      <span className="ml-auto px-2 py-0.5 text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full animate-pulse">
                        {returnsCount} Return{returnsCount > 1 ? 's' : ''}
                      </span>
                    )
                  }
                  if (ordersCount > 0) {
                    return (
                      <span className="ml-auto px-2 py-0.5 text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 rounded-full">
                        {ordersCount}
                      </span>
                    )
                  }
                }
                if (item.href === '/admin/custom-requests' && customCount > 0) {
                  return (
                    <span className="ml-auto px-2 py-0.5 text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 rounded-full">
                      {customCount}
                    </span>
                  )
                }
                if (item.href === '/admin/inquiries' && inquiriesCount > 0) {
                  return (
                    <span className="ml-auto px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 rounded-full">
                      {inquiriesCount}
                    </span>
                  )
                }
                return null
              }

              return (
                <Link key={item.href} href={item.href}>
                  <div
                    onClick={() => setIsMobileOpen(false)}
                    className={`px-4 py-2.5 rounded-lg flex items-center gap-3 smooth-transition cursor-pointer ${
                      isActive(item.href)
                        ? 'bg-white/10 text-white font-semibold'
                        : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <IconComponent className="w-5 h-5 shrink-0" />
                    {showFullSidebar && <span className="text-base font-semibold">{item.label}</span>}
                    {renderBadge()}
                  </div>
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-neutral-800/60 space-y-2">
            {showFullSidebar && (
              <div className="px-4 py-2 text-xs text-neutral-500 truncate">
                {user?.name}
              </div>
            )}
            <Link href="/" onClick={() => setIsMobileOpen(false)}>
              <div className="w-full px-4 py-2 rounded-lg flex items-center gap-3 text-primary hover:bg-white/5 smooth-transition text-base cursor-pointer font-semibold">
                <Globe className="w-5 h-5" />
                {showFullSidebar && 'View Storefront'}
              </div>
            </Link>
            <button
              onClick={() => {
                setIsMobileOpen(false)
                logout()
              }}
              className="w-full px-4 py-2 rounded-lg flex items-center gap-3 text-destructive hover:bg-white/5 smooth-transition text-base cursor-pointer font-semibold"
            >
              <LogOut className="w-5 h-5" />
              {showFullSidebar && 'Logout'}
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
