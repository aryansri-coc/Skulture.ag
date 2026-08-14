'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Upload, X, Loader2, ZoomIn, ZoomOut, RotateCw, Move, Check, FileImage } from 'lucide-react'
import api from '@/lib/api'

interface ProductTemplateEditorProps {
  isOpen: boolean
  onClose: () => void
  onSave: (imageUrl: string) => void
  defaultName?: string
  defaultDescription?: string
  defaultMaterial?: string
}

export function ProductTemplateEditor({
  isOpen,
  onClose,
  onSave,
  defaultName = '',
  defaultDescription = '',
  defaultMaterial = ''
}: ProductTemplateEditorProps) {
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState<string>('')
  
  // Controls
  const [zoom, setZoom] = useState<number>(0.8)
  const [rotation, setRotation] = useState<number>(0)
  const [offsetX, setOffsetX] = useState<number>(0)
  const [offsetY, setOffsetY] = useState<number>(0)
  const [innerPadding, setInnerPadding] = useState<number>(20)
  const [showBorder, setShowBorder] = useState<boolean>(true)
  const [bgColor, setBgColor] = useState<string>('#ffffff')

  // Crop controls (%)
  const [cropTop, setCropTop] = useState<number>(0)
  const [cropBottom, setCropBottom] = useState<number>(0)
  const [cropLeft, setCropLeft] = useState<number>(0)
  const [cropRight, setCropRight] = useState<number>(0)


  // Text overlays
  const [name, setName] = useState<string>(defaultName)
  const [material, setMaterial] = useState<string>(defaultMaterial || 'MATERIAL: PLA+')
  const [description, setDescription] = useState<string>(defaultDescription)
  const [subTextLeft, setSubTextLeft] = useState<string>('3D PRINTED')
  const [subTextRight, setSubTextRight] = useState<string>('MADE TO ORDER')

  const [isUploading, setIsUploading] = useState(false)
  const [isDraggingImage, setIsDraggingImage] = useState(false)
  const dragStart = useRef({ x: 0, y: 0 })

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const templateImgRef = useRef<HTMLImageElement | null>(null)
  const productImgRef = useRef<HTMLImageElement | null>(null)

  // Initialize Name / Description defaults when opened
  useEffect(() => {
    if (isOpen) {
      setName(defaultName)
      setDescription(defaultDescription)
      if (defaultMaterial) {
        setMaterial(defaultMaterial.toUpperCase().startsWith('MATERIAL:') ? defaultMaterial : `MATERIAL: ${defaultMaterial}`)
      }
    }
  }, [isOpen, defaultName, defaultDescription, defaultMaterial])

  // Load Template image
  useEffect(() => {
    const img = new Image()
    img.src = '/product-template.png?v=' + Date.now()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      templateImgRef.current = img
      drawCanvas()
    }
  }, [])

  // Load Product image when url changes
  useEffect(() => {
    if (!imageUrl) {
      productImgRef.current = null
      drawCanvas()
      return
    }
    const img = new Image()
    img.src = imageUrl
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      productImgRef.current = img
      drawCanvas()
    }
  }, [imageUrl])

  // Redraw canvas on any parameter change
  useEffect(() => {
    drawCanvas()
  }, [zoom, rotation, offsetX, offsetY, innerPadding, showBorder, bgColor, name, material, description, subTextLeft, subTextRight, cropTop, cropBottom, cropLeft, cropRight])


  const drawCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Base dimension: 1080x1080 square
    canvas.width = 1080
    canvas.height = 1080

    // 1. Draw Template background
    if (templateImgRef.current) {
      ctx.drawImage(templateImgRef.current, 0, 0, 1080, 1080)
    }

    // 2. Draw Product Image in the middle area
    if (productImgRef.current) {
      const img = productImgRef.current
      
      // Center area boundary: top=120, bottom=830, height=710, width=1080
      const cCenterX = 1080 / 2
      const cCenterY = 120 + (710 / 2)

      // Calculate cropped source coordinates
      const sx = (cropLeft / 100) * img.width
      const sy = (cropTop / 100) * img.height
      const sw = img.width - sx - ((cropRight / 100) * img.width)
      const sh = img.height - sy - ((cropBottom / 100) * img.height)
      
      // Prevent negative width/height
      const finalSw = Math.max(1, sw)
      const finalSh = Math.max(1, sh)
      
      // Calculate drawing size based on cropped aspect ratio
      const maxW = 750 // max width of the inner product box
      const maxH = 550 // max height of the inner product box
      let w = finalSw
      let h = finalSh
      const ratio = w / h
      if (w > maxW) {
        w = maxW
        h = w / ratio
      }
      if (h > maxH) {
        h = maxH
        w = h * ratio
      }

      // Add zoom
      const drawW = w * zoom
      const drawH = h * zoom

      ctx.save()
      
      // Create translation / rotation
      ctx.translate(cCenterX + offsetX, cCenterY + offsetY)
      ctx.rotate((rotation * Math.PI) / 180)

      // Draw background padding box
      if (showBorder) {
        const boxW = drawW + innerPadding * 2
        const boxH = drawH + innerPadding * 2
        ctx.fillStyle = bgColor
        ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH)
        
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 4
        ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH)
      }

      // Draw actual cropped product image
      ctx.drawImage(img, sx, sy, finalSw, finalSh, -drawW / 2, -drawH / 2, drawW, drawH)
      
      ctx.restore()
    }

    // 3. Draw text overlays at the bottom (Custom styling matching the demo)
    // Red divider line at y=120 and Gray divider line at y=830 are in template
    
    // Clear/Cover the pre-existing template text in the footer with a black rectangle
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 835, 1080, 245)

    // Name (y=900)
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'

    // Dynamically calculate font size to prevent overlapping with material text
    const materialWidth = ctx.measureText(material.toUpperCase()).width
    const maxNameWidth = (940 - materialWidth - 40) - 140 // 40px buffer

    let fontSize = 68
    ctx.font = `800 ${fontSize}px "Outfit", "Inter", sans-serif`
    while (ctx.measureText(name.toUpperCase()).width > maxNameWidth && fontSize > 28) {
      fontSize -= 2
      ctx.font = `800 ${fontSize}px "Outfit", "Inter", sans-serif`
    }

    // Draw Name
    ctx.fillText(name.toUpperCase(), 140, 900)

    // Material (y=900, right aligned)
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 24px "Outfit", "Inter", sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(material.toUpperCase(), 940, 900)

    // Description (y=960)
    ctx.fillStyle = '#9e9e9e'
    ctx.font = '500 28px "Outfit", "Inter", sans-serif'
    ctx.textAlign = 'left'
    // Split description or wrap if too long
    const descText = description.length > 55 ? description.substring(0, 52) + '...' : description
    ctx.fillText(descText.toUpperCase(), 140, 960)

    // Subtext Left (y=1025)
    ctx.fillStyle = '#e0e0e0'
    ctx.font = '700 20px "Outfit", "Inter", sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(subTextLeft.toUpperCase(), 140, 1025)

    // Subtext Right (y=1025)
    ctx.fillStyle = '#e0e0e0'
    ctx.font = '700 20px "Outfit", "Inter", sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(subTextRight.toUpperCase(), 940, 1025)
  }

  // Handle Dragging image over preview area to adjust offset
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDraggingImage(true)
    dragStart.current = { x: e.clientX, y: e.clientY }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingImage || !productImgRef.current) return
    const deltaX = e.clientX - dragStart.current.x
    const deltaY = e.clientY - dragStart.current.y
    setOffsetX(prev => prev + deltaX * 1.5) // scale factor for canvas size
    setOffsetY(prev => prev + deltaY * 1.5)
    dragStart.current = { x: e.clientX, y: e.clientY }
  }

  const handleMouseUpOrLeave = () => {
    setIsDraggingImage(false)
  }

  // File Upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const url = URL.createObjectURL(file)
      setImageUrl(url)
    }
  }

  const handleGenerateAndSave = async () => {
    const canvas = canvasRef.current
    if (!canvas) return

    try {
      setIsUploading(true)
      
      // Convert canvas to blob
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/png')
      })

      if (!blob) {
        alert('Failed to generate image from canvas')
        return
      }

      // Create File object from blob
      const finalFile = new File([blob], `composite_${Date.now()}.png`, { type: 'image/png' })
      
      const uploadFormData = new FormData()
      uploadFormData.append('file', finalFile)

      const res = await api.post('/upload/product-image', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      if (res.data?.success && res.data?.data?.url) {
        onSave(res.data.data.url)
        onClose()
      } else {
        alert('Image upload failed')
      }
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Error processing combined image')
    } finally {
      setIsUploading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-secondary-bg border border-border w-full max-w-5xl rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Left Side: Preview Canvas */}
        <div className="flex-1 bg-black p-6 flex flex-col items-center justify-center border-r border-border relative select-none">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-muted-text uppercase tracking-widest">Interactive Canvas Preview</span>
            {productImgRef.current && (
              <span className="text-[9px] text-primary flex items-center gap-1">
                <Move className="w-3 h-3" /> Drag image to position
              </span>
            )}
          </div>
          
          <div className="relative aspect-square w-full max-w-[400px] border border-border bg-neutral-900 rounded overflow-hidden">
            <canvas
              ref={canvasRef}
              className={`w-full h-full object-contain cursor-grab ${isDraggingImage ? 'cursor-grabbing' : ''}`}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUpOrLeave}
              onMouseLeave={handleMouseUpOrLeave}
            />
            
            {!imageUrl && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-neutral-900/90 pointer-events-none">
                <FileImage className="w-10 h-10 text-muted-text mb-2" />
                <p className="text-xs font-bold text-primary-text uppercase tracking-wider">No Product Image Loaded</p>
                <p className="text-[10px] text-muted-text mt-1">Upload a product photo on the right to start editing</p>
              </div>
            )}
          </div>
          
          <p className="text-[9px] text-muted-text mt-4 text-center">Output resolution will be premium high-definition (1080 x 1080px)</p>
        </div>

        {/* Right Side: Editor Controls */}
        <div className="w-full md:w-[450px] p-6 flex flex-col overflow-y-auto bg-secondary/30">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-primary-text">Template Overlay Editor</h3>
              <p className="text-[10px] text-muted-text uppercase tracking-widest">Adjust and composite your product photo</p>
            </div>
            <button 
              onClick={onClose}
              className="p-1 text-muted-text hover:text-primary-text border border-transparent hover:border-border rounded smooth-transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-5 flex-1 text-xs">
            {/* Image Selector */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-secondary-text uppercase tracking-wider">Product Photo</label>
              <div className="flex gap-3">
                <label className="flex-1 flex items-center justify-center gap-2 border border-dashed border-border rounded-lg p-3 hover:border-primary/50 bg-secondary/50 hover:bg-secondary cursor-pointer smooth-transition">
                  <Upload className="w-4 h-4 text-muted-text" />
                  <span className="font-semibold text-[11px] text-primary-text">
                    {imageFile ? imageFile.name : 'Choose raw photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.heic,.heif"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
                {imageUrl && (
                  <button
                    onClick={() => {
                      setImageFile(null)
                      setImageUrl('')
                    }}
                    className="p-3 border border-border text-red-500 hover:bg-red-500/10 rounded-lg smooth-transition"
                    title="Remove Photo"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {imageUrl && (
              <>
                {/* Visual Adjustments */}
                <div className="border-t border-border/60 pt-4 space-y-4">
                  <h4 className="text-[10px] font-bold text-secondary-text uppercase tracking-wider">Placement Controls</h4>
                  
                  {/* Zoom Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] text-muted-text uppercase font-semibold">
                      <span>Zoom / Scale</span>
                      <span>{Math.round(zoom * 100)}%</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <ZoomOut className="w-4 h-4 text-muted-text" />
                      <input
                        type="range"
                        min="0.1"
                        max="2.5"
                        step="0.01"
                        value={zoom}
                        onChange={(e) => setZoom(parseFloat(e.target.value))}
                        className="flex-1 accent-primary bg-secondary h-1 rounded"
                      />
                      <ZoomIn className="w-4 h-4 text-muted-text" />
                    </div>
                  </div>

                  {/* Rotation Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] text-muted-text uppercase font-semibold">
                      <span>Rotation</span>
                      <span>{rotation}°</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <RotateCw className="w-4 h-4 text-muted-text" />
                      <input
                        type="range"
                        min="0"
                        max="360"
                        step="1"
                        value={rotation}
                        onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                        className="flex-1 accent-primary bg-secondary h-1 rounded"
                      />
                    </div>
                  </div>

                  {/* Border Frame controls */}
                  <div className="grid grid-cols-2 gap-4">
                    <label className="flex items-center gap-2 font-semibold text-[10px] uppercase text-secondary-text cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showBorder}
                        onChange={(e) => setShowBorder(e.target.checked)}
                        className="rounded border-border bg-secondary text-primary focus:ring-primary w-3.5 h-3.5"
                      />
                      <span>Draw White Box</span>
                    </label>

                    {showBorder && (
                      <div className="space-y-1">
                        <label className="block text-[8px] font-bold text-muted-text uppercase tracking-wider">Padding ({innerPadding}px)</label>
                        <input
                          type="range"
                          min="0"
                          max="80"
                          step="1"
                          value={innerPadding}
                          onChange={(e) => setInnerPadding(parseInt(e.target.value, 10))}
                          className="w-full accent-primary bg-secondary h-1 rounded"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Crop Photo Controls */}
                <div className="border-t border-border/60 pt-4 space-y-3.5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[10px] font-bold text-secondary-text uppercase tracking-wider">Crop Photo (Margin %)</h4>
                    {(cropTop > 0 || cropBottom > 0 || cropLeft > 0 || cropRight > 0) && (
                      <button
                        type="button"
                        onClick={() => {
                          setCropTop(0)
                          setCropBottom(0)
                          setCropLeft(0)
                          setCropRight(0)
                        }}
                        className="text-[9px] text-red-500 font-bold hover:underline"
                      >
                        Reset Crop
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] text-muted-text font-semibold">
                        <span>Crop Top</span>
                        <span>{cropTop}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="90"
                        value={cropTop}
                        onChange={(e) => setCropTop(parseInt(e.target.value, 10))}
                        className="w-full accent-primary bg-secondary h-1 rounded"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] text-muted-text font-semibold">
                        <span>Crop Bottom</span>
                        <span>{cropBottom}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="90"
                        value={cropBottom}
                        onChange={(e) => setCropBottom(parseInt(e.target.value, 10))}
                        className="w-full accent-primary bg-secondary h-1 rounded"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] text-muted-text font-semibold">
                        <span>Crop Left</span>
                        <span>{cropLeft}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="90"
                        value={cropLeft}
                        onChange={(e) => setCropLeft(parseInt(e.target.value, 10))}
                        className="w-full accent-primary bg-secondary h-1 rounded"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] text-muted-text font-semibold">
                        <span>Crop Right</span>
                        <span>{cropRight}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="90"
                        value={cropRight}
                        onChange={(e) => setCropRight(parseInt(e.target.value, 10))}
                        className="w-full accent-primary bg-secondary h-1 rounded"
                      />
                    </div>
                  </div>
                </div>
              </>

            )}

            {/* Text Overlays */}
            <div className="border-t border-border/60 pt-4 space-y-3.5">
              <h4 className="text-[10px] font-bold text-secondary-text uppercase tracking-wider">Branding & Text Overlays</h4>
              
              {/* Product Name */}
              <div className="space-y-1">
                <label className="block text-[9px] font-bold text-muted-text uppercase tracking-wider">Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. SHAURYAM"
                  className="w-full px-3 py-2 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50 text-[11px]"
                />
              </div>

              {/* Material */}
              <div className="space-y-1">
                <label className="block text-[9px] font-bold text-muted-text uppercase tracking-wider">Material / Filament Type</label>
                <input
                  type="text"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  placeholder="MATERIAL: PLA+"
                  className="w-full px-3 py-2 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50 text-[11px]"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-[9px] font-bold text-muted-text uppercase tracking-wider">Short Sub-heading / Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="BALIDAN PARAM DHARMA"
                  className="w-full px-3 py-2 bg-secondary border border-border text-primary-text focus:outline-none focus:border-primary/50 text-[11px]"
                />
              </div>

              {/* Secondary Subtexts */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[8px] font-bold text-muted-text uppercase tracking-wider">Bottom Left</label>
                  <input
                    type="text"
                    value={subTextLeft}
                    onChange={(e) => setSubTextLeft(e.target.value)}
                    className="w-full px-2 py-1.5 bg-secondary border border-border text-primary-text text-[10px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[8px] font-bold text-muted-text uppercase tracking-wider">Bottom Right</label>
                  <input
                    type="text"
                    value={subTextRight}
                    onChange={(e) => setSubTextRight(e.target.value)}
                    className="w-full px-2 py-1.5 bg-secondary border border-border text-primary-text text-[10px]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="border-t border-border/60 pt-6 mt-6 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-border hover:bg-secondary smooth-transition font-semibold text-[11px] uppercase tracking-wider rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              disabled={!imageUrl || isUploading}
              onClick={handleGenerateAndSave}
              className="px-5 py-2 bg-primary disabled:opacity-50 text-white hover:bg-primary/90 smooth-transition font-bold text-[11px] uppercase tracking-wider rounded-lg flex items-center gap-2 cursor-pointer shadow-md"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Generate & Save
                </>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
