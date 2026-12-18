import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://portfolio-ia-mu.vercel.app'),
  title: 'Anderson Yabi — Portfolio',
  description: 'Portfolio développeur — Software Engineering · Cybersécurité · IA',
  openGraph: {
    title: 'Anderson Yabi — Portfolio',
    description: 'Software Engineering · Cybersécurité · IA Engineering',
    url: 'https://portfolio-ia-mu.vercel.app',
    siteName: 'Anderson Yabi',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Anderson Yabi — Portfolio' }],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anderson Yabi — Portfolio',
    description: 'Software Engineering · Cybersécurité · IA Engineering',
    images: ['/og.png'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        {/* Script de thème — doit s'exécuter AVANT le rendu pour éviter le flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('theme')
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark')
                }
              } catch {}
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
