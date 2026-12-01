// Generates the static, tileable textures used by the site (paper grain + wood grain).
// Usage: node scripts/make-textures.mjs
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const OUT = path.resolve(import.meta.dirname, '..', 'public', 'textures')
await mkdir(OUT, { recursive: true })

// Deterministic PRNG so the output is reproducible.
let seed = 7
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

// Paper / sand grain: transparent tile with soft luminance speckles (used at low opacity).
{
  const S = 200
  const px = Buffer.alloc(S * S * 4)
  for (let i = 0; i < S * S; i++) {
    const v = rand()
    const dark = v < 0.5
    const a = Math.floor(Math.pow(Math.abs(v - 0.5) * 2, 2.2) * 70)
    px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = dark ? 40 : 255
    px[i * 4 + 3] = a
  }
  await sharp(px, { raw: { width: S, height: S, channels: 4 } })
    .blur(0.4)
    .webp({ quality: 50, alphaQuality: 40 })
    .toFile(path.join(OUT, 'paper.webp'))
}

// Wood grain: warm plank with irregular streaky grain (value noise stretched along x).
{
  const W = 512
  const H = 256
  const G = 64
  const grid = Array.from({ length: G * G }, () => rand())
  const smooth = t => t * t * (3 - 2 * t)
  const noise = (x, y) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = smooth(x - xi)
    const yf = smooth(y - yi)
    const g = (i, j) => grid[((j % G) + G) % G * G + (((i % G) + G) % G)]
    const a = g(xi, yi) + (g(xi + 1, yi) - g(xi, yi)) * xf
    const b = g(xi, yi + 1) + (g(xi + 1, yi + 1) - g(xi, yi + 1)) * xf
    return a + (b - a) * yf
  }
  const px = Buffer.alloc(W * H * 3)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const warp = noise(x * 0.006, y * 0.02) * 18
      const yy = y + warp
      let grain = 0
      grain += noise(x * 0.01, yy * 0.18) * 0.55
      grain += noise(x * 0.03, yy * 0.45) * 0.3
      grain += noise(x * 0.2, yy * 1.2) * 0.15
      const streak = Math.pow(Math.abs(Math.sin(yy * 0.16 + noise(x * 0.004, y * 0.01) * 6)), 8)
      const k = 0.55 + grain * 0.4 - streak * 0.18
      px[(y * W + x) * 3] = Math.min(255, 168 * k + 22)
      px[(y * W + x) * 3 + 1] = Math.min(255, 118 * k + 14)
      px[(y * W + x) * 3 + 2] = Math.min(255, 76 * k + 8)
    }
  }
  await sharp(px, { raw: { width: W, height: H, channels: 3 } })
    .webp({ quality: 70 })
    .toFile(path.join(OUT, 'wood.webp'))
}

// Brand masks: the real logo artwork reduced to an alpha mask so CSS can tint it per mode.
{
  const BRAND = path.resolve(import.meta.dirname, '..', 'public', 'brand')
  await mkdir(BRAND, { recursive: true })
  const src = path.resolve(import.meta.dirname, '..', 'public')
  const toMask = async (file, width, out) => {
    const alpha = await sharp(path.join(src, file))
      .ensureAlpha()
      .resize({ width })
      .extractChannel('alpha')
      .raw()
      .toBuffer({ resolveWithObject: true })
    const { width: w, height: h } = alpha.info
    await sharp({ create: { width: w, height: h, channels: 3, background: '#ffffff' } })
      .joinChannel(alpha.data, { raw: { width: w, height: h, channels: 1 } })
      .webp({ quality: 90, alphaQuality: 80, lossless: false })
      .toFile(path.join(BRAND, out))
  }
  await toMask('FarshaLogo.png', 900, 'farsha-wordmark.webp')
  await toMask('Farsha_M_Logo_page-0001-removebg.png', 1100, 'farsha-plaque.webp')
}
console.log('textures written to', OUT)
