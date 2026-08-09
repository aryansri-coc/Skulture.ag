'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { FileUploadDropzone } from '@/components/custom-requests/FileUploadDropzone'
import { CustomRequestSchema } from '@/lib/validators'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { useProducts } from '@/hooks/useProducts'
import Link from 'next/link'

export default function CustomRequestPage() {
  const [files, setFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [recommendedProducts, setRecommendedProducts] = useState<any[]>([])

  const { user } = useAuth()
  const { data: customCreations = [] } = useProducts({
    category: 'custom-orders',
  })

  useEffect(() => {
    if (submitSuccess) {
      api.get('/products')
        .then(res => {
          if (res.data?.success && res.data?.data) {
            // Pick up to 3 active products
            const activeProds = res.data.data.filter((p: any) => p.isActive)
            setRecommendedProducts(activeProds.slice(0, 3))
          }
        })
        .catch(err => console.error('Error fetching recommended products:', err))
    }
  }, [submitSuccess])
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(CustomRequestSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      phone: user?.phone ? (user.phone.startsWith('+91') ? user.phone : '+91' + user.phone.replace(/^\+?91?/, '').replace(/\D/g, '').substring(0, 10)) : '+91',
    }
  })

  useEffect(() => {
    if (user?.phone) {
      let phone = user.phone;
      if (!phone.startsWith('+91')) {
        phone = '+91' + phone.replace(/^\+?91?/, '').replace(/\D/g, '').substring(0, 10);
      }
      setValue('phone', phone, { shouldValidate: true })
    } else {
      setValue('phone', '+91')
    }
  }, [user, setValue])

  const title = watch('title')
  const description = watch('description')

  const handleRequestSimilar = (creationName: string) => {
    setValue('title', `Custom: ${creationName}`, { shouldValidate: true })
    setValue('description', `Hi! I would like to request a custom 3D print similar to the "${creationName}" project. Here are my modifications: `, { shouldValidate: true })
    const formElement = document.getElementById('custom-request-form')
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleAddFiles = (newFiles: File[]) => {
    setFiles([...files, ...newFiles])
  }

  const handleRemoveFile = (fileName: string) => {
    setFiles(files.filter(f => f.name !== fileName))
  }

  const onSubmit = async (data: any) => {
    if (files.length === 0) return

    setIsSubmitting(true)
    setUploadProgress(0)

    try {
      const uploadedFiles = []
      const totalFiles = files.length

      for (let i = 0; i < totalFiles; i++) {
        const file = files[i]
        const uploadFormData = new FormData()
        uploadFormData.append('file', file)

        const res = await api.post('/upload/custom-file', uploadFormData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })

        if (res.data?.success && res.data?.data) {
          const ext = file.name.split('.').pop() || 'stl'
          uploadedFiles.push({
            url: res.data.data.url,
            fileType: ext
          })
        }
        setUploadProgress(((i + 1) / totalFiles) * 100)
      }

      await api.post('/custom-requests', {
        description: data.description,
        requirements: `Project Title: ${data.title}`,
        phone: data.phone,
        files: uploadedFiles,
      })

      setSubmitSuccess(true)
      setIsSubmitting(false)
    } catch (error) {
      console.error('Custom request submission failed:', error)
      alert('Failed to submit custom request. Please check your network and try again.')
      setIsSubmitting(false)
      setUploadProgress(0)
    }
  }

  return (
    <main className="min-h-screen bg-[#0B0C0E] text-primary-text transition-colors duration-300 relative overflow-hidden">
      {/* Decorative Glow Elements */}
      <div className="absolute top-24 left-1/12 w-96 h-96 bg-primary/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute top-2/3 right-1/12 w-[450px] h-[450px] bg-purple-500/5 rounded-full blur-[150px] -z-10 pointer-events-none" />

      <Navbar />

      {/* Page Header */}
      <motion.div
        className="pt-36 pb-12 border-b border-neutral-900"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-4">
              <span className="text-xs uppercase font-extrabold tracking-widest text-primary bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20">
                Custom Orders & Prototyping
              </span>
              <h1 className="text-4xl md:text-5xl font-black uppercase tracking-wide bg-gradient-to-r from-white via-neutral-100 to-neutral-400 bg-clip-text text-transparent">
                Create Your Custom Project
              </h1>
              <p className="text-secondary-text max-w-2xl text-sm md:text-base leading-relaxed">
                Have a specific 3D model, cosplay prop, or functional part in mind? Upload your files, specify details, and our expert team will send you a tailored quote within 24 hours.
              </p>
            </div>
            <div className="md:col-span-4 flex justify-center md:justify-end">
              <div className="relative group p-2 bg-neutral-900/40 border border-neutral-800/80 rounded-3xl backdrop-blur-md shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-purple-500/10 opacity-0 group-hover:opacity-100 smooth-transition" />
                <img
                  src="/custom-request-hero.jpg"
                  alt="Create Your Custom Project"
                  className="max-h-40 md:max-h-48 object-contain rounded-2xl relative z-10"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Form Section */}
      <div className="py-12 md:py-16">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            {submitSuccess ? (
              <motion.div
                className="text-center py-16 max-w-2xl mx-auto bg-neutral-900/30 border border-neutral-800/60 rounded-3xl p-8 backdrop-blur-md shadow-2xl"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-3xl font-black uppercase text-white mb-4">Request Submitted!</h2>
                <p className="text-secondary-text mb-8 text-sm md:text-base leading-relaxed">
                  Thank you for your submission. Our team will review your files and provide a detailed quotation within 24 hours. You'll receive updates via email.
                </p>
                
                <div className="flex flex-wrap justify-center gap-4">
                  <button
                    onClick={() => {
                      setSubmitSuccess(false)
                      setFiles([])
                      setUploadProgress(0)
                    }}
                    className="px-6 py-3 bg-secondary/80 border border-border text-primary-text font-bold rounded-xl hover:bg-secondary hover:text-white smooth-transition cursor-pointer shadow-sm text-sm"
                  >
                    Submit Another Request
                  </button>
                  <Link
                    href="/"
                    className="px-6 py-3 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl smooth-transition cursor-pointer shadow-[0_4px_15px_rgba(20,184,166,0.3)] text-center text-sm"
                  >
                    Explore More
                  </Link>
                </div>

                {/* Recommended Products grid */}
                {recommendedProducts.length > 0 && (
                  <div className="mt-16 pt-12 border-t border-neutral-800/80">
                    <h3 className="text-lg font-bold text-primary-text mb-2">Recommended Products</h3>
                    <p className="text-xs text-secondary-text mb-8">Take a look at some of our popular creations while we review your request.</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
                      {recommendedProducts.map((prod) => {
                        const primaryImg = prod.images?.find((img: any) => img.isPrimary)?.url || prod.image || '/placeholder.jpg'
                        return (
                          <Link 
                            href={`/products/${prod.slug}`} 
                            key={prod.id}
                            className="group border border-neutral-850 bg-neutral-900/40 hover:border-primary/45 rounded-2xl smooth-transition p-4 cursor-pointer shadow flex flex-col justify-between"
                          >
                            <div>
                              <div className="aspect-square rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800 relative">
                                <img 
                                  src={primaryImg} 
                                  alt={prod.name} 
                                  className="w-full h-full object-cover group-hover:scale-103 smooth-transition" 
                                />
                              </div>
                              <h4 className="font-bold text-xs text-primary-text truncate group-hover:text-primary smooth-transition mb-1">{prod.name}</h4>
                              <p className="text-[10px] text-muted-text capitalize">{prod.category?.name || '3D Print'}</p>
                            </div>
                            <div className="flex justify-between items-center mt-4 pt-3 border-t border-neutral-850">
                              <span className="text-xs font-black text-primary">₹{prod.price}</span>
                              <span className="text-[9px] uppercase font-bold tracking-wider text-muted-text group-hover:text-primary smooth-transition">View →</span>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.form
                id="custom-request-form"
                onSubmit={handleSubmit(onSubmit)}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {/* Left Column: Upload Dropzone & Info (lg:col-span-5) */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-neutral-900/30 border border-neutral-800/80 rounded-3xl p-6 backdrop-blur-md shadow-2xl space-y-4">
                    <h2 className="text-xl font-bold uppercase tracking-wide text-white">Upload Design Files</h2>
                    <p className="text-xs text-secondary-text leading-relaxed">
                      Please upload your 3D models or reference images. Multiple files can be selected.
                    </p>
                    <FileUploadDropzone
                      files={files}
                      onFilesAdd={handleAddFiles}
                      onFileRemove={handleRemoveFile}
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Upload Progress */}
                  {isSubmitting && uploadProgress > 0 && (
                    <motion.div
                      className="bg-neutral-900/40 border border-neutral-800/80 rounded-2xl p-4 space-y-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="flex justify-between items-center">
                        <p className="text-primary-text text-xs font-bold">Uploading files...</p>
                        <p className="text-secondary-text text-xs font-mono font-bold">{Math.round(uploadProgress)}%</p>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-primary via-teal-400 to-purple-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${uploadProgress}%` }}
                          transition={{ duration: 0.2 }}
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* Info Box */}
                  <div className="p-5 bg-primary/5 border border-primary/10 rounded-2xl space-y-2">
                    <h4 className="text-xs font-extrabold uppercase text-primary tracking-wider">What happens next?</h4>
                    <p className="text-muted-text text-xs leading-relaxed">
                      Our engineering team inspects file geometry, estimates printing hours, and sends a pricing quote directly to your dashboard and email within 24 hours.
                    </p>
                  </div>
                </div>

                {/* Right Column: Project Details Form (lg:col-span-7) */}
                <div className="lg:col-span-7 bg-[#121417] border border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
                  <h2 className="text-xl font-bold uppercase tracking-wide text-white border-b border-neutral-800 pb-3">Project Details</h2>

                  {/* Title */}
                  <div className="space-y-2">
                    <label className="block text-xs font-extrabold uppercase text-secondary-text tracking-wider">Project Title</label>
                    <input
                      type="text"
                      placeholder="e.g., Custom Helmet / Replacement bracket"
                      {...register('title')}
                      maxLength={50}
                      className="w-full px-4 py-3.5 bg-neutral-900/60 border border-neutral-800 rounded-2xl text-white placeholder-neutral-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 smooth-transition text-sm"
                      disabled={isSubmitting}
                    />
                    {errors.title && (
                      <p className="text-red-400 text-xs mt-1">{(errors.title as any)?.message}</p>
                    )}
                  </div>

                  {/* Phone Number */}
                  <div className="space-y-2">
                    <label className="block text-xs font-extrabold uppercase text-secondary-text tracking-wider">Your Phone Number</label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      {...register('phone')}
                      maxLength={15}
                      onChange={(e) => {
                        let val = e.target.value;
                        if (!val.startsWith('+91')) {
                          val = '+91' + val.replace(/^\+?91?/, '').replace(/\D/g, '');
                        }
                        const prefix = '+91';
                        const rest = val.substring(3).replace(/\D/g, '').substring(0, 10);
                        setValue('phone', prefix + rest, { shouldValidate: true });
                      }}
                      className="w-full px-4 py-3.5 bg-neutral-900/60 border border-neutral-800 rounded-2xl text-white placeholder-neutral-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 smooth-transition text-sm font-mono"
                      disabled={isSubmitting}
                    />
                    {errors.phone && (
                      <p className="text-red-400 text-xs mt-1">{(errors.phone as any)?.message}</p>
                    )}
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <label className="block text-xs font-extrabold uppercase text-secondary-text tracking-wider">Project Description</label>
                    <textarea
                      placeholder="Specify infill requirements, desired material (PLA, ABS, PETG, Resin), color preference, post-processing options, or assembly instructions..."
                      {...register('description')}
                      maxLength={1000}
                      rows={6}
                      className="w-full px-4 py-3.5 bg-neutral-900/60 border border-neutral-800 rounded-2xl text-white placeholder-neutral-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 smooth-transition text-sm resize-none"
                      disabled={isSubmitting}
                    />
                    {errors.description && (
                      <p className="text-red-400 text-xs mt-1">{(errors.description as any)?.message}</p>
                    )}
                    <div className="flex justify-between items-center text-[10px] text-muted-text font-bold uppercase">
                      <span>Infill / Material details help get faster quotes</span>
                      <span>{description?.length || 0} / 1000</span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={isSubmitting || files.length === 0 || !isValid}
                    className="w-full py-4 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/95 hover:to-purple-550 text-white font-bold rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed transition-all text-sm uppercase tracking-wider cursor-pointer shadow-[0_4px_20px_rgba(20,184,166,0.25)]"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    {isSubmitting ? 'Uploading & Submitting...' : 'Submit Request For Quote'}
                  </motion.button>
                </div>
              </motion.form>
            )}
          </div>
        </div>
      </div>

      {/* Custom Creations Section */}
      {!submitSuccess && customCreations.length > 0 && (
        <div className="py-16 bg-[#0E1012] border-t border-neutral-900">
          <div className="container mx-auto px-4 md:px-6">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12">
                <span className="text-[10px] uppercase font-black tracking-widest text-primary">Inspiration</span>
                <h2 className="text-2xl md:text-3xl font-black uppercase text-white mt-2 mb-3">Our Custom Creations</h2>
                <p className="text-secondary-text text-sm max-w-xl mx-auto leading-relaxed">
                  Get inspired by high-quality functional parts, cosplay props, and scale miniature creations we have printed.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {customCreations.map((prod) => {
                  const primaryImg = prod.image || (prod.images && prod.images[0]) || '/placeholder.jpg'
                  return (
                    <div 
                      key={prod.id}
                      className="group border border-neutral-850 bg-neutral-900/20 hover:border-neutral-800 rounded-2xl smooth-transition p-5 shadow flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-video rounded-xl overflow-hidden bg-neutral-950 mb-4 border border-neutral-900 relative">
                          <img 
                            src={primaryImg} 
                            alt={prod.name} 
                            className="w-full h-full object-cover group-hover:scale-102 smooth-transition" 
                          />
                        </div>
                        <h4 className="font-bold text-base text-white mb-2 group-hover:text-primary smooth-transition">{prod.name}</h4>
                        <p className="text-xs text-secondary-text leading-relaxed line-clamp-3 mb-4">{prod.description}</p>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-neutral-850">
                        <span className="text-sm font-black text-primary">₹{prod.price}</span>
                        <button
                          type="button"
                          onClick={() => handleRequestSimilar(prod.name)}
                          className="px-3.5 py-1.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-primary/90 transition-colors cursor-pointer"
                        >
                          Request Similar
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </main>
  )
}
