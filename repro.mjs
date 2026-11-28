// rsbuild.preview() chooses a port, then binds it a moment later.
// If something else takes the port in that moment, the preview fails.
import { createServer } from 'node:net'
import { createRsbuild } from '@rsbuild/core'

const isControl = process.argv.includes('--control')

// Simulates another process grabbing the port.
function takePort(port) {
  return new Promise((resolve) => {
    createServer().listen(port, '127.0.0.1', resolve)
  })
}

const rsbuild = await createRsbuild({
  cwd: new URL('./app/', import.meta.url).pathname,
  rsbuildConfig: {
    logLevel: 'silent',
    server: {
      host: '127.0.0.1',
      port: 0, // let Rsbuild pick a free port
      // `setup` runs after Rsbuild picked the port and before it binds it:
      // we use it to open the gap on purpose.
      setup: async ({ server }) => {
        if (!isControl) {
          await takePort(server.port)
          console.log('another process took port', server.port)
        }
      },
    },
  },
})

try {
  const { port } = await rsbuild.preview()
  console.log('OK: preview listens on port', port)
} catch (error) {
  console.log('BUG: preview failed with', error.code ?? error.message)
  process.exitCode = 1
}

// The servers above stay open; exit explicitly.
process.exit()
