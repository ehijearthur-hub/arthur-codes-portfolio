import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function LiquidShape() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    let renderer, raf
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
      renderer.outputEncoding = THREE.sRGBEncoding
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20)
      camera.position.z = 5.4

      // Reflections: a painted sky of purple, coral and white light
      const sky = document.createElement('canvas')
      sky.width = 512
      sky.height = 256
      const g = sky.getContext('2d')
      g.fillStyle = '#0b0614'
      g.fillRect(0, 0, 512, 256)
      ;[[60, 70, '#a66bff', 110], [200, 190, '#ff7a66', 100], [300, 50, '#ffffff', 70],
        [390, 140, '#5b7cff', 100], [480, 90, '#ffb3d9', 90]].forEach(([x, y, color, r]) => {
        const light = g.createRadialGradient(x, y, 0, x, y, r)
        light.addColorStop(0, color)
        light.addColorStop(1, 'rgba(0,0,0,0)')
        g.fillStyle = light
        g.fillRect(0, 0, 512, 256)
      })
      const texture = new THREE.CanvasTexture(sky)
      texture.encoding = THREE.sRGBEncoding
      texture.mapping = THREE.EquirectangularReflectionMapping
      const pmrem = new THREE.PMREMGenerator(renderer)
      const env = pmrem.fromEquirectangular(texture)

      const geometry = new THREE.SphereGeometry(1.4, 96, 96)
      const base = geometry.attributes.position.array.slice()
      const material = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.12, envMap: env.texture, envMapIntensity: 1.7 })
      const mesh = new THREE.Mesh(geometry, material)
      mesh.rotation.y = -Math.PI / 2 // keeps the sphere's seam at the back
      scene.add(mesh)

      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      let width = 0
      const draw = (time) => {
        if (!still) raf = requestAnimationFrame(draw)
        const box = canvas.getBoundingClientRect()
        if (box.bottom < 0 || box.top > window.innerHeight) return
        if (canvas.clientWidth !== width) {
          width = canvas.clientWidth
          renderer.setSize(width, width, false)
        }
        const t = still ? 2 : (time || 0) * 0.0006
        const position = geometry.attributes.position
        for (let i = 0; i < position.count; i++) {
          const x = base[i * 3]
          const y = base[i * 3 + 1]
          const z = base[i * 3 + 2]
          const s = 1 + 0.13 * Math.sin(2.1 * x + t * 2) * Math.sin(2.4 * y + t * 1.4) + 0.09 * Math.sin(3 * z + 2 * y - t * 1.7)
          position.setXYZ(i, x * s, y * s, z * s)
        }
        position.needsUpdate = true
        geometry.computeVertexNormals()
        mesh.rotation.z = Math.sin(t * 0.5) * 0.3 + window.scrollY * 0.001
        renderer.render(scene, camera)
      }
      draw(0)
      return () => {
        cancelAnimationFrame(raf)
        geometry.dispose()
        material.dispose()
        texture.dispose()
        env.dispose()
        pmrem.dispose()
        renderer.dispose()
      }
    } catch {
      // No WebGL: show a soft glowing orb instead
      canvas.style.background = 'radial-gradient(circle at 35% 30%, #fff, #a66bff 25%, #2a0f52 60%, transparent 70%)'
    }
  }, [])
  return <canvas ref={ref} className="liquid" aria-hidden="true" />
}
