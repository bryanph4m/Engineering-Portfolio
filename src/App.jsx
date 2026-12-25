import SimpleMode from './simple/SimpleMode'

// The 3D desk mode (src/desk, src/documents, src/ui) is disconnected as of
// 2026-12-15: nothing imports it, so it is not in the bundle. To reconnect it,
// restore the lazy import and the mode fork from git history (commit b56e2b4).
export default function App({ path }) {
  return (
    <div className="app-root">
      <SimpleMode path={path} />
    </div>
  )
}
