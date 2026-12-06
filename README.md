# 🚀 Portfolio IA — Guide de déploiement complet

Stack : **Next.js 14 · Supabase · Claude API · Vercel** (tout gratuit)

---

## ✅ ÉTAPE 1 — Supabase (base de données + stockage)

1. Va sur [supabase.com](https://supabase.com) → **New project** (gratuit)
2. Donne un nom, choisis une région proche (ex: Europe West)
3. Note ton **mot de passe de base de données**
4. Une fois le projet créé, va dans **SQL Editor**
5. Copie-colle tout le contenu du fichier `supabase/schema.sql` et exécute-le
6. Va dans **Settings → API** et note :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ garde-le secret)
7. Va dans **Authentication → Users → Add user** et crée ton compte admin

---

## ✅ ÉTAPE 2 — Anthropic API Key

1. Va sur [console.anthropic.com](https://console.anthropic.com)
2. Crée un compte, va dans **API Keys → Create Key**
3. Note la clé → `ANTHROPIC_API_KEY`

---

## ✅ ÉTAPE 3 — Déploiement Vercel

1. Push ton code sur **GitHub** (compte gratuit)
2. Va sur [vercel.com](https://vercel.com) → **New Project** → importe ton repo
3. Dans **Environment Variables**, ajoute les 4 variables :
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ANTHROPIC_API_KEY=sk-ant-...
   ```
4. Clique **Deploy** — Vercel détecte Next.js automatiquement

---

## ✅ ÉTAPE 4 — Première connexion

1. Ton site est live sur `https://ton-projet.vercel.app`
2. Va sur `/admin/login` et connecte-toi avec ton compte Supabase
3. Dans l'onglet **Profil**, renseigne ton nom (s'affichera sur le site)
4. Ajoute quelques projets, compétences et certifications
5. Clique **Relancer l'IA** dans la sidebar → Claude va scorer tout ton contenu
6. Retourne sur la page publique → tout est classé par pertinence !

---

## 🔧 Développement local

```bash
# Installe les dépendances
npm install

# Copie le fichier d'environnement
cp .env.example .env.local
# Remplis les variables dans .env.local

# Lance le serveur de dev
npm run dev
# → http://localhost:3000
```

---

## 🏗 Architecture des fichiers

```
src/
├── app/
│   ├── page.tsx              ← Site public (Server Component)
│   ├── admin/
│   │   ├── layout.tsx        ← Guard d'authentification
│   │   ├── page.tsx          ← Dashboard admin
│   │   └── login/page.tsx    ← Page de connexion
│   └── api/
│       ├── rank/route.ts     ← POST → Claude classe tout le contenu
│       ├── upload/route.ts   ← POST → Upload fichier vers Supabase Storage
│       └── view/[id]/route.ts← GET  → URL signée (1h) pour voir un certif
├── components/
│   ├── public/               ← Composants du site visible
│   └── admin/                ← Dashboard admin complet
└── lib/
    ├── types.ts              ← Types TypeScript
    ├── supabase-client.ts    ← Client Supabase (browser)
    └── supabase-server.ts    ← Client Supabase (server) + admin
```

---

## 🤖 Comment fonctionne le classement IA

1. Depuis l'admin, tu ajoutes projets / skills / certifs
2. Tu cliques "Relancer l'IA" → appel à `POST /api/rank`
3. Claude analyse tout et attribue un score 0–100 à chaque item
4. Les scores sont stockés en base (`relevance_score`)
5. Le site public trie par score décroissant
6. Les items les moins bien notés sont cachés derrière "Voir plus"

**Prompt envoyé à Claude :** Il analyse chaque item selon son impact professionnel, sa rareté, sa pertinence pour un dev junior en cybersécurité/IA, et son caractère impressionnant pour un recruteur.

---

## 🔒 Sécurité des documents

- Les fichiers sont dans un **bucket privé** Supabase
- Personne ne peut y accéder directement
- Quand un visiteur clique "Voir le document", l'API génère une **URL signée valide 1h**
- L'image est affichée avec `pointer-events: none` + `draggable=false` + clic droit bloqué
- Les PDFs sont dans un iframe avec `#toolbar=0` (barre de téléchargement masquée)

---

## 💡 Tips

- Réexécute "Relancer l'IA" à chaque fois que tu ajoutes du contenu important
- Le site se revalide automatiquement toutes les 60 secondes (ISR)
- Pour forcer une revalidation immédiate : redéploie sur Vercel (gratuit, 2 clics)
- Ajoute `NEXT_PUBLIC_SITE_URL` dans Vercel pour les meta tags Open Graph
