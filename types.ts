export interface SiteNode {
  path: string;
  title: string;
  description: string;
  priority: 1 | 2 | 3 | 4 | 5;
  category: 'Must-Have' | 'Money Maker' | 'Traffic Magnet' | 'Trust & Support' | 'Niche' | 'Other';
  seoKeywords: string[];
}

export interface SiteStructure {
  siteName: string;
  primaryFocus: string;
  nodes: SiteNode[];
  summary: string;
  seoStrategy: string;
}

export enum BusinessType {
  LOTTERY = 'Lottery (หวย)',
  CASINO = 'Casino (คาสิโน)',
  SLOTS = 'Slots (สล็อต)',
  SPORTS = 'Football/Sports (แทงบอล)',
}

export interface GenerationConfig {
  selectedTypes: BusinessType[];
  brandTone: string;
}

// SEO Brief Generator Types
export interface PageStructure {
  url: string;
  category: string;
  mainKeyword: string;
  pageTitle: string;
}

export interface BriefData {
  mainKeywords: string[];
  additionalKeywords: string[];
  url: string;
  seoTitle: string;
  seoDescription: string;
  internalLinks: string[];
}

export interface GeneratedBrief {
  id: string;
  pageData: PageStructure;
  content: string; // JSON string representation of BriefData
  status: 'idle' | 'loading' | 'success' | 'error';
  errorMessage?: string;
}