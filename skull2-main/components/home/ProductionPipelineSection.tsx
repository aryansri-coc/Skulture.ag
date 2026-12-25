'use client'

import { useState, useEffect, useRef } from 'react'
import * as THREE from 'three'
import {
  Printer,
  Package,
  Truck,
  Activity,
  CheckCircle2,
  ChevronRight,
  Maximize2
} from 'lucide-react'

const PIPELINE_STEPS = [
  {
    id: 'print',
    step: '01',
    title: 'Precision 3D Print',
    subtitle: 'Micro-Layer Additive Synthesis',
    description: 'Layer-by-layer industrial manufacturing with sub-50-micron tolerance and high-tensile composite filaments.',
    icon: Printer,
    active: true,
  },
  {
    id: 'pack',
    step: '02',
    title: 'Custom Armor Pack',
    subtitle: 'Impact-Dampened Sealing',
    description: 'Laser-cut custom EVA foam cradle, climate-sealed outer armor, and tamper-evident serialized collector badge.',
    icon: Package,
    active: false,
  },
  {
    id: 'deliver',
    step: '03',
    title: 'Express Dispatch',
    subtitle: 'Real-Time Telemetry Tracking',
    description: 'Instant priority air handover with end-to-end live GPS tracking straight to your doorstep.',
    icon: Truck,
    active: false,
  },
]

export const ProductionPipelineSection = () => {
  const [selectedStep, setSelectedStep] = useState<string>('print')
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // Dedicated Three.js 3D Printing Simulation
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const width = canvas.clientWidth || 500
    const height = canvas.clientHeight || 380

    // Scene & Camera
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    camera.position.set(0, 1.35, 4.2)
    camera.lookAt(0, 0, 0)

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.localClippingEnabled = true

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4)
    scene.add(ambientLight)

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.8)
    mainLight.position.set(4, 7, 5)
    scene.add(mainLight)

    const rimLight = new THREE.DirectionalLight(0xdc2626, 2.5)
    rimLight.position.set(-4, 3, -4)
    scene.add(rimLight)

    const topFill = new THREE.DirectionalLight(0x94a3b8, 1.2)
    topFill.position.set(0, 6, 0)
    scene.add(topFill)

    const laserLight = new THREE.PointLight(0xdc2626, 4.0, 4)
    laserLight.position.set(0, 0.5, 0)
    scene.add(laserLight)

    // Master 3D Print Group
    const printGroup = new THREE.Group()
    scene.add(printGroup)

    // A. Heated Build Plate
    const plateGeo = new THREE.BoxGeometry(2.5, 0.08, 2.5)
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x22262c,
      roughness: 0.3,
      metalness: 0.8,
    })
    const plate = new THREE.Mesh(plateGeo, plateMat)
    plate.position.y = -0.7
    printGroup.add(plate)

    const gridHelper = new THREE.GridHelper(2.4, 12, 0xdc2626, 0x475569)
    gridHelper.position.y = -0.65
    printGroup.add(gridHelper)

    // B. Gantry Pillars & Crossbar
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.2 })
    const pillar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.85, 12), pillarMat)
    pillar1.position.set(-1.2, 0.22, 0)
    const pillar2 = pillar1.clone()
    pillar2.position.x = 1.2
    printGroup.add(pillar1, pillar2)

    const gantryBar = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.06, 0.08), pillarMat)
    gantryBar.position.y = 0.4
    printGroup.add(gantryBar)

    // C. Extruder Carriage & Brass Nozzle
    const extruderMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.5, roughness: 0.3 })
    const extruder = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.28), extruderMat)
    const nozzle = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.15, 16),
      new THREE.MeshStandardMaterial({ color: 0xffb703, metalness: 0.9, roughness: 0.2 })
    )
    nozzle.rotation.x = Math.PI
    nozzle.position.y = -0.16
    extruder.add(nozzle)
    extruder.position.set(0, 0.4, 0)
    printGroup.add(extruder)

    // D. Sliced Printed Artifact (Layer-by-layer dynamic building)
    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
    const artifactGeo = new THREE.IcosahedronGeometry(0.72, 1)
    const artifactMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.2,
      metalness: 0.4,
      clippingPlanes: [clipPlane],
      clipShadows: true,
    })
    const artifactWire = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      wireframe: true,
      clippingPlanes: [clipPlane],
    })
    const printedMesh = new THREE.Mesh(artifactGeo, artifactMat)
    const wireMesh = new THREE.Mesh(artifactGeo, artifactWire)
    printedMesh.position.y = -0.05
    wireMesh.position.y = -0.05
    printGroup.add(printedMesh, wireMesh)

    // E. Laser Slicing Ring Tracing Layer Contour
    const laserRingGeo = new THREE.TorusGeometry(0.74, 0.015, 8, 36)
    const laserRingMat = new THREE.MeshBasicMaterial({ color: 0xff2233 })
    const laserRing = new THREE.Mesh(laserRingGeo, laserRingMat)
    laserRing.rotation.x = Math.PI / 2
    printGroup.add(laserRing)

    // F. Molten Extrusion Sparks at Nozzle Tip
    const sparksCount = 28
    const sparkGeo = new THREE.BufferGeometry()
    const sparkPos = new Float32Array(sparksCount * 3)
    for (let i = 0; i < sparksCount * 3; i++) {
      sparkPos[i] = (Math.random() - 0.5) * 0.2
    }
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3))
    const sparkMat = new THREE.PointsMaterial({ color: 0xff3344, size: 0.035, transparent: true, opacity: 0.9 })
    const sparkParticles = new THREE.Points(sparkGeo, sparkMat)
    printGroup.add(sparkParticles)

    // Interactive pointer tilt
    let mouseX = 0
    let mouseY = 0

    const handlePointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1
      mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1
    }

    canvas.addEventListener('mousemove', handlePointerMove)

    // Animation Loop
    const startTime = performance.now()
    let animFrameId: number

    const render = () => {
      animFrameId = requestAnimationFrame(render)
      const t = (performance.now() - startTime) * 0.001

      // Smooth camera tilt tracking user cursor
      camera.position.x += (mouseX * 0.45 - camera.position.x) * 0.05
      camera.position.y += (1.35 + mouseY * 0.25 - camera.position.y) * 0.05
      camera.lookAt(0, 0, 0)

      // Additive manufacturing layer slicing oscillation
      const layerPhase = (Math.sin(t * 0.8) + 1) / 2
      const sliceY = -0.62 + layerPhase * 1.25

      clipPlane.constant = sliceY
      gantryBar.position.y = sliceY + 0.18
      extruder.position.y = sliceY + 0.18

      // Nozzle toolpath movement
      const nozzleX = Math.cos(t * 5.2) * 0.48
      const nozzleZ = Math.sin(t * 7.2) * 0.38
      extruder.position.x = nozzleX
      extruder.position.z = nozzleZ

      laserLight.position.set(nozzleX, sliceY + 0.1, nozzleZ)

      laserRing.position.y = sliceY
      laserRing.scale.setScalar(0.72 + Math.sin(t * 4) * 0.04)

      // Rotate printed artifact slowly for 360-degree inspection
      printedMesh.rotation.y = t * 0.3
      wireMesh.rotation.y = t * 0.3

      // Spark embers flicker downwards
      const posAttr = sparkParticles.geometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < sparksCount; i++) {
        let py = posAttr.getY(i) - 0.02
        if (py < -0.2) py = 0
        posAttr.setY(i, py)
        posAttr.setX(i, nozzleX + (Math.random() - 0.5) * 0.1)
        posAttr.setZ(i, nozzleZ + (Math.random() - 0.5) * 0.1)
      }
      posAttr.needsUpdate = true

      renderer.render(scene, camera)
    }

    render()

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      if (!canvas) return
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(canvas)

    // Cleanup
    return () => {
      cancelAnimationFrame(animFrameId)
      canvas.removeEventListener('mousemove', handlePointerMove)
      resizeObserver.disconnect()
      renderer.dispose()

      plateGeo.dispose()
      plateMat.dispose()
      artifactGeo.dispose()
      artifactMat.dispose()
      artifactWire.dispose()
      laserRingGeo.dispose()
      laserRingMat.dispose()
      sparkGeo.dispose()
      sparkMat.dispose()
      pillar1.geometry.dispose()
      pillarMat.dispose()
      gantryBar.geometry.dispose()
      extruder.geometry.dispose()
      extruderMat.dispose()
      nozzle.geometry.dispose()
    }
  }, [])

  return (
    <section
      id="production-pipeline"
      className="py-12 md:py-16 bg-background bg-drafting-grid border-b border-border relative overflow-hidden"
    >
      {/* Background ambient glow highlights */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 bg-primary/8 blur-3xl pointer-events-none rounded-full" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 blur-3xl pointer-events-none rounded-full" />

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        {/* Compact Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-mono font-semibold tracking-wider uppercase mb-2">
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              Direct Craft Pipeline
            </div>
            <h2 className="heading-3 text-primary-text font-bold tracking-tight">
              From Code To Physical Reality
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-secondary-text max-w-md font-mono">
            Every piece is precision 3D printed in micro-layers, impact-armored, and priority dispatched.
          </p>
        </div>

        {/* Main Grid: Clean & Compact (5 cols Steps / 7 cols 3D Print Simulation) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left Column: 3 Clean Pipeline Stages (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-center gap-3">
            {PIPELINE_STEPS.map((step) => {
              const Icon = step.icon
              const isSelected = selectedStep === step.id

              return (
                <div
                  key={step.id}
                  onClick={() => setSelectedStep(step.id)}
                  className={`w-full p-4 rounded-xl border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                    isSelected
                      ? 'bg-card border-primary/40 shadow-lg shadow-primary/5 ring-1 ring-primary/20'
                      : 'bg-card/40 hover:bg-card border-border hover:border-primary/20'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors mt-0.5 ${
                        isSelected
                          ? 'bg-primary text-white shadow-sm shadow-primary/30'
                          : 'bg-secondary text-secondary-text'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-primary font-bold">
                          PHASE {step.step}
                        </span>
                        <span className="text-xs text-muted-text">•</span>
                        <h3 className="text-sm font-bold text-primary-text truncate">{step.title}</h3>
                      </div>
                      <p className="text-[11px] font-mono text-muted-text mt-0.5">
                        {step.subtitle}
                      </p>
                      <p className="text-xs text-secondary-text mt-1.5 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right Column: Three.js Live 3D Printing Simulation (7 cols) */}
          <div className="lg:col-span-7 rounded-2xl bg-gradient-to-b from-card to-secondary/80 border border-border/80 relative overflow-hidden flex flex-col h-[360px] sm:h-[400px] shadow-xl">
            {/* Top Canvas Bar HUD */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-20">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-secondary/85 backdrop-blur-md border border-border text-[11px] font-mono text-primary-text">
                <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                <span className="w-2 h-2 rounded-full bg-primary absolute" />
                <span className="uppercase ml-1 tracking-wider text-[10px] text-muted-text font-bold">
                  SIMULATION:
                </span>
                <span className="font-bold text-white uppercase">LIVE 3D PRINT</span>
              </div>

              <div className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-secondary/85 backdrop-blur-md border border-border text-[10px] font-mono text-secondary-text">
                <Maximize2 className="w-3 h-3 text-primary" />
                <span>Drag / Hover to Orbit</span>
              </div>
            </div>

            {/* Three.js Canvas */}
            <div className="w-full h-full flex-1 relative cursor-grab active:cursor-grabbing">
              <canvas
                ref={canvasRef}
                className="w-full h-full block"
                style={{ touchAction: 'none' }}
              />

              {/* Bottom telemetry overlay */}
              <div className="absolute bottom-3 left-3 text-[10px] font-mono text-muted-text pointer-events-none">
                SYS_VER: 3.8.4_WebGL2 // ADDITIVE_SLICING: ACTIVE
              </div>

              <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-[10px] font-mono text-secondary-text pointer-events-none">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                <span>Sub-50 Micron Tolerance</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
