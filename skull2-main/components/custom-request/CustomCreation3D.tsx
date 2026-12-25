'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export const CustomCreation3D = () => {
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth || 320
    const height = container.clientHeight || 220

    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    camera.position.set(0, 1.4, 5.2)
    camera.lookAt(0, 0.1, 0)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    container.appendChild(renderer.domElement)

    // Studio lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2)
    keyLight.position.set(4, 6, 5)
    scene.add(keyLight)

    const rimLight = new THREE.PointLight(0xe53935, 3.8, 16)
    rimLight.position.set(-3.5, 2.5, -2.5)
    scene.add(rimLight)

    const fillLight = new THREE.PointLight(0x94a3b8, 1.4, 14)
    fillLight.position.set(3.5, -1.5, 3)
    scene.add(fillLight)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    // Build plate
    const plateGeo = new THREE.CylinderGeometry(1.75, 1.85, 0.08, 48)
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x16181c,
      metalness: 0.85,
      roughness: 0.3,
    })
    const plateMesh = new THREE.Mesh(plateGeo, plateMat)
    plateMesh.position.y = -1.15
    rootGroup.add(plateMesh)

    const ringGeo = new THREE.RingGeometry(1.55, 1.58, 48)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xe53935,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
    })
    const ringMesh = new THREE.Mesh(ringGeo, ringMat)
    ringMesh.rotation.x = -Math.PI / 2
    ringMesh.position.y = -1.1
    rootGroup.add(ringMesh)

    // Sculpted CAD-to-Print centerpiece
    const modelGroup = new THREE.Group()
    modelGroup.position.y = 0.15
    rootGroup.add(modelGroup)

    const coreGeo = new THREE.IcosahedronGeometry(0.92, 1)
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x20232a,
      metalness: 0.4,
      roughness: 0.25,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
      flatShading: true,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    modelGroup.add(coreMesh)

    const wireGeo = new THREE.IcosahedronGeometry(0.94, 1)
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xe53935,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    })
    const wireMesh = new THREE.Mesh(wireGeo, wireMat)
    modelGroup.add(wireMesh)

    const orbitGeo = new THREE.TorusGeometry(1.38, 0.014, 16, 80)
    const orbitMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.35,
    })
    const orbitMesh = new THREE.Mesh(orbitGeo, orbitMat)
    orbitMesh.rotation.x = Math.PI / 2.5
    orbitMesh.rotation.y = Math.PI / 7
    modelGroup.add(orbitMesh)

    let targetRotX = 0
    let targetRotY = 0
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      targetRotY = nx * 0.4
      targetRotX = ny * 0.2
    }
    const handlePointerLeave = () => {
      targetRotX = 0
      targetRotY = 0
    }
    container.addEventListener('pointermove', handlePointerMove)
    container.addEventListener('pointerleave', handlePointerLeave)

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width
        const h = entry.contentRect.height
        if (w > 0 && h > 0) {
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h)
        }
      }
    })
    resizeObserver.observe(container)

    let animId = 0
    const startTime = performance.now()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const elapsed = (performance.now() - startTime) * 0.001

      modelGroup.rotation.y = elapsed * 0.45
      modelGroup.position.y = 0.15 + Math.sin(elapsed * 1.5) * 0.07
      orbitMesh.rotation.z = -elapsed * 0.35

      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.06
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      resizeObserver.disconnect()
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
      plateGeo.dispose()
      plateMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
      coreGeo.dispose()
      coreMat.dispose()
      wireGeo.dispose()
      wireMat.dispose()
      orbitGeo.dispose()
      orbitMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="w-full h-[200px] md:h-[220px] relative cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D custom creation model"
    />
  )
}
