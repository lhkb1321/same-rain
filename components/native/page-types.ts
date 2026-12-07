// The shape a page component receives from the renderer, and the shape of a
// section in content/*.json. Every page declares what it uses; nothing here
// carries a layout.

export type SectionItem = { title?: string; body?: string };

export type SectionTable = {
  caption?: string;
  columns?: string[];
  rows?: { cells?: string[]; status?: string }[];
  lastCheckedAt?: string;
};

export type SectionImage = {
  src?: string;
  alt?: string;
  credit?: string;
  sourceUrl?: string;
  caption?: string;
  width?: number;
  height?: number;
};

export type SectionVideo = { src?: string; title?: string };

export type PageSection = {
  id?: string;
  title?: string;
  body?: string;
  items?: SectionItem[];
  steps?: SectionItem[];
  table?: SectionTable;
  image?: SectionImage;
  video?: SectionVideo;
  lastCheckedAt?: string;
};

export type FaqItem = { question: string; answer: string };

export type PageCta = { label: string; href: string; kind?: string };

export type PageContent = {
  title?: string;
  description?: string;
  h1?: string;
  heroText?: string;
  eyebrow?: string;
  ctas?: PageCta[];
  sections?: PageSection[];
  faq?: FaqItem[];
};

export type NativePageProps = {
  route?: { path: string; [key: string]: unknown };
  content?: PageContent;
  config?: { language?: string; [key: string]: unknown };
};
