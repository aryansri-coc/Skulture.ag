'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProducts, useCategories, useTags } from '@/hooks/useProducts'
import { ProductCard } from '@/components/products/ProductCard'
import { sanitizeProducts } from '@/lib/mockProducts'
import { ArrowRight, Sparkles, LayoutGrid, Tags, Flame } from 'lucide-react'
import Link from 'next/link'

export const QuickBrowseSection = () => {
  const [activeTab, setActiveTab] = useState<'collection' | 'category' | 'theme'>('collection')
  const [selectedSubFilter, setSelectedSubFilter] = useState<string>('all')

  const { data: rawProducts = [], isLoading: loadingProducts } = useProducts({ limit: 100 })
  const { data: categories = [], isLoading: loadingCategories } = useCategories()
  const { data: tags = [], isLoading: loadingTags } = useTags()

  const products = useMemo(() => sanitizeProducts(rawProducts, false), [rawProducts])
  const parentProducts = useMemo(() => sanitizeProducts(rawProducts, false), [rawProducts])

  // Handle main tab changes to reset subfilter
  const handleTabChange = (tab: 'collection' | 'category' | 'theme') => {
    setActiveTab(tab)
    setSelectedSubFilter('all')
  }

  // Memoized sub-filter list based on active tab
  const subFilters = useMemo(() => {
    if (activeTab === 'collection') {
      return [{ name: 'All Collections', value: 'all' }]
    }
    if (activeTab === 'category') {
      const activeCats = categories.filter((cat: any) => cat.slug !== 'custom-orders')
      return [{ name: 'All Categories', value: 'all' }, ...activeCats.map((cat: any) => ({ name: cat.name, value: cat.slug }))]
    }
    if (activeTab === 'theme') {
      return [{ name: 'All Themes', value: 'all' }, ...tags.map((tag: any) => ({ name: tag.name, value: tag.slug }))]
    }
    return [{ name: 'All', value: 'all' }]
  }, [activeTab, categories, tags])

  // Filtered products list
  const filteredProducts = useMemo(() => {
    if (activeTab === 'collection') {
      // Show parent products that have variants (i.e. actual collections)
      let list = parentProducts.filter((p) => p.variants && p.variants.length > 0)
      // Fallback to all parent products if no variants exist
      if (list.length === 0) {
        list = parentProducts
      }
      return list.slice(0, 8)
    }

    let list = [...products]

    if (activeTab === 'category') {
      if (selectedSubFilter !== 'all') {
        list = list.filter((p) => {
          const catSlug = typeof p.category === 'object' && p.category !== null
            ? (p.category as any).slug
            : p.category?.toLowerCase().replace(/\s+/g, '-');
          return catSlug === selectedSubFilter
        })
      }
    } else if (activeTab === 'theme') {
      if (selectedSubFilter !== 'all') {
        list = list.filter((p) => 
          p.tags?.some((t: any) => t.slug === selectedSubFilter) || 
          p.name.toLowerCase().includes(selectedSubFilter.toLowerCase())
        )
      } else {
        // By default show products that have tags if theme is selected
        list = list.filter((p) => p.tags && p.tags.length > 0)
      }
    }

    return list.slice(0, 8)
  }, [products, parentProducts, activeTab, selectedSubFilter])

  const exploreMoreLink = useMemo(() => {
    if (activeTab === 'collection') {
      return '/products'
    }
    if (activeTab === 'category') {
      return selectedSubFilter !== 'all' ? `/products?category=${selectedSubFilter}` : '/products'
    }
    return selectedSubFilter !== 'all' ? `/products?tag=${selectedSubFilter}` : '/products'
  }, [activeTab, selectedSubFilter])

  const isLoading = loadingProducts || loadingCategories || loadingTags

  return (
    <section className="py-20 bg-background border-b border-border relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div>
            <h2 className="text-sm font-bold text-primary tracking-widest uppercase mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" /> Surf & Explore
            </h2>
            <h3 className="heading-2 text-primary-text">Quick Surf</h3>
          </div>
          <p className="text-secondary-text max-w-md">
            Instantly filter and discover our prints by collections, categories, or favorite themes right from here.
          </p>
        </div>

        {/* Main Tabs Selection */}
        <div className="flex justify-center mb-8">
          <div className="flex p-1.5 bg-secondary/40 backdrop-blur-md border border-border/80 rounded-2xl gap-1">
            <button
              onClick={() => handleTabChange('collection')}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                activeTab === 'collection'
                  ? 'bg-primary text-white shadow-lg'
                  : 'text-secondary-text hover:text-primary-text hover:bg-secondary/40'
              }`}
            >
              <Flame className="w-4 h-4" />
              Shop by Collection
            </button>
            <button
              onClick={() => handleTabChange('category')}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                activeTab === 'category'
                  ? 'bg-primary text-white shadow-lg'
                  : 'text-secondary-text hover:text-primary-text hover:bg-secondary/40'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Shop by Category
            </button>
            <button
              onClick={() => handleTabChange('theme')}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                activeTab === 'theme'
                  ? 'bg-primary text-white shadow-lg'
                  : 'text-secondary-text hover:text-primary-text hover:bg-secondary/40'
              }`}
            >
              <Tags className="w-4 h-4" />
              Shop by Theme
            </button>
          </div>
        </div>

        {/* Sub-Filters Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10 max-w-4xl mx-auto">
          {subFilters.map((sf: any) => (
            <button
              key={sf.value}
              onClick={() => setSelectedSubFilter(sf.value)}
              className={`px-4 py-2 border rounded-full text-xs font-semibold smooth-transition cursor-pointer ${
                selectedSubFilter === sf.value
                  ? 'bg-white text-black border-white font-bold shadow-md'
                  : 'border-border bg-secondary/20 text-secondary-text hover:border-primary/50 hover:text-primary-text'
              }`}
            >
              {sf.name}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="relative min-h-[300px]">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="w-full bg-secondary rounded-2xl h-[380px] animate-pulse border border-border"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-secondary/15 rounded-2xl border border-border">
              <p className="text-muted-text text-sm">No products found matching this filter.</p>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product) => (
                  <motion.div
                    layout
                    key={product.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* View All Button */}
        {!isLoading && filteredProducts.length > 0 && (
          <div className="flex justify-center mt-12">
            <Link
              href={exploreMoreLink}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-secondary/80 hover:bg-secondary text-primary-text border border-border font-bold rounded-xl transition-all duration-300 text-xs uppercase tracking-wider cursor-pointer shadow-lg hover:scale-105 active:scale-95 hover:border-primary/30"
            >
              Surf More in this Section <ArrowRight className="w-4 h-4 text-primary" />
            </Link>
          </div>
        )}

      </div>
    </section>
  )
}
