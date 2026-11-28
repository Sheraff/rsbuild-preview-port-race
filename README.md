# rsbuild-preview-port-race

> Written with an AI assistant (Claude).

Reproduction for an Rsbuild issue: `rsbuild.preview()` picks a free port, then binds it a moment later.
If another process takes the port in that moment, the preview fails with `EADDRINUSE`.

Issue: https://github.com/web-infra-dev/rsbuild/issues/9004

```sh
npm install
npm run repro    # BUG: preview failed with EADDRINUSE (exit 1)
npm run control  # OK: preview listens on port …
```

`repro.mjs` uses `server.setup` (it runs after Rsbuild picked the port and before it binds it) to take the
port, the way another process could. `control` is the same script without taking the port.

`app/dist/index.html` is the "built" app the preview serves.

Tested with @rsbuild/core 2.3.5 and 2.3.3, Node 26.12.1, Linux x64.
