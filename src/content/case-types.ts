export type CaseLink = {
  label: string;
  href: string;
};

export type CaseImage = {
  src: string;
  previewSmall?: string;
  zoomSrc?: string;
  width: number;
  height: number;
};

export type CaseMedia = CaseImage & {
  type: 'media';
  caption: string;
  actions?: CaseLink[];
  viewLabel?: string;
  full?: boolean;
  ratio?: string;
  fit?: 'cover' | 'contain';
  crop?: [scaleX: number, x: number, scaleY: number, y: number];
  presentation?: 'logo';
};

export type CaseBlock =
  | { type: 'text'; title?: string; text: string }
  | { type: 'paragraphs'; items: string[] }
  | { type: 'pages'; items: { number: string; title: string; text: string }[] }
  | { type: 'links'; actions: CaseLink[] }
  | { type: 'resources'; preview: CaseMedia; items: (CaseImage & { label: string; alt: string })[] }
  | { type: 'role'; title?: string; items: string[] }
  | { type: 'steps'; items: { number: string; title: string; text: string }[] }
  | { type: 'quote'; inline?: boolean; label: string; text: string }
  | { type: 'label'; text: string; wideOnly?: boolean }
  | { type: 'publications'; label: string; actions: CaseLink[]; wideOnly?: boolean }
  | { type: 'gallery'; rows: { posters: (CaseImage & { alt: string })[] }[] }
  | CaseMedia;

export type CaseLabels = {
    backToProjects: string;
    backToProjectsHref: string;
    contents: string;
    contentsTitle: string;
    contentsTag: string;
    externalPublications: string;
    otherProjects: string;
    otherProjectsTag: string;
    closeMedia: string;
    zoomMedia: string;
    zoomDetails: string;
    fitMedia: string;
};

export interface CaseEntry {
  title: string;
  seo: { title: string; description: string };
  kicker: string;
  summary: string;
  labels?: Partial<CaseLabels>;
  metadata?: { label: string; value: string }[];
  publications?: CaseLink[];
  website?: CaseLink;
  cover: Omit<CaseImage, 'width' | 'height'> & {
    alt: string;
    ratio?: string;
    fit?: 'cover' | 'contain';
    variantsFor?: string;
  };
  card?: {
    title?: string;
    description?: string;
    cover?: string;
    category?: string;
    tools?: string[];
    type?: string;
    dates?: string;
    order?: number;
    coverPosition?: { wide?: string; narrow?: string };
  };
  sections?: {
    id: string;
    label: string;
    longLabel?: string;
    tocLabel?: string;
    mobileLabel?: string;
    tag?: string;
    title: string;
    toc?: boolean;
    lead?: string;
    stackOnSmallDesktop?: boolean;
    content?: CaseBlock[];
    after?: CaseBlock[];
  }[];
  related?: string[];
}

export type CaseStudy = CaseEntry & { slug: string; sections: NonNullable<CaseEntry['sections']> };
