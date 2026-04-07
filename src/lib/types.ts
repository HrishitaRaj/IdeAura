export type Platform = 'Instagram' | 'YouTube' | 'Blog' | 'Twitter' | 'TikTok' | 'LinkedIn';
export type ContentType = 'Reel' | 'Post' | 'Video' | 'Story' | 'Article' | 'Thread';
export type IdeaStatus = 'Raw' | 'Drafted' | 'Posted';

export interface Idea {
  id: string;
  title: string;
  tags: Platform[];
  contentType: ContentType;
  status: IdeaStatus;
  createdAt: string;
}

export interface ScheduledPost {
  id: string;
  title: string;
  platform: Platform;
  date: string; // ISO date
  ideaId?: string;
  completed: boolean;
}

export interface Note {
  id: string;
  title: string;
  hook: string;
  body: string;
  cta: string;
  ideaId?: string;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface EnergyLog {
  id: string;
  date: string; // ISO date
  energy: number;
  stress: number;
  motivation: number;
}
