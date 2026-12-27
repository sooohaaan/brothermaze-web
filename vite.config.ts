import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

import fs from 'node:fs'
import siteConfiguration from './.figma/make/site.json'
import { GUIDE_DOCS, GUIDE_HOME, LEGAL_DOCS, SITES, guidePath } from './src/sites'
import { ADHAEYO_FAQ, GUIDE_FAQ } from './src/content'

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // .figma/make/deploy-preview passes `--mode development` for cached-preview builds.
  const emitSourcemaps = mode === 'development'

  return {
    base: process.env.FIGMA_PUBLIC_URL ? `${process.env.FIGMA_PUBLIC_URL}/` : '/',
    build: {
      sourcemap: emitSourcemaps ? 'inline' : false,
      minify: !emitSourcemaps,
    },
    plugins: [
      react(),
      tailwindcss(),
      figmaSiteConfiguration(siteConfiguration),
      figmaErrorOverlayReplay(),
      figmaReactRefreshBoundaryFallback(),
      figmaMakeKitPlugin({ storiesGlob: '/src/**/*.stories.{ts,tsx,js,jsx}' }),
      multiSiteHtml(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
      strictPort: true,
      watch: { ignored: ['**/.figma/**'] },
    },
    preview: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
    },
  }
})

/**
 * 두 사이트를 각자의 정적 HTML 로 내보냅니다.
 * SPA 한 벌을 그대로 쓰되 /adhaeyo/index.html 의 문서 메타만 바꿔 심어,
 * JS 를 실행하지 않는 링크 미리보기 크롤러(카카오톡·페이스북 등)도
 * 화면에 맞는 제목·설명·이미지를 읽을 수 있게 합니다.
 */
function multiSiteHtml(): Plugin {
  const escapeAttr = (v: string) =>
    v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  /* 하위 경로(/adhaeyo/)에서 열리는 사본이므로 상대경로 자산은 base 를 붙여
   * 절대경로로 바꿉니다. 그대로 두면 favicon.png 가 /adhaeyo/favicon.png 로
   * 잘못 해석돼 404 가 납니다. */
  const absolutize = (html: string, base: string) =>
    html.replace(
      /\s(href|src)="([^"]+)"/g,
      (whole, attr: string, value: string) =>
        /^([a-z]+:|\/\/|\/|#)/i.test(value) ? whole : ` ${attr}="${base}${value}"`,
    )

  type PageMeta = { title: string; description: string; ogImage: string }
  const rewrite = (html: string, meta: PageMeta, base: string, urlBase: string) =>
    absolutize(html, urlBase)
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(meta.title)}</title>`)
      .replace(
        /(<meta name="description" content=")[^"]*(")/,
        `$1${escapeAttr(meta.description)}$2`,
      )
      .replace(
        /(<meta property="og:title" content=")[^"]*(")/,
        `$1${escapeAttr(meta.title)}$2`,
      )
      .replace(
        /(<meta property="og:description" content=")[^"]*(")/,
        `$1${escapeAttr(meta.description)}$2`,
      )
      .replace(
        /(<meta property="og:image" content=")[^"]*(")/,
        `$1${escapeAttr(base + meta.ogImage)}$2`,
      )
      .replace(
        /(<meta name="twitter:image" content=")[^"]*(")/,
        `$1${escapeAttr(base + meta.ogImage)}$2`,
      )

  let outDir = 'dist'
  /* 빌드 시 --base 로 들어오는 경로 (예: /brothermaze-web/) */
  let urlBase = '/'

  return {
    name: 'multi-site-html',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
      urlBase = config.base.endsWith('/') ? config.base : `${config.base}/`
    },
    /* 개발 서버에서도 /adhaeyo/ 로 열리도록 */
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0]
        if (!/^\/adhaeyo(\/guide(\/[a-z-]+)?|\/terms|\/privacy|\/marketing)?\/?$/.test(url)) return next()
        try {
          const shell = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8')
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          /* 빌드 때와 같이 상대경로 자산을 절대경로로 바꿔 줍니다 */
          res.end(absolutize(await server.transformIndexHtml(url, shell), urlBase))
        } catch (err) {
          next(err as Error)
        }
      })
    },
    /* 빌드가 index.html 을 다 쓴 뒤에 사이트별 사본을 만듭니다. */
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html')
      if (!fs.existsSync(indexPath)) return
      const html = fs.readFileSync(indexPath, 'utf-8')
      const origin = (html.match(/<meta property="og:image" content="([^"]*)"/)?.[1] ?? '')
        .replace(/[^/]*$/, '')
      /* 광고해요 이용 가이드 — 목차와 문서마다 한 벌씩 */
      const guidePages = [
        GUIDE_HOME,
        ...GUIDE_DOCS.map((d) => ({
          path: guidePath(d.slug),
          title: `${d.title} — ${GUIDE_HOME.title}`,
          description: d.description,
          ogImage: GUIDE_HOME.ogImage,
        })),
      ]
      /* 가이드 FAQ 화면에 보이는 질문을 검색엔진용 구조화 데이터로도 넣습니다.
       * 화면과 내용이 같아야 하므로 같은 데이터(content.ts)를 씁니다. */
      const faqJsonLd = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [...ADHAEYO_FAQ, ...GUIDE_FAQ].map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      }).replace(/</g, '\\u003c')
      const faqPath = guidePath('faq')

      /* 약관(이용약관·개인정보 처리방침)도 주소마다 한 벌씩 */
      const pages = [...SITES, ...guidePages, ...LEGAL_DOCS]
      for (const meta of pages) {
        if (!meta.path) continue
        const dir = path.join(outDir, meta.path)
        fs.mkdirSync(dir, { recursive: true })
        let page = rewrite(html, meta, origin, urlBase)
        if (meta.path === faqPath)
          page = page.replace(
            '</head>',
            `<script type="application/ld+json">${faqJsonLd}</script></head>`,
          )
        fs.writeFileSync(path.join(dir, 'index.html'), page)
      }

      /* 없는 주소 — GitHub Pages 는 404.html 을 대신 보여 줍니다. 같은 앱을 넣어 두면
       * 주소에 맞춰 가이드 목차(안내 문구 포함)나 홈이 열립니다. */
      const notFound = {
        title: '페이지를 찾을 수 없어요',
        description: '주소가 바뀌었거나 없는 페이지예요.',
        ogImage: SITES[0].ogImage,
      }
      fs.writeFileSync(
        path.join(outDir, '404.html'),
        rewrite(html, notFound, origin, urlBase).replace(
          '</head>',
          '<meta name="robots" content="noindex"></head>',
        ),
      )

      /* 사이트맵과 robots.txt — 주소는 og:image 와 같은 배포 주소를 기준으로 */
      if (origin) {
        const urls = ['', ...pages.map((m) => m.path).filter(Boolean)]
        const sitemap =
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          urls.map((u) => `  <url><loc>${escapeAttr(origin + u)}</loc></url>`).join('\n') +
          '\n</urlset>\n'
        fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap)
        fs.writeFileSync(
          path.join(outDir, 'robots.txt'),
          `User-agent: *\nAllow: /\n\nSitemap: ${origin}sitemap.xml\n`,
        )
      }
    },
  }
}

type FigmaSiteConfiguration = {
  title?: string
  description?: string
  language?: string
  robots?: {
    index?: boolean
  }
  icons?: {
    icon?: string
  }
  openGraph?: {
    image?: string
  }
  analytics?: {
    googleAnalyticsId?: string
  }
  customScripts?: {
    headStart?: string
    headEnd?: string
    bodyStart?: string
    bodyEnd?: string
  }
  accessibility?: {
    addBypassLinks?: boolean
  }
}

/** Applies /.figma/make/site.json to the generated document shell. */
function figmaSiteConfiguration(config: FigmaSiteConfiguration): Plugin {
  function sanitizeHtmlValue(value: string | undefined): string {
    return value?.replace(/[^a-zA-Z0-9_-]/g, '') || ''
  }
  function escapeHtmlText(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
  function replaceHtmlCommentSlot(html: string, slotName: string, content: string): string {
    return html.replace(`<!-- ${slotName} -->`, content)
  }

  const title = config.title ?? "Figma Make App"
  const description = config.description ?? ''
  const favicon = config.icons?.icon ?? ''
  const socialImage = config.openGraph?.image ?? ''
  const language = sanitizeHtmlValue(config.language) || 'en'
  const googleAnalyticsId = sanitizeHtmlValue(config.analytics?.googleAnalyticsId)
  const headStart = config.customScripts?.headStart ?? ''
  const headEnd = config.customScripts?.headEnd ?? ''
  const bodyStart = config.customScripts?.bodyStart ?? ''
  const bodyEnd = config.customScripts?.bodyEnd ?? ''
  const robotsTxt = config.robots?.index === false ? 'User-agent: *\nDisallow: /\n' : ''

  return {
    name: 'figma-site-configuration',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!robotsTxt || req.url?.split('?')[0] !== '/robots.txt') return next()

        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(robotsTxt)
      })
    },
    generateBundle() {
      if (!robotsTxt) return

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: robotsTxt,
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let result = html
        result = replaceHtmlCommentSlot(result, 'figma:lang', language)
        result = replaceHtmlCommentSlot(result, 'figma:title', escapeHtmlText(title))
        result = replaceHtmlCommentSlot(result, 'figma:head-start', headStart)
        result = replaceHtmlCommentSlot(result, 'figma:head-end', headEnd)
        result = replaceHtmlCommentSlot(result, 'figma:body-start', bodyStart)
        result = replaceHtmlCommentSlot(result, 'figma:body-end', bodyEnd)

        const tags: HtmlTagDescriptor[] = []
        if (description) {
          tags.push({ tag: 'meta', attrs: { name: 'description', content: description }, injectTo: 'head' })
        }
        if (config.robots?.index === false) {
          tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' })
        }
        if (favicon) {
          tags.push({ tag: 'link', attrs: { rel: 'icon', href: favicon }, injectTo: 'head' })
        }
        if (title) {
          tags.push({ tag: 'meta', attrs: { property: 'og:title', content: title }, injectTo: 'head' })
        }
        if (description) {
          tags.push({ tag: 'meta', attrs: { property: 'og:description', content: description }, injectTo: 'head' })
        }
        if (socialImage) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:image', content: socialImage }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image', content: socialImage }, injectTo: 'head' },
          )
        }

        if (googleAnalyticsId) {
          tags.push(
            {
              tag: 'script',
              attrs: {
                async: true,
                src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`,
              },
              injectTo: 'head',
            },
            {
              tag: 'script',
              children: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(googleAnalyticsId)});
`,
              injectTo: 'head',
            },
          )
        }

        if (config.accessibility?.addBypassLinks) {
          tags.push(
            {
              tag: 'style',
              children: `
  .figma-bypass-link {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 2147483647;
    transform: translateY(-150%);
    border-radius: 6px;
    background: #111827;
    color: #fff;
    padding: 8px 12px;
    font: 600 14px/1.2 system-ui, sans-serif;
    text-decoration: none;
  }
  .figma-bypass-link:focus {
    transform: translateY(0);
  }
`,
              injectTo: 'head',
            },
            {
              tag: 'a',
              attrs: { class: 'figma-bypass-link', href: '#root' },
              children: 'Skip to content',
              injectTo: 'body-prepend',
            },
          )
        }

        return {
          html: result,
          tags,
        }
      },
    },
  }
}

/**
 * Replay the most recent build error to clients that connect after
 * it was first broadcast. Vite buffers an error payload only while
 * no clients are connected and clears the buffer on the first
 * reconnect (see `bufferedMessage` in `createWebSocketServer`), so
 * if the preview iframe reloads after Vite already delivered an
 * error to a live socket, the new socket misses the payload and
 * the overlay stays hidden even though the build is still broken.
 * We intercept `ws.send` to remember the latest error and replay
 * it on every new connection; the cache clears on a successful
 * `update` or `full-reload` so a stale overlay can't survive a
 * fixed build.
 */
function figmaErrorOverlayReplay(): Plugin {
  return {
    name: 'figma-error-overlay-replay',
    apply: 'serve',
    configureServer(server) {
      let lastError: object | null = null

      const origSend = server.ws.send.bind(server.ws) as (...args: any[]) => void
      server.ws.send = ((...args: any[]) => {
        const payload = args[0]
        if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
          const type = (payload as { type?: string }).type
          if (type === 'error') {
            lastError = payload as object
          } else if (type === 'update' || type === 'full-reload') {
            lastError = null
          }
        }
        return origSend(...args)
      }) as typeof server.ws.send

      server.ws.on('connection', (socket) => {
        if (lastError !== null) {
          socket.send(JSON.stringify(lastError))
        }
      })
    },
  }
}

/**
 * Reload when a module that previously defined a React Refresh boundary stops
 * defining one. This happens when an agent moves a component into a new file
 * and replaces the old module with a re-export:
 *
 *   export { default } from './app/App'
 *
 * Vite otherwise accepts the update using the previous module's HMR boundary,
 * but the re-export-only transform no longer registers a replacement for the
 * mounted component family. React reports a successful refresh while leaving
 * the old tree mounted until the page is reloaded.
 */
function figmaReactRefreshBoundaryFallback(): Plugin {
  const hadRefreshBoundary = new Map<string, boolean>()
  let sendFullReload: (() => void) | null = null

  return {
    name: 'figma-react-refresh-boundary-fallback',
    apply: 'serve',
    enforce: 'post',
    configureServer(server) {
      sendFullReload = () => server.ws.send({ type: 'full-reload', path: '*' })
    },
    transform(code, id) {
      if (!/\.[jt]sx?(?:\?|$)/.test(id) || id.includes('/node_modules/')) return null

      const moduleId = id.split('?')[0] ?? id
      const hasRefreshBoundary = code.includes('registerExportsForReactRefresh')
      const previousHadRefreshBoundary = hadRefreshBoundary.get(moduleId)
      hadRefreshBoundary.set(moduleId, hasRefreshBoundary)

      if (previousHadRefreshBoundary && !hasRefreshBoundary) {
        queueMicrotask(() => sendFullReload?.())
      }

      return null
    },
  }
}

/**
 * Serves a blank render-target page at /.figma/make/kit.html that
 * the Figma preview script drives directly. The page exposes a
 * registry of every file matching `storiesGlob` on
 * window.__FIGMA__.stories so the design surface can dynamically
 * import + mount each entry into its own grid view.
 *
 * Dev-only: `apply: 'serve'` gates the plugin to `vite dev`. Prod
 * builds (`vite build`) skip it entirely so the route doesn't leak
 * into shipped bundles.
 */
function figmaMakeKitPlugin(options: { storiesGlob: string | string[] }): Plugin {
  const storiesGlob = Array.isArray(options.storiesGlob) ? options.storiesGlob : [options.storiesGlob]
  const ROUTE = '/.figma/make/kit.html'
  const VIRTUAL_ID = 'virtual:figma-stories'
  const RESOLVED_ID = '\0' + VIRTUAL_ID
  const STORIES_MODULE = `export const stories = import.meta.glob(${JSON.stringify(storiesGlob)})`
  const HTML_BOOTSTRAP = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
<div id="figma-make-kit-root"></div>
<script type="module">
  import { stories } from 'virtual:figma-stories'
  window.__FIGMA__ = Object.assign(window.__FIGMA__ ?? {}, { stories })
  window.dispatchEvent(new CustomEvent('figma.ready'))
</script>
</body>
</html>`

  return {
    name: 'figma-make-kit',
    apply: 'serve',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      return STORIES_MODULE
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || ''
        if (url.split('?')[0] !== ROUTE) return next()

        try {
          res.setHeader('Content-Type', 'text/html')
          res.end(await server.transformIndexHtml(url, HTML_BOOTSTRAP))
        } catch (err) {
          next(err as Error)
        }
      })
    },
  }
}
