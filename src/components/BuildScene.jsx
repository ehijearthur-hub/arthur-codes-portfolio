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
      const isWeakPhone = isPhone && (isLowSpec || window.innerWidth <= 480)
      const maxDpr = isWeakPhone ? 1 : isPhone ? 1.25 : 1.7
      const shadowSize = isWeakPhone ? 512 : 1024

      R = new T.WebGLRenderer({ canvas, antialias: !isWeakPhone })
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

      box(140, 1, 140, mat('#1c0b36', { roughness: 0.3, metalness: 0.6 }), 0, -0.5, 0)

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
          if (z > -10 && Math.abs(x) < 26) continue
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
      let group = 0
      function part(w, h, d, col, x, y, z, o) {
        const m = box(w, h, d, mat(col, o), x, y, z)
        parts.push({ m, x, y, z, group, n: parts.filter((p) => p.group === group).length })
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

      // A company headquarters
      group = 1
      part(10, 0.4, 8, '#4d3080', -17, 0.2, 0)
      const offices = []
      ;[
        [7, 5, 2.9],
        [6, 5, 8.1],
        [5, 4, 12.8],
      ].forEach(([w, h, y]) => {
        const floor = part(w, h, 5, '#3b5bb5', -17, y, -0.5, { roughness: 0.2, metalness: 0.6 })
        floor.material.emissive.set('#ffffff')
        floor.material.emissiveMap = win
        floor.material.emissiveIntensity = 0
        offices.push(floor.material)
        part(w + 0.5, 0.25, 5.5, '#f4edff', -17, y + h / 2, -0.5)
      })
      part(0.2, 3, 0.2, '#ff7a66', -17, 16.4, -0.5)
      part(2.4, 2.2, 0.2, '#f4edff', -17, 1.5, 2.1)
      sign('YOUR COMPANY', 7.4, 1.3, -17, 4.4, 2.4, '#f8f4ff')

      // A school or organisation
      group = 2
      part(12, 0.4, 8, '#4d3080', 17, 0.2, 0)
      part(10, 4.4, 4.6, '#d9c8f5', 17, 2.6, -0.8)
      for (let i = 0; i < 5; i++) part(0.5, 4.2, 0.5, '#f8f4ff', 12.6 + i * 2.2, 2.5, 2.3)
      part(11, 0.5, 6, '#ff7a66', 17, 4.95, -0.1)
      part(8, 0.6, 4.5, '#ff7a66', 17, 5.5, -0.4)
      part(5, 0.6, 3, '#ff7a66', 17, 6.1, -0.7)
      const rooms = [-3.3, -1.1, 1.1, 3.3].map(
        (dx) => part(1.3, 1.8, 0.2, '#3f1f75', 17 + dx, 2.4, 1.6, glow).material
      )
      part(0.15, 4, 0.15, '#f8f4ff', 17, 8.4, -0.7)
      part(1.6, 0.9, 0.1, '#ff7a66', 17.85, 9.9, -0.7)
      sign('YOUR SCHOOL', 7, 1.2, 17, 4.9, 3, '#f8f4ff')
      group = 0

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

        const totals = [0, 0, 0]
        parts.forEach((p) => totals[p.group]++)
        parts.forEach((p) => {
          const start = [0.06, 0.36, 0.6][p.group]
          const u = 1 - ease(cl((cur - start - (p.n / totals[p.group]) * 0.14) / 0.06))
          p.m.visible = u < 0.999
          p.m.position.set(
            p.x + u * (rnd(p.n) - 0.5) * 22,
            p.y + u * (9 + rnd(p.n + 4) * 9),
            p.z + u * (rnd(p.n + 8) - 0.3) * 14
          )
          p.m.rotation.y = u * (rnd(p.n + 2) - 0.5) * 5
        })

        const lit = cl((cur - 0.27) * 10)
        const officeLit = cl((cur - 0.54) * 10)
        const schoolLit = cl((cur - 0.77) * 10)
        w1.material.emissiveIntensity = w2.material.emissiveIntensity = lit * 0.85
        offices.forEach((m) => (m.emissiveIntensity = officeLit * 0.9))
        rooms.forEach((m) => (m.emissiveIntensity = schoolLit * 0.85))
        open.visible = lit > 0.3

        // Camera stops: progress, target x, target y, distance, height, angle
        const KEYS = [
          [0, 0, 2, 50, 26, -0.9],
          [0.26, 0, 3, 21, 6, -0.2],
          [0.34, 0, 3, 21, 6, -0.05],
          [0.5, -17, 7, 32, 8, 0.2],
          [0.59, -17, 7, 32, 8, 0.1],
          [0.74, 17, 4, 24, 7, -0.2],
          [0.83, 17, 4, 24, 7, -0.05],
          [1, 0, 5, 54, 16, 0],
        ]
        const next = Math.max(1, KEYS.findIndex((key) => key[0] >= cur))
        const from = KEYS[next - 1]
        const to = KEYS[next]
        const m = cl((cur - from[0]) / (to[0] - from[0]))
        const e = m * m * (3 - 2 * m)
        const at = (i) => from[i] + (to[i] - from[i]) * e
        const k = cam.aspect < 1 ? Math.min(2.05, Math.max(1.5, 0.85 / cam.aspect)) : 1
        const x = at(1)
        const d = at(3) * k
        cam.position.set(x + Math.sin(at(5)) * d, at(2) + at(4) * k, Math.cos(at(5)) * d)
        cam.lookAt(x, at(2), 0)
        S.fog.near = Math.max(45, d * 0.9)
        S.fog.far = S.fog.near + 60 * k
        lamp.position.x = x
        lamp.intensity = 1.2 * (cur < 0.42 ? lit : cur < 0.66 ? officeLit : schoolLit)

        const CAPTIONS = [
          [0.14, 0.38, 'Online stores for your shop'],
          [0.42, 0.63, 'Websites and systems for your company'],
          [0.67, 0.86, 'Websites for schools and organisations'],
          [0.9, 2, 'Whatever you do, we can build it.'],
        ]
        const shown = CAPTIONS.find(([a, b]) => cur >= a && cur <= b)
        if (shown && cap.textContent !== shown[2]) cap.textContent = shown[2]
        // Fade the caption out once the visitor scrolls past the pinned scene
        const past = cl((-r.top - (r.height - canvas.clientHeight)) / (canvas.clientHeight * 0.18))
        cap.style.opacity = shown ? 1 - past : 0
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
          aria-label="A city where a shop, a company building and a school are built as you scroll"
        />
        <div className="cap" ref={capRef}>
          Whatever you do, we can build it.
        </div>
      </div>
    </section>
  )
}