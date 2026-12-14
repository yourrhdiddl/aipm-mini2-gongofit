import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// 개발 서버에서도 /api/analyze 를 같은 핸들러로 처리한다 (키는 .env.local 에서만 읽는다)
function devApi(mode: string): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
      server.middlewares.use('/api/analyze', async (req, res) => {
        const chunks: Buffer[] = []
        for await (const c of req) chunks.push(c as Buffer)
        const raw = Buffer.concat(chunks).toString('utf8')
        const mod = await import('./api/analyze.js')
        const r = res as typeof res & { status: (n: number) => typeof r; json: (v: unknown) => void }
        r.status = (n) => ((res.statusCode = n), r)
        r.json = (v) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(v))
        }
        await mod.default({ method: req.method, body: raw }, r)
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), devApi(mode)],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}))
