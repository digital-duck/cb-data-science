// Service worker. scripts/vite-site.mjs fills in the two __PLACEHOLDERS__ and
// writes the result to dist/sw.js; the dev server does not use it.
//
// - App files, icons and vendor libraries: saved at install, served from there.
// - domains/: network first, so a corrected page shows as soon as it is
//   published; the saved copy is used when offline or after 4 seconds.
//
// Cache names carry the site's path: every site on the same github.io host
// shares one cache storage.
const FILES = ["","assets/index-CIG4awfl.css","assets/index-fGPeu-mx.js","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","index.html","manifest.webmanifest","vendor/mathjax/input/tex/extensions/action.js","vendor/mathjax/input/tex/extensions/all-packages.js","vendor/mathjax/input/tex/extensions/ams.js","vendor/mathjax/input/tex/extensions/amscd.js","vendor/mathjax/input/tex/extensions/autoload.js","vendor/mathjax/input/tex/extensions/bbox.js","vendor/mathjax/input/tex/extensions/boldsymbol.js","vendor/mathjax/input/tex/extensions/braket.js","vendor/mathjax/input/tex/extensions/bussproofs.js","vendor/mathjax/input/tex/extensions/cancel.js","vendor/mathjax/input/tex/extensions/cases.js","vendor/mathjax/input/tex/extensions/centernot.js","vendor/mathjax/input/tex/extensions/color.js","vendor/mathjax/input/tex/extensions/colortbl.js","vendor/mathjax/input/tex/extensions/colorv2.js","vendor/mathjax/input/tex/extensions/configmacros.js","vendor/mathjax/input/tex/extensions/empheq.js","vendor/mathjax/input/tex/extensions/enclose.js","vendor/mathjax/input/tex/extensions/extpfeil.js","vendor/mathjax/input/tex/extensions/gensymb.js","vendor/mathjax/input/tex/extensions/html.js","vendor/mathjax/input/tex/extensions/mathtools.js","vendor/mathjax/input/tex/extensions/mhchem.js","vendor/mathjax/input/tex/extensions/newcommand.js","vendor/mathjax/input/tex/extensions/noerrors.js","vendor/mathjax/input/tex/extensions/noundefined.js","vendor/mathjax/input/tex/extensions/physics.js","vendor/mathjax/input/tex/extensions/require.js","vendor/mathjax/input/tex/extensions/setoptions.js","vendor/mathjax/input/tex/extensions/tagformat.js","vendor/mathjax/input/tex/extensions/textcomp.js","vendor/mathjax/input/tex/extensions/textmacros.js","vendor/mathjax/input/tex/extensions/unicode.js","vendor/mathjax/input/tex/extensions/upgreek.js","vendor/mathjax/input/tex/extensions/verb.js","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_AMS-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Calligraphic-Bold.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Calligraphic-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Fraktur-Bold.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Fraktur-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Main-Bold.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Main-Italic.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Main-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Math-BoldItalic.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Math-Italic.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Math-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_SansSerif-Bold.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_SansSerif-Italic.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_SansSerif-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Script-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Size1-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Size2-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Size3-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Size4-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Typewriter-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Vector-Bold.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Vector-Regular.woff","vendor/mathjax/output/chtml/fonts/woff-v2/MathJax_Zero.woff","vendor/mathjax/tex-chtml.js","vendor/mermaid.min.js","vendor/vis-network.min.js"]
const VERSION = 'f0290abdca27'

const ROOT = new URL('./', self.location).href
const PATH = new URL(ROOT).pathname
const SHELL = `cb-shell:${PATH}:${VERSION}`
const CONTENT = `cb-content:${PATH}` // same name in src/lib/offline.js
const TIMEOUT_MS = 4000

const OFFLINE_PAGE = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body data-cb-offline style="font-family:system-ui,sans-serif;padding:32px 20px;color:#444;line-height:1.6">
<p><b>This page is not available offline.</b><br>Connect to the internet, or use “Download for offline” on the home page.</p>
<p lang="zh"><b>此页面尚未离线保存。</b><br>请连接网络，或在首页点击“下载离线内容”。</p></body></html>`

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL)
    await shell.addAll(FILES.map(f => new Request(ROOT + f, { cache: 'no-cache' })))
    // The first visit loads the catalog before this worker is in control.
    const content = await caches.open(CONTENT)
    await content.add(new Request(`${ROOT}domains/catalog.json`, { cache: 'no-cache' }))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(`cb-shell:${PATH}:`) && name !== SHELL) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  const key = url.origin + url.pathname
  if (request.method !== 'GET' || !key.startsWith(ROOT)) return
  if (request.headers.has('x-cb-download')) return
  if (key.startsWith(`${ROOT}domains/`)) {
    if (/\.(html|json)$/.test(key)) event.respondWith(content(event, key))
    return
  }
  event.respondWith(shell(request, key))
})

async function shell(request, key) {
  const cache = await caches.open(SHELL)
  return (await cache.match(key, { ignoreVary: true })) || fetch(request)
}

async function content(event, key) {
  const cache = await caches.open(CONTENT)
  // `no-cache` revalidates with the server: GitHub Pages lets the browser
  // reuse a page for 10 minutes otherwise.
  const network = fetch(key, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await cache.put(key, res.clone())
    return res
  })
  event.waitUntil(network.catch(() => {}))
  const saved = await cache.match(key, { ignoreVary: true })
  try {
    if (!saved) return await network
    const slow = new Promise(resolve => setTimeout(resolve, TIMEOUT_MS, null))
    const res = await Promise.race([network, slow])
    return res && res.status < 500 ? res : saved
  } catch (_) {
    if (saved) return saved
    return event.request.mode === 'navigate'
      ? new Response(OFFLINE_PAGE, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } })
      : Response.error()
  }
}
