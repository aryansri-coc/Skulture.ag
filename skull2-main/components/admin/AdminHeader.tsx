'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useAdminNotifications, AdminNotification } from '@/hooks/useAdmin'
import { 
  Bell, 
  Search, 
  RotateCcw, 
  ShoppingBag, 
  Sparkles, 
  Mail, 
  Check, 
  Copy, 
  ExternalLink, 
  Volume2, 
  VolumeX, 
  X,
  Clock,
  Menu
} from 'lucide-react'

export function AdminHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter()
  const { data: notifications = [] } = useAdminNotifications()
  
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'ALL' | 'RETURN' | 'ORDER' | 'CUSTOM_REQUEST' | 'INQUIRY'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedUpi, setCopiedUpi] = useState<string | null>(null)
  const [readIds, setReadIds] = useState<string[]>([])
  const [soundEnabled, setSoundEnabled] = useState(true)
  const previousCountRef = useRef(0)

  // Load read status from localStorage
  useEffect(() => {
    try {
      const savedRead = localStorage.getItem('admin_read_notifications')
      if (savedRead) {
        setReadIds(JSON.parse(savedRead))
      }
    } catch (e) {
      console.error('Failed to load read notifications:', e)
    }
  }, [])

  // Save read status
  const markAsRead = (id: string) => {
    if (!readIds.includes(id)) {
      const updated = [...readIds, id]
      setReadIds(updated)
      try {
        localStorage.setItem('admin_read_notifications', JSON.stringify(updated))
        window.dispatchEvent(new Event('notifications-updated'))
      } catch (e) {
        console.error('Failed to save read notification:', e)
      }
    }
  }

  const markAllAsRead = () => {
    const allIds = notifications.map(n => n.id)
    setReadIds(allIds)
    try {
      localStorage.setItem('admin_read_notifications', JSON.stringify(allIds))
      window.dispatchEvent(new Event('notifications-updated'))
    } catch (e) {
      console.error('Failed to save all read notifications:', e)
    }
  }

  // Filter out read notifications for unread count
  const unreadNotifications = notifications.filter(n => !readIds.includes(n.id))
  const urgentCount = unreadNotifications.filter(n => n.urgent).length

  // Sound chime when new unread notifications arrive
  useEffect(() => {
    if (soundEnabled && unreadNotifications.length > previousCountRef.current && previousCountRef.current !== 0) {
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3')
        audio.volume = 0.3
        audio.play().catch(() => {})
      } catch (e) {}
    }
    previousCountRef.current = unreadNotifications.length
  }, [unreadNotifications.length, soundEnabled])

  // Filtered list by Tab
  const filteredNotifications = notifications.filter(n => {
    if (activeTab !== 'ALL' && n.type !== activeTab) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      return n.title.toLowerCase().includes(q) || n.subtitle.toLowerCase().includes(q)
    }
    return true
  })

  const getIcon = (type: string) => {
    switch (type) {
      case 'RETURN':
        return <RotateCcw className="w-4 h-4 text-amber-400" />
      case 'ORDER':
        return <ShoppingBag className="w-4 h-4 text-blue-400" />
      case 'CUSTOM_REQUEST':
        return <Sparkles className="w-4 h-4 text-purple-400" />
      case 'INQUIRY':
        return <Mail className="w-4 h-4 text-emerald-400" />
      default:
        return <Bell className="w-4 h-4 text-primary" />
    }
  }

  const getTimeAgo = (dateStr: string) => {
    const time = new Date(dateStr).getTime()
    if (isNaN(time)) return 'Just now'
    const now = Date.now()
    const diffMins = Math.floor((now - time) / (1000 * 60))
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    return `${Math.floor(diffHours / 24)}d ago`
  }

  const handleNotificationClick = (n: AdminNotification) => {
    markAsRead(n.id)
    setIsOpen(false)
    router.push(n.link)
  }

  return (
    <header className="sticky top-0 z-30 bg-[#0B0C0E]/90 backdrop-blur-md border-b border-neutral-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
      {/* Mobile Hamburger & Search Bar */}
      <div className="flex items-center gap-3 flex-1 sm:flex-initial">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search Bar */}
        <div className="relative w-full max-w-[200px] sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-neutral-900/90 border border-neutral-800 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-600 transition-colors"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* System Health Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[11px] font-bold text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          System Active
        </div>

        {/* Audio Toggle */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
          title={soundEnabled ? 'Mute alert sounds' : 'Enable alert sounds'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-neutral-500" />}
        </button>

        {/* Notification Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`relative p-2.5 rounded-xl border transition-all cursor-pointer ${
              unreadNotifications.length > 0
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            <Bell className={`w-5 h-5 ${urgentCount > 0 ? 'animate-bounce text-amber-400' : ''}`} />
            {unreadNotifications.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 min-w-[20px] h-5 bg-red-500 text-white font-mono text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#0B0C0E]">
                {unreadNotifications.length > 99 ? '99+' : unreadNotifications.length}
              </span>
            )}
          </button>

          {/* Drawer Dropdown */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-3 w-96 sm:w-[420px] bg-[#121417] border border-neutral-800 rounded-2xl shadow-2xl z-50 overflow-hidden"
              >
                {/* Header */}
                <div className="p-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/60">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-primary" />
                    <h3 className="font-bold text-sm text-white">Notifications & Alerts</h3>
                    {unreadNotifications.length > 0 && (
                      <span className="bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                        {unreadNotifications.length} new
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadNotifications.length > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-[11px] font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                    <button
                      onClick={() => setIsOpen(false)}
                      className="p-1 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 p-2 bg-neutral-900/40 border-b border-neutral-800/80 overflow-x-auto text-[11px] font-bold uppercase tracking-wider">
                  {[
                    { id: 'ALL', label: 'All' },
                    { id: 'RETURN', label: 'Returns' },
                    { id: 'ORDER', label: 'Orders' },
                    { id: 'CUSTOM_REQUEST', label: 'Custom 3D' },
                    { id: 'INQUIRY', label: 'Inquiries' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                        activeTab === tab.id
                          ? 'bg-neutral-800 text-white font-bold'
                          : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Notification Items List */}
                <div className="max-h-[380px] overflow-y-auto divide-y divide-neutral-800/50">
                  {filteredNotifications.length === 0 ? (
                    <div className="p-8 text-center text-neutral-500 space-y-2">
                      <Check className="w-8 h-8 mx-auto text-neutral-600" />
                      <p className="text-xs font-semibold">No notifications right now</p>
                    </div>
                  ) : (
                    filteredNotifications.map((n) => {
                      const isRead = readIds.includes(n.id)
                      return (
                        <div
                          key={n.id}
                          className={`p-3.5 transition-colors flex items-start gap-3 hover:bg-neutral-800/40 cursor-pointer relative ${
                            !isRead ? 'bg-amber-500/[0.03]' : ''
                          }`}
                          onClick={() => handleNotificationClick(n)}
                        >
                          {!isRead && (
                            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 mt-1.5 animate-pulse" />
                          )}
                          <div className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 shrink-0 mt-0.5">
                            {getIcon(n.type)}
                          </div>
                          
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-xs font-bold text-white truncate">{n.title}</h4>
                              <span className="text-[10px] text-neutral-500 font-mono shrink-0 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {getTimeAgo(n.time)}
                              </span>
                            </div>
                            
                            <p className="text-[11px] text-neutral-400 leading-snug line-clamp-2">
                              {n.subtitle}
                            </p>

                            {/* COD Refund UPI ID Copy Bar inside notification */}
                            {n.upiId && (
                              <div 
                                className="mt-2 p-1.5 bg-amber-500/10 border border-amber-500/20 rounded-md flex items-center justify-between"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="font-mono text-[10px] font-bold text-amber-300 select-all">
                                  UPI: {n.upiId}
                                </span>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(n.upiId || '')
                                    setCopiedUpi(n.upiId || null)
                                    setTimeout(() => setCopiedUpi(null), 2000)
                                  }}
                                  className="p-1 hover:bg-neutral-800 rounded text-amber-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  {copiedUpi === n.upiId ? (
                                    <>
                                      <Check className="w-3 h-3 text-green-400" /> Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" /> Copy
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>

                {/* Footer */}
                <div className="p-3 bg-neutral-900/60 border-t border-neutral-800 text-center">
                  <button
                    onClick={() => {
                      setIsOpen(false)
                      router.push('/admin/orders')
                    }}
                    className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                  >
                    View All Orders & Returns <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
