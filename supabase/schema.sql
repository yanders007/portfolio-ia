-- ============================================================
-- PORTFOLIO AI — Schéma Supabase
-- Colle ce SQL dans l'éditeur SQL de ton projet Supabase
-- ============================================================

-- Table profil (une seule ligne : les infos de l'owner)
CREATE TABLE IF NOT EXISTS profile (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL DEFAULT 'Développeur',
  avatar_url  TEXT,
  email       TEXT,
  github_url  TEXT,
  linkedin_url TEXT,
  twitter_url TEXT,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Table projets
CREATE TABLE IF NOT EXISTS projects (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title            TEXT NOT NULL,
  description      TEXT,
  tech_stack       TEXT[] DEFAULT '{}',
  github_url       TEXT,
  live_url         TEXT,
  image_url        TEXT,
  relevance_score  FLOAT DEFAULT 50,
  ai_reasoning     TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Table compétences
CREATE TABLE IF NOT EXISTS skills (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name             TEXT NOT NULL,
  category         TEXT NOT NULL DEFAULT 'Autre',
  level            INTEGER DEFAULT 50 CHECK (level >= 0 AND level <= 100),
  relevance_score  FLOAT DEFAULT 50,
  ai_reasoning     TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Table certificats / diplômes
CREATE TABLE IF NOT EXISTS certificates (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title            TEXT NOT NULL,
  issuer           TEXT NOT NULL,
  issue_date       DATE,
  description      TEXT,
  file_path        TEXT,
  file_type        TEXT CHECK (file_type IN ('image', 'pdf')),
  relevance_score  FLOAT DEFAULT 50,
  ai_reasoning     TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE profile      ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects     ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills       ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- Lecture publique (tout le monde peut lire)
CREATE POLICY "Public read profile"      ON profile      FOR SELECT USING (true);
CREATE POLICY "Public read projects"     ON projects     FOR SELECT USING (true);
CREATE POLICY "Public read skills"       ON skills       FOR SELECT USING (true);
CREATE POLICY "Public read certificates" ON certificates FOR SELECT USING (true);

-- Écriture admin seulement : le compte dont l'e-mail est EXACTEMENT
-- l'adresse admin. « Authentifié » ne suffit pas : si les inscriptions
-- publiques sont ouvertes, n'importe qui deviendrait admin.
-- ⚠️ Remplace TON_EMAIL_ADMIN par ton vrai e-mail avant d'exécuter,
-- et ferme les inscriptions publiques dans Supabase
-- (Authentication > Providers > Email > "Allow new users to sign up" : OFF).
CREATE POLICY "Admin all profile"      ON profile      FOR ALL USING ((auth.jwt() ->> 'email') = 'TON_EMAIL_ADMIN');
CREATE POLICY "Admin all projects"     ON projects     FOR ALL USING ((auth.jwt() ->> 'email') = 'TON_EMAIL_ADMIN');
CREATE POLICY "Admin all skills"       ON skills       FOR ALL USING ((auth.jwt() ->> 'email') = 'TON_EMAIL_ADMIN');
CREATE POLICY "Admin all certificates" ON certificates FOR ALL USING ((auth.jwt() ->> 'email') = 'TON_EMAIL_ADMIN');

-- ============================================================
-- Storage bucket pour les certifs (privé)
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('certificates', 'certificates', false)
ON CONFLICT DO NOTHING;

-- Lecture du bucket : admin seulement. Les visiteurs passent par
-- /api/view, qui génère une URL signée côté serveur (service role) ;
-- aucune policy publique n'est nécessaire pour ça.
CREATE POLICY "Admin read certs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'certificates' AND (auth.jwt() ->> 'email') = 'TON_EMAIL_ADMIN');

-- Upload/delete pour l'admin seulement (e-mail exact, voir plus haut)
CREATE POLICY "Admin upload certs"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'certificates' AND (auth.jwt() ->> 'email') = 'TON_EMAIL_ADMIN');

CREATE POLICY "Admin delete certs"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'certificates' AND (auth.jwt() ->> 'email') = 'TON_EMAIL_ADMIN');

-- ============================================================
-- Profil par défaut
-- ============================================================
INSERT INTO profile (name) VALUES ('Ton Nom') ON CONFLICT DO NOTHING;
