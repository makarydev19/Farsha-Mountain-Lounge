// Compresses the photo library in place (same file names, so old links keep working).
// Usage: npm run media   (idempotent: already-small files are skipped)
// Videos are encoded with ffmpeg; see README "Media" for the exact commands.
import { readdir, stat, writeFile, unlink } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..', 'public')
const DIRS = [ROOT, path.join(ROOT, 'assets')]
const MAX_EDGE = 2400
const MIN_BYTES = 450 * 1024 // only touch files bigger than this

let before = 0
let after = 0

for (const dir of DIRS) {
  for (const name of await readdir(dir)) {
    const file = path.join(dir, name)
    const ext = path.extname(name).toLowerCase()
    const info = await stat(file)
    if (!info.isFile()) continue

    // HEIC is not web-viewable and is never referenced; originals stay in git history.
    if (ext === '.heic') {
      before += info.size
      await unlink(file)
      console.log(`removed  ${name}`)
      continue
    }
    if (!['.jpg', '.jpeg', '.png'].includes(ext)) continue
    if (info.size < MIN_BYTES) continue

    const img = sharp(file, { failOn: 'none' }).rotate()
    const meta = await img.metadata()
    const resized = img.resize({
      width: MAX_EDGE,
      height: MAX_EDGE,
      fit: 'inside',
      withoutEnlargement: true
    })
    const out =
      ext === '.png'
        ? meta.hasAlpha
          ? await resized.png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer()
          : await resized.png({ compressionLevel: 9, palette: true, quality: 82 }).toBuffer()
        : await resized.jpeg({ quality: 78, mozjpeg: true, progressive: true }).toBuffer()

    if (out.length < info.size) {
      await writeFile(file, out)
      before += info.size
      after += out.length
      console.log(
        `${name.padEnd(44)} ${(info.size / 1e6).toFixed(2)}MB -> ${(out.length / 1e6).toFixed(2)}MB`
      )
    }
  }
}
console.log(`\nTotal: ${(before / 1e6).toFixed(1)}MB -> ${(after / 1e6).toFixed(1)}MB`)
