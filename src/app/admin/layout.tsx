export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Pas de garde ici : elle bloquerait aussi /admin/login et
  // /admin/reset-password. La protection est dans page.tsx (dashboard).
  return <>{children}</>
}
