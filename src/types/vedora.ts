export type RouteView = 'home' | 'promotion-partner' | 'wall-of-love';

export interface ServiceItem {
  id: string;
  code: string;
  group: 'SOFTWARE' | 'SECURITY_IOT' | 'AI_RND';
  icon: string;
  title: string;
  description: string;
  highlights: string[];
}

export interface SolutionItem {
  id: string;
  code: string;
  icon: string;
  title: string;
  description: string;
  deliverables: string[];
}

export interface ProjectItem {
  id: string;
  category: string;
  title: string;
  description: string;
  tech: string[];
  typeLabel: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ReviewSubmission {
  name: string;
  relation: string;
  rating: number;
  title?: string;
  body: string;
}
