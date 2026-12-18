export default function Footer({ name }: { name: string }) {
  return (
    <footer style={{ padding: '2rem 1.5rem', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
        © {new Date().getFullYear()} {name} · Conçu avec passion · Tous droits réservés
      </p>
    </footer>
  )
}
