const ENV_NAMES = { apiKey: 'VITE_API_KEY', authDomain: 'VITE_AUTH_DOMAIN', projectId: 'VITE_PROJECT_ID', appId: 'VITE_APP_ID' }

/** Shown instead of a blank page when Firebase env vars are missing. */
export default function ConfigError({ missing }) {
  return (
    <div style={{ maxWidth: 560, margin: '15vh auto', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 22 }}>Configuration missing</h1>
      <p>Copy <code>.env.example</code> to <code>.env</code>, fill in these Firebase values, then restart the dev server:</p>
      <pre>{missing.map((k) => ENV_NAMES[k] || k).join('\n')}</pre>
    </div>
  )
}
