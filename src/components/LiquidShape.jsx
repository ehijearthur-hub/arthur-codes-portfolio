import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Each form gives the distance from the centre in a direction (x, y, z) at time t
const FORMS = [
  // liquid blob
  { color: '#ffffff', rough: 0.12, radius: (x, y, z, t) =>
    1.4 * (1 + 0.13 * Math.sin(2.9 * x + t * 2) * Math.sin(3.4 * y + t * 1.4) + 0.09 * Math.sin(4.2 * z + 2.8 * y - t * 1.7)) },
  // soft rounded cube
  { color: '#ffffff', rough: 0.1, radius: (x, y, z) => 1.18 / Math.pow(x ** 6 + y ** 6 + z ** 6, 1 / 6) },
  // smooth rippling orb
  { color: '#ffffff', rough: 0.05, radius: (x, y, z, t) => 1.38 * (1 + 0.035 * Math.sin(11 * y + t * 4)) },
  // dark crumpled rock
  { color: '#4a4556', rough: 0.28, radius: (x, y, z, t) =>
    1.35 * (1 + 0.12 * Math.sin(5 * x + t) * Math.sin(6 * y - t) + 0.09 * Math.sin(8 * z + 4 * x + t)) },
]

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
      camera.position.z = 5.6

      // Reflections: purple, coral and white light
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

      const geometry = new THREE.SphereGeometry(1, 96, 96)
      const base = geometry.attributes.position.array.slice()
      const material = new THREE.MeshStandardMaterial({ metalness: 1, envMap: env.texture, envMapIntensity: 1.7 })
      const mesh = new THREE.Mesh(geometry, material)
      scene.add(mesh)
      const colorA = new THREE.Color()
      const colorB = new THREE.Color()

      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      let width = 0
      let from = 0
      let to = 0
      let changed = -5000
      let away = false
      let now = 0
      const next = () => {
        from = to
        to = (to + 1) % FORMS.length
        changed = now
      }

      const draw = (time) => {
        raf = requestAnimationFrame(draw)
        now = time || 0
        if (window.scrollY > window.innerHeight * 0.6) away = true
        const box = canvas.getBoundingClientRect()
        if (box.bottom < 0 || box.top > window.innerHeight) return
        // A new form after scrolling back up, or every 10 seconds
        if (!still && ((away && window.scrollY < window.innerHeight * 0.3) || now - changed > 10000)) {
          if (now > 1000) next()
          else changed = now
          away = false
        }
        if (canvas.clientWidth !== width) {
          width = canvas.clientWidth
          renderer.setSize(width, width, false)
        }
        const t = still ? 2 : now * 0.0006
        const step = Math.min(1, Math.max(0, (now - changed) / 1800))
        const mix = step * step * (3 - 2 * step)
        const a = FORMS[from]
        const b = FORMS[to]
        const position = geometry.attributes.position
        for (let i = 0; i < position.count; i++) {
          const x = base[i * 3]
          const y = base[i * 3 + 1]
          const z = base[i * 3 + 2]
          const ra = a.radius(x, y, z, t)
          const r = ra + (b.radius(x, y, z, t) - ra) * mix
          position.setXYZ(i, x * r, y * r, z * r)
        }
        position.needsUpdate = true
        geometry.computeVertexNormals()
        material.color.copy(colorA.set(a.color)).lerp(colorB.set(b.color), mix)
        material.roughness = a.rough + (b.rough - a.rough) * mix
        // Sway while keeping the sphere's seam at the back
        mesh.rotation.set(0.45, -Math.PI / 2 + 0.6 + Math.sin(t * 0.6) * 0.4, Math.sin(t * 0.5) * 0.25)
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
