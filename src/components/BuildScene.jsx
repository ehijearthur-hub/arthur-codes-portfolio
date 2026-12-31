import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

function rnd(n) {
  const v = Math.sin(n * 91.7) * 43758.5
  return v - Math.floor(v)
}

function cl(v) {
  return Math.max(0, Math.min(1, v))
}

function ease(v) {
  return 1 - Math.pow(1 - v, 3)
}

export default function BuildScene() {
  const secRef = useRef(null)
  const canvasRef = useRef(null)
  const capRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const sec = secRef.current
    const canvas = canvasRef.current
    const cap = capRef.current
    if (!sec || !canvas || !cap) return

    let rafId = 0
    let R = null
    const geometries = []
    const materials = []
    const textures = []

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let still = mediaQuery.matches
    const onMotionChange = (e) => {
      still = e.matches
    }
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', onMotionChange)
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(onMotionChange)
    }

    try {
      const T = THREE
      const isPhone =
        window.innerWidth <= 640 || window.matchMedia('(pointer: coarse)').matches
      const isLowSpec =
        (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
        (navigator.deviceMemory && navigator.deviceMemory <= 4)
      const isWeakPhone = isPhone && isLowSpec
      const maxDpr = isWeakPhone ? 1.25 : isPhone ? 2 : 1.7
      const shadowSize = isWeakPhone ? 512 : 1024

      R = new T.WebGLRenderer({ canvas, antialias: true })
      R.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
      R.shadowMap.enabled = true
      R.shadowMap.type = T.PCFSoftShadowMap
      R.toneMapping = T.ACESFilmicToneMapping
      R.outputEncoding = T.sRGBEncoding

      const S = new T.Scene()
      S.background = new T.Color('#12042a')
      S.fog = new T.Fog('#12042a', 45, 95)

      const cam = new T.PerspectiveCamera(45, 1, 0.5, 200)

      S.add(new T.HemisphereLight('#a98bff', '#1a0830', 0.55))
      const sun = new T.DirectionalLight('#ffd2c0', 1)
      sun.position.set(14, 26, 18)
      sun.castShadow = true
      sun.shadow.mapSize.set(shadowSize, shadowSize)
      const sc = sun.shadow.camera
      sc.left = sc.bottom = -30
      sc.right = sc.top = 30
      S.add(sun)

      function mat(col, o) {
        const opts = Object.assign(
          { color: new T.Color(col).convertSRGBToLinear(), roughness: 0.6, metalness: 0.15 },
          o
        )
        if (opts.emissive) {
          opts.emissive = new T.Color(opts.emissive).convertSRGBToLinear()
        }
        const m = new T.MeshStandardMaterial(opts)
        materials.push(m)
        return m
      }

      function box(w, h, d, m, x, y, z) {
        const g = new T.BoxGeometry(w, h, d)
        geometries.push(g)
        const b = new T.Mesh(g, m)
        b.position.set(x, y, z)
        b.castShadow = b.receiveShadow = true
        S.add(b)
        return b
      }

      box(140, 1, 140, mat('#1c0b36', { roughness: 0.8, metalness: 0.3 }), 0, -0.5, 0)

      function tex(w, h, fn) {
        const k = document.createElement('canvas')
        k.width = w
        k.height = h
        fn(k.getContext('2d'))
        const t = new T.CanvasTexture(k)
        t.wrapS = t.wrapT = T.RepeatWrapping
        t.encoding = T.sRGBEncoding
        textures.push(t)
        return t
      }

      const win = tex(128, 128, (g) => {
        g.fillStyle = '#000'
        g.fillRect(0, 0, 128, 128)
        for (let i = 0; i < 16; i++) {
          g.fillStyle =
            rnd(i + 3) > 0.3 ? (rnd(i) > 0.5 ? '#ffd98a' : '#ffb59a') : '#1b0d33'
          g.fillRect((i % 4) * 32 + 8, (i >> 2) * 32 + 7, 16, 19)
        }
      })

      const towers = []
      let n = 0
      for (let z = -35; z <= 7; z += 7) {
        for (let x = -28; x <= 28; x += 7) {
          n++
          if (z > -15 && Math.abs(x) < 17) continue
          const h = 4 + rnd(n) * 13
          const w = 3 + rnd(n + 1) * 2
          const g = new T.BoxGeometry(w, h, w)
          geometries.push(g)
          const uv = g.attributes.uv
          for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) * h) / 5)
          const side = mat(n % 3 ? '#4a2a80' : '#6a3aa8', {
            roughness: 0.35,
            metalness: 0.5,
            emissive: '#fff',
            emissiveMap: win,
            emissiveIntensity: 0,
          })
          const top = mat('#2a1250')
          const m = new T.Mesh(g, [side, side, top, top, side, side])
          m.castShadow = m.receiveShadow = true
          m.position.set(x, 0, z)
          S.add(m)
          towers.push({ m, side, h, s: rnd(n + 2) * 0.45 })
        }
      }

      const parts = []
      function part(w, h, d, col, x, y, z, o) {
        const m = box(w, h, d, mat(col, o), x, y, z)
        parts.push({ m, x, y, z, n: parts.length })
        return m
      }

      part(12, 0.4, 8, '#4d3080', 0, 0.2, 0)
      part(10, 6, 5, '#8250c8', 0, 3.4, -0.5)
      part(10.6, 0.5, 5.6, '#f4edff', 0, 6.65, -0.5)

      const glow = { emissive: '#ffc56b', emissiveIntensity: 0, roughness: 0.2 }
      part(5.4, 3.4, 0.3, '#f4edff', -1.8, 2.4, 2.05)
      const w1 = part(4.8, 2.8, 0.2, '#3f1f75', -1.8, 2.4, 2.2, glow)
      part(2.6, 4, 0.3, '#f4edff', 3, 2.4, 2.05)
      const w2 = part(2, 3.6, 0.2, '#3f1f75', 3, 2.2, 2.2, glow)

      for (let i = 0; i < 10; i++) {
        part(1, 0.25, 1.8, i % 2 ? '#f8f4ff' : '#ff7a66', -4.5 + i, 4.55, 2.7).rotation.x = 0.35
      }
      for (let i = 0; i < 8; i++) {
        part(
          0.45,
          0.6 + rnd(i) * 0.5,
          0.3,
          ['#9a5cf0', '#ff7a66', '#7b35cf', '#ff7a66'][i % 4],
          -3.7 + i * 0.55,
          1.5,
          2.45
        )
      }

      function sign(t, w, h, x, y, z, bg) {
        const m = part(w, h, 0.25, '#ffffff', x, y, z)
        m.material.map = tex(512, Math.round((512 * h) / w), (g) => {
          const H = g.canvas.height
          g.fillStyle = bg
          g.fillRect(0, 0, 512, H)
          g.fillStyle = '#2a0f52'
          g.font = '800 ' + H * 0.55 + 'px Sora,sans-serif'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          g.fillText(t, 256, H / 2)
        })
        m.material.emissive.set('#fff').convertSRGBToLinear()
        m.material.emissiveMap = m.material.map
        m.material.emissiveIntensity = 0.15
        return m
      }

      sign('YOUR SHOP', 7, 1.3, 0, 5.7, 2.2, '#f8f4ff')
      const open = sign('OPEN', 1.4, 0.65, 3, 3, 2.45, '#ff7a66')

      ;[-5.4, 5.4].forEach((x) => {
        part(1, 0.9, 1, '#ff7a66', x, 0.85, 2.8)
        part(1.4, 1.4, 1.4, '#7b35cf', x, 1.9, 2.8)
      })

      // neighbours and finishing details
      const lights = []
      const lit3 = { emissive: '#ffd98a', emissiveIntensity: 0, roughness: 0.2, metalness: 0.4 }
      const trim = '#f4edff'
      const dark = '#2a1250'

      // a window with a frame, centre bar and sill
      function pane(w, h, x, y, z) {
        part(w + 0.18, h + 0.18, 0.1, trim, x, y, z)
        lights.push(part(w, h, 0.1, dark, x, y, z + 0.04, lit3))
        part(0.08, h, 0.04, trim, x, y, z + 0.11)
        part(w + 0.34, 0.12, 0.28, trim, x, y - h / 2 - 0.14, z + 0.08)
      }
      // a framed double door
      function door(w, h, x, y, z) {
        part(w + 0.3, h + 0.15, 0.12, trim, x, y + 0.07, z)
        lights.push(part(w, h, 0.1, dark, x, y, z + 0.05, lit3))
        part(0.08, h, 0.04, trim, x, y, z + 0.12)
        ;[-0.18, 0.18].forEach((o) => part(0.08, 0.4, 0.08, '#ff7a66', x + o, y, z + 0.15))
      }
      function shape(g, col, x, y, z) {
        geometries.push(g)
        const m = new T.Mesh(g, mat(col))
        m.position.set(x, y, z)
        m.castShadow = m.receiveShadow = true
        S.add(m)
        parts.push({ m, x, y, z, n: parts.length })
        return m
      }
      const column = (r, h, x, y, z) => shape(new T.CylinderGeometry(r * 0.85, r, h, 14), trim, x, y, z)
      function pyramid(h, col, x, y, z, sx, sz) {
        const g = new T.CylinderGeometry(0, 1, h, 4, 1, false, Math.PI / 4)
        g.scale(sx, 1, sz)
        shape(g, col, x, y, z)
      }

      // shop details: cornice, pillars, window bars, step
      part(10.3, 0.22, 5.3, '#cdb8f3', 0, 6.32, -0.5)
      part(10, 0.3, 5, '#6a3aa8', 0, 7.05, -0.5)
      ;[-4.82, 4.82].forEach((x) => part(0.36, 5.8, 0.2, trim, x, 3.3, 2.05))
      ;[-3.4, -0.2].forEach((x) => part(0.09, 2.8, 0.06, trim, x, 2.4, 2.33))
      part(5.7, 0.18, 0.55, trim, -1.8, 0.75, 2.2)
      part(0.1, 3.6, 0.06, trim, 3, 2.2, 2.33)
      part(0.1, 0.5, 0.12, '#ff7a66', 2.7, 1.9, 2.38)
      part(2.9, 0.16, 0.9, '#cdb8f3', 3, 0.48, 2.5)

      const officeAt = parts.length
      // office tower: floor bands, fins, rooftop
      part(6, 12, 4, '#4a2a80', 0, 6, -8)
      for (let f = 0; f < 3; f++) {
        ;[-2.25, -0.75, 0.75, 2.25].forEach((x) => pane(1.05, 0.9, x, 7.9 + f * 1.35, -5.98))
      }
      ;[7.22, 8.57, 9.92, 11.3].forEach((y) => part(6.2, 0.14, 4.2, '#8250c8', 0, y, -8))
      ;[-3, -1.5, 0, 1.5, 3].forEach((x) => part(0.12, 4.9, 0.3, '#cdb8f3', x, 9.25, -5.92))
      part(6.5, 0.3, 4.5, trim, 0, 12.15, -8)
      part(5, 0.3, 3, '#6a3aa8', 0, 12.45, -8)
      column(0.07, 2.2, 2.3, 13.7, -8)
      sign('YOUR COMPANY', 5.6, 1, 0, 13, -6, '#f8f4ff')

      const schoolAt = parts.length
      // school: plinth, door, clock tower, flag
      part(6, 0.3, 4, '#cdb8f3', -9.4, 0.15, 0)
      part(5.6, 3, 3.6, '#d9ccf5', -9.4, 1.8, 0)
      part(5.9, 0.2, 3.9, trim, -9.4, 3.35, 0)
      pyramid(1.7, '#ff7a66', -9.4, 4.3, 0, 4.3, 2.9)
      ;[-2.3, -1.3, 1.3, 2.3].forEach((o) => pane(0.6, 1.1, -9.4 + o, 1.6, 1.83))
      door(1.1, 1.9, -9.4, 1.25, 1.83)
      part(1.9, 0.16, 0.8, trim, -9.4, 0.36, 2.2)
      part(1.6, 2.6, 1.4, '#d9ccf5', -9.4, 4.7, 1.25)
      part(1.8, 0.16, 1.6, trim, -9.4, 6.05, 1.25)
      shape(new T.CylinderGeometry(0.46, 0.46, 0.1, 24), trim, -9.4, 5.1, 2).rotation.x = Math.PI / 2
      part(0.08, 0.34, 0.04, dark, -9.4, 5.24, 2.08)
      part(0.26, 0.08, 0.04, dark, -9.3, 5.1, 2.08)
      pyramid(1.1, '#ff7a66', -9.4, 6.68, 1.25, 1.35, 1.2)
      column(0.05, 1.3, -9.4, 7.85, 1.25)
      part(0.7, 0.4, 0.05, '#ff7a66', -9.02, 8.25, 1.25)
      sign('SCHOOL', 3.2, 0.6, -9.4, 2.82, 2, '#f8f4ff')

      const ngoAt = parts.length
      // organisation: steps, round columns, pediment
      part(6.2, 0.2, 4.8, '#cdb8f3', 9.4, 0.1, 0)
      part(5.8, 0.2, 4.3, trim, 9.4, 0.3, 0)
      part(5, 3.2, 2.8, '#7b35cf', 9.4, 2, -0.4)
      ;[7.3, 8.6, 10.2, 11.5].forEach((x) => {
        part(0.6, 0.18, 0.6, trim, x, 0.49, 1.5)
        column(0.22, 2.85, x, 2, 1.5)
        part(0.6, 0.18, 0.6, trim, x, 3.51, 1.5)
      })
      ;[-1.45, 1.45].forEach((o) => pane(0.55, 1.5, 9.4 + o, 1.9, 1.05))
      door(1, 2.1, 9.4, 1.45, 1.05)
      part(5.6, 0.8, 4, trim, 9.4, 4, 0)
      part(6.1, 0.18, 4.4, '#cdb8f3', 9.4, 4.49, 0)
      const tri = new T.Shape()
      tri.moveTo(-3, 0)
      tri.lineTo(3, 0)
      tri.lineTo(0, 1.4)
      const ped = new T.ExtrudeGeometry(tri, { depth: 4, bevelEnabled: false })
      ped.translate(0, 0, -2)
      shape(ped, trim, 9.4, 4.58, 0)
      shape(new T.CylinderGeometry(0.34, 0.34, 0.1, 24), '#ff7a66', 9.4, 5.1, 2.04).rotation.x = Math.PI / 2
      sign('YOUR NGO', 3.6, 0.6, 9.4, 4, 2.15, '#f8f4ff')

      // phone camera stops: [scroll, x, y, z, distance]
      const mid = (from, to) => 0.19 + ((from + to) / 2 / parts.length) * 0.58
      const stops = [
        [0, 0, 3, 0, 55],
        [mid(0, officeAt), 0, 3.5, 0, 33],
        [mid(officeAt, schoolAt), 0, 9, -6, 34],
        [mid(schoolAt, ngoAt), -9.4, 4.2, 0, 27],
        [mid(ngoAt, parts.length), 9.4, 3, 0, 27],
        [1, 0, 5, -2, 68],
      ]

      const lamp = new T.PointLight('#ffc56b', 0, 22)
      lamp.position.set(0, 3, 6)
      S.add(lamp)

      const sp = []
      for (let i = 0; i < 500; i++) {
        sp.push(rnd(i) * 160 - 80, 12 + rnd(i + 1) * 50, -60 - rnd(i + 2) * 20)
      }
      const sg = new T.BufferGeometry()
      sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3))
      geometries.push(sg)
      const pm = new T.PointsMaterial({
        color: new T.Color('#cdb8f3').convertSRGBToLinear(),
        size: 0.25,
        fog: false,
      })
      materials.push(pm)
      S.add(new T.Points(sg, pm))

      let cur = still ? 1 : 0
      let W = 0
      let H = 0

      function frame() {
        rafId = requestAnimationFrame(frame)
        const r = sec.getBoundingClientRect()
        if (r.bottom < 0 || r.top > window.innerHeight) return

        const goal = still ? 1 : cl(-r.top / (r.height - canvas.clientHeight || 1))
        const resized = canvas.clientWidth !== W || canvas.clientHeight !== H
        if (resized) {
          W = canvas.clientWidth
          H = canvas.clientHeight
          R.setSize(W, H, false)
          cam.aspect = W / H
          cam.updateProjectionMatrix()
        }

        cur += (goal - cur) * 0.09

        towers.forEach((t) => {
          const k = ease(cl((cur + 0.12 - t.s) / 0.4))
          t.m.scale.y = Math.max(0.01, k)
          t.m.position.y = (t.h * k) / 2
          t.side.emissiveIntensity = cl((cur - 0.45 - t.s * 0.6) * 4) * 0.9
        })

        parts.forEach((p) => {
          const u = 1 - ease(cl((cur - 0.12 - (p.n / parts.length) * 0.58) / 0.14))
          p.m.visible = u < 0.999
          p.m.position.set(
            p.x + u * (rnd(p.n) - 0.5) * 22,
            p.y + u * (9 + rnd(p.n + 4) * 9),
            p.z + u * (rnd(p.n + 8) - 0.3) * 14
          )
          p.m.rotation.y = u * (rnd(p.n + 2) - 0.5) * 5
        })

        const lit = cl((cur - 0.8) * 7)
        w1.material.emissiveIntensity = w2.material.emissiveIntensity = lit * 0.85
        lamp.intensity = lit * 1.6
        lights.forEach((m) => (m.material.emissiveIntensity = lit * 0.8))
        open.visible = lit > 0.3

        const e = cur * cur * (3 - 2 * cur)
        if (cam.aspect < 1) {
          // phones: visit each building as it goes up, then pull back
          let i = 1
          while (i < stops.length - 1 && cur > stops[i][0]) i++
          const from = stops[i - 1]
          const to = stops[i]
          const t = cl((cur - from[0]) / (to[0] - from[0]))
          const m = t * t * (3 - 2 * t)
          const [x, y, z, d] = [1, 2, 3, 4].map((j) => from[j] + (to[j] - from[j]) * m)
          const a = -0.5 * (1 - e)
          cam.position.set(x + Math.sin(a) * d, y + 6 + 16 * (1 - e), z + Math.cos(a) * d)
          cam.lookAt(x, y, z)
          S.fog.near = d + 15
          S.fog.far = d + 70
        } else {
          const a = -0.8 + e * 0.88
          const d = 50 - 25 * e
          cam.position.set(Math.sin(a) * d, 28 - 22 * e, Math.cos(a) * d)
          cam.lookAt(0, 2 + 1.2 * e, 0)
          S.fog.near = 45
          S.fog.far = 100
        }

        cap.style.opacity = cl((cur - 0.85) * 7)
        R.render(S, cam)
      }

      frame()
    } catch {
      setFailed(true)
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', onMotionChange)
      } else if (mediaQuery.removeListener) {
        mediaQuery.removeListener(onMotionChange)
      }
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      if (R) R.dispose()
    }
  }, [])

  if (failed) return null

  return (
    <section id="stage3d" ref={secRef}>
      <div className="pin">
        <canvas
          id="gl"
          ref={canvasRef}
          role="img"
          aria-label="A shop, office tower, school and organisation building are built as you scroll"
        />
        <div className="cap" ref={capRef}>
          We can build yours.
        </div>
      </div>
    </section>
  )
}