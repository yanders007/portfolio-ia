export interface Profile {
  id: string
  name: string
  avatar_url: string | null
  email: string | null
  github_url: string | null
  linkedin_url: string | null
  twitter_url: string | null
  gpa: number | null
  gpa_reasoning: string | null
  updated_at: string
}

export interface Project {
  id: string
  title: string
  description: string | null
  tech_stack: string[]
  github_url: string | null
  live_url: string | null
  image_url: string | null
  relevance_score: number
  ai_reasoning: string | null
  created_at: string
  updated_at: string
}

export interface Skill {
  id: string
  name: string
  category: string
  level: number
  relevance_score: number
  ai_reasoning: string | null
  created_at: string
}

export interface Certificate {
  id: string
  title: string
  issuer: string
  issue_date: string | null
  description: string | null
  file_path: string | null
  file_type: 'image' | 'pdf' | null
  relevance_score: number
  ai_reasoning: string | null
  created_at: string
  updated_at: string
}

export interface RankResult {
  id: string
  relevance_score: number
  ai_reasoning: string
}
