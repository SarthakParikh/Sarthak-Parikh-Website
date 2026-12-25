export type LessonType = 'video' | 'blog';
export type DifficultyLevel = 'Foundation' | 'Practitioner' | 'Advanced';
export type PublishStatus = 'published' | 'draft';

export interface LessonResource {
  label: string;
  url: string;
}

export interface Track {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  level: DifficultyLevel;
  accent: 'emerald' | 'brass';
  order: number;
}

export interface Lesson {
  id: string;
  slug: string;
  trackId: string;
  type: LessonType;
  title: string;
  summary: string;
  youtubeUrl?: string;
  content: string;
  duration: string;
  level: DifficultyLevel;
  tags: string[];
  takeaways: string[];
  resources: LessonResource[];
  status: PublishStatus;
  order: number;
  publishedAt: string;
  updatedAt: string;
}

export interface LmsCatalog {
  version: string;
  siteUrl: string;
  portfolioUrl: string;
  updatedAt: string;
  tracks: Track[];
  lessons: Lesson[];
}
