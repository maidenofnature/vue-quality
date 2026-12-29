// Materialize the same source under Nuxt 3's classic directory layout.
import { cpSync } from 'node:fs'
for (const [from, to] of [['app/pages', 'pages'], ['server', 'server'], ['nuxt.config.ts', 'nuxt.config.ts']]) {
  cpSync(new URL('../nuxt/' + from, import.meta.url), new URL(to, import.meta.url), { recursive: true })
}
