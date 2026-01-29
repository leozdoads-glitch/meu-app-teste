
export enum Intensity {
  LEVE = 'Leve',
  MEDIO = 'Médio',
  PESADO = 'Pesado',
  EXTREMO = 'Extremo'
}

export enum WorkStatus {
  DRAFT = 'Rascunho',
  PUBLISHED = 'Publicado',
  ARCHIVED = 'Arquivado'
}

export type UserRole = 'MASTER' | 'ADMIN' | 'SUPPORT' | 'READER';

export interface ProgressionLevel {
  id: string;
  label: string;
  minBooks: number;
  title: string;
  description: string;
  badge: {
    name: string;
    description: string;
  };
}

export interface Chapter {
  id: string;
  bookId: string;
  title: string;
  content: string;
  isReviewed: boolean;
  order: number;
}

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  synopsis: string;
  coverUrl: string;
  intensity: Intensity;
  tags: string[];
  status: WorkStatus;
  isOriginal: boolean;
  isNew: boolean;
  isPopular: boolean;
  totalChapters: number;
  wordCount: number;
  triggerWarnings: string[];
}

export interface HomeBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  visualTag?: string; // Etiqueta visual (Ex: "Original Nocturna", "Em Alta")
  actionType: 'book' | 'link';
  bookId?: string;
  externalLink?: string;
  imageUrl: string; // Base64
  isActive: boolean;
  order: number;
}

export type HomeSectionType = 'horizontal' | 'grid' | 'emotions' | 'editorial' | 'banner' | 'trending';
export type ContentSource = 'manual' | 'auto' | 'mixed';

export interface EmotionTheme {
  id: string;
  label: string;
  subtitle?: string;
  bannerUrl?: string; // Base64
  color: string;
  bookIds: string[];
  tags: string[]; // Auto-discovery by tag
  order: number;
  isActive: boolean;
}

export interface HomeSectionConfig {
  id: string;
  title: string;
  subtitle?: string;
  isActive: boolean;
  order: number;
  type: HomeSectionType;
  source: ContentSource;
  bookIds: string[]; // Manual selection
  tags: string[]; // Auto filter
  limit?: number;
  
  // Visual properties
  bgImage?: string;
  bgColor?: string;
  overlayOpacity?: number;
  ctaText?: string;
  ctaLink?: string;
}

export interface ReadingProgress {
  userId: string;
  bookId: string;
  chapterId: string;
  percent: number;
  lastRead: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isPremium: boolean;
  role: UserRole;
  createdAt: string;
  avatarUrl?: string;
  expiresAt?: string;
}
