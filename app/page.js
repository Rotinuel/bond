// Middleware redirects authenticated users to /dashboard
// and unauthenticated users who hit protected routes to /login.
// This page is a fallback (rarely seen).
export default function Home() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100dvh' }}>
      <p style={{ fontFamily: 'Georgia, serif', color: '#c97b7b' }}>Loading Bond…</p>
    </div>
  )
}
