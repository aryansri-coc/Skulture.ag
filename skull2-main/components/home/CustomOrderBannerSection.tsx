'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { ArrowRight, ShieldCheck, Check, HelpCircle } from 'lucide-react'

const CustomOrder3DModel = dynamic(
  () => import('./CustomOrder3DModel').then((mod) => mod.CustomOrder3DModel),
  { ssr: false }
)

export const CustomOrderBannerSection = () => {

  return (
    <section className="py-24 bg-black border-b border-white/5 relative overflow-hidden text-white min-h-[560px] flex items-center">
      {/* Full-bleed 3D Neural Proof Tree Background */}
      <div className="absolute inset-0 z-0">
        <CustomOrder3DModel />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10 pointer-events-none">
        <div className="max-w-xl pointer-events-auto">
          
          {/* Editorial copy & CTAs */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none uppercase">
                You dream it. <br />
                <span className="text-[#E53935]">
                  We print it.
                </span>
              </h2>
              
              <p className="text-gray-400 text-sm md:text-base leading-relaxed max-w-lg">
                Tell us what you want—a sketch, an idea, or even a photo. We'll turn it into a real, high-quality 3D print.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/custom-request"
                className="px-6 py-3.5 bg-[#E53935] hover:bg-[#E53935]/95 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-[#E53935]/15 hover:shadow-[#E53935]/25 flex items-center gap-2 text-xs uppercase tracking-wider"
              >
                Start Your Order
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/faq"
                className="px-6 py-3.5 border border-white/10 hover:border-white/20 text-white hover:bg-white/5 font-bold rounded-xl transition-all duration-300 text-xs uppercase tracking-wider"
              >
                How It Works
              </Link>
            </div>

            <div className="space-y-3.5 pt-8 border-t border-white/5 max-w-md">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-semibold text-gray-300">Checked by our experts</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-semibold text-gray-300">Strong, high-quality materials</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-semibold text-gray-300">Carefully packed & shipped</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

