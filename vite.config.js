import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readdirSync, readFileSync } from 'node:fs'

/**
 * Pixel size of every photo, as { '/assets/photos/x.png': [width, height] }, so
 * the page can reserve space before an image loads and never draw one past its
 * own size. Reads the PNG and JPEG headers; any other format is left out, and the
 * page falls back to a default size. Read once: restart `npm run dev` after adding
 * a photo.
 * ponytail: ignores EXIF rotation, so export phone photos upright.
 */
function photoSizes() {
  const sizes = {}
  for (const name of readdirSync('public/assets/photos')) {
    const b = readFileSync(`public/assets/photos/${name}`)
    if (b.toString('latin1', 1, 4) === 'PNG') {
      sizes[`/assets/photos/${name}`] = [b.readUInt32BE(16), b.readUInt32BE(20)]
    } else if (b.readUInt16BE(0) === 0xffd8) {
      // Walk the JPEG segments to the start-of-frame one, which holds the size.
      let i = 2
      while (![0xc0, 0xc1, 0xc2].includes(b[i + 1])) i += 2 + b.readUInt16BE(i + 2)
      sizes[`/assets/photos/${name}`] = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]
    }
  }
  return sizes
}

export default defineConfig({
  plugins: [
    react(),
    {
      // `npm run preview` serves /projects/navless from its folder, as Vercel does.
      name: 'preview-folders',
      configurePreviewServer: ({ middlewares }) => {
        middlewares.use((req, _res, next) => {
          req.url = req.url.replace(/^([^.?]*[^./?])(?=\?|$)/, '$1/')
          next()
        })
      },
    },
  ],
  define: {
    __PHOTO_SIZES__: JSON.stringify(photoSizes()),
    // The footer's "last updated" date. Vercel builds in UTC, so name the zone.
    __BUILD_DATE__: JSON.stringify(
      new Date().toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'America/Los_Angeles' }),
    ),
  },
  server: {
    // 5174: this working copy's own dev port — deliberately NOT 5173, which
    // the previous (now retired) local instance used.
    port: 5174,
    open: false,
  },
  build: {
    target: 'es2020',
    // Split the (heavy) three/R3F stack out of the app chunk so the initial
    // parse stays reasonable and the simple mode can load without any of it.
    //
    // Rolldown's `manualChunks` heuristic insists on parking the shared React
    // runtime inside the largest common bundle (r3f), which would then drag
    // all of three/R3F into every entry — including the simple mode. Its
    // native `advancedChunks` groups are honored by priority (first match
    // wins), so putting React *ahead* of the 3D groups pins the runtime in
    // its own small chunk and keeps three/R3F reachable only from the
    // (lazy) desk mode.
    rollupOptions: {
      output: {
        advancedChunks: {
          groups: [
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](?:react-dom|react|scheduler|use-sync-external-store)[\\/]/,
            },
            {
              name: 'r3f',
              test: /[\\/]node_modules[\\/](?:@react-three|@react-spring)[\\/]/,
            },
            {
              name: 'three',
              test: /[\\/]node_modules[\\/]three[\\/]/,
            },
          ],
        },
      },
    },
  },
})
