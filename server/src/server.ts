import { buildApp } from './app.ts'
import { config } from './config.ts'

const app = await buildApp({ databasePath: config.databasePath })

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await app.close()
    process.exit(0)
  })
}

await app.listen({ port: config.port, host: config.host })
