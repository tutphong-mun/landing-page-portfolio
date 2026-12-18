export type CaseCover =
  | {
      kind: 'photo';
      image: string;
      alt: string;
      bg: string;
      position?: string;
    }
  | {
      kind: 'framed';
      image: string;
      alt: string;
      bg: string;
      maxWidth?: number;
    }
  | {
      kind: 'trio';
      images: [string, string, string];
      alts: [string, string, string];
      bg: string;
      aspect?: string;
    }
  | {
      kind: 'triptych';
      variant: 'landscape' | 'square' | 'portrait';
      cards: [
        { pos: 'is-left'; image: string; alt: string },
        { pos: 'is-right'; image: string; alt: string },
        { pos: 'is-center'; image: string; alt: string },
      ];
    }
  | {
      kind: 'logo';
      logoFile: string;
      alt: string;
      bg: string;
    };

export type CaseBlock =
  | { kind: 'text'; en: string; th: string }
  | {
      kind: 'figure';
      image: string;
      alt: string;
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
      aspect?: string;
      transparent?: boolean;
    }
  | {
      kind: 'figure-stack';
      items: { image: string; alt: string }[];
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'grid';
      cols: 2 | 3;
      items: { image: string; alt: string; label?: string; href?: string; linkLabel?: string }[];
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
      fit?: 'cover' | 'contain';
      aspect?: string;
    }
  | {
      kind: 'k2o-merch-bento';
      variant: 'a' | 'b';
      tag?: string;
      dividerBefore?: boolean;
      items: {
        image: string;
        alt: string;
        label: string;
        layers?: { side: 'front' | 'back'; image: string; alt: string; label: string }[];
        views?: { label: string; image: string; alt: string }[];
        viewIndex?: number;
      }[];
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'k2o-merch-prints';
      items: {
        image: string;
        alt: string;
        label: string;
        bg?: string;
        fit?: 'contain' | 'cover';
        views?: { label: string; image: string; alt: string }[];
        viewIndex?: number;
      }[];
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'k2o-identity-bento';
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'palette';
      variant?: 'strip' | 'bencho' | 'cards';
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'logo-showcase';
      leftSvg: string;
      leftAlt: string;
      rightSvg: string;
      rightAlt: string;
      bg?: string;
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'standup-mockups';
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'book-mockups';
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'personality-cast';
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'book-identity';
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'turntable-360';
      baseDir: string;
      frameCount: number;
      label: string;
      fps?: number;
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'video';
      name: string;
      label: string;
      poster?: string;
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'model';
      name: string;
      label: string;
      poster?: string;
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'map';
      name: string;
      label: string;
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'sybil-world';
    }
  | {
      kind: 'sybil-tiers';
    }
  | {
      kind: 'sybil-live';
      liveUrl: string;
    }
  | {
      kind: 'book-flipbook';
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'poster-deck';
      items: { image: string; alt: string; label?: string }[];
      initialIndex?: number;
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'bento-gallery';
      layout?: 'bento-4' | 'offset-2' | 'bento-3-duo';
      aspect?: string;
      variant?: 'light' | 'dark-stage';
      categories?: { id: string; label: string; labelTh?: string }[];
      items: {
        image: string;
        alt: string;
        label: string;
        category: string;
        featured?: boolean;
        alignRight?: boolean;
      }[];
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    };

export interface CaseSection {
  id: string;
  tocLabel: string;
  heading: string;
  divider?: boolean;
  paragraphs: string[];
  paragraphsTh: string[];
  hidden?: boolean;
  blocks: (CaseBlock & { hidden?: boolean })[];
}

export interface CaseStudy {
  slug: string;
  sidebarName: string;
  subtitle: string;
  subtitleTh: string;
  meta: { label: string; value: string }[];
  liveUrl?: { href: string; label: string };
  cover: CaseCover;
  overviewParagraphs: string[];
  overviewParagraphsTh: string[];
  galleryOnly?: boolean;
  metaFirst?: boolean;
  hideSectionHeadings?: boolean;
  hideToc?: boolean;
  hideCover?: boolean;
  containedCover?: boolean;
  wideColumn?: boolean;
  challengeHeading?: string;
  challengeTocLabel?: string;
  challenge: {
    paragraphs: string[];
    paragraphsTh: string[];
    callouts: { title: string; titleTh: string; body: string; bodyTh: string }[];
  };
  sections: CaseSection[];
  tools?: import('./projects').Project['tools'];
  outcome: string;
  outcomeTh: string;
}

// Server-side only. Editing a case never puts its full content in the 3D bundle.
const sources = import.meta.glob<CaseStudy>('./cases/*.ts', { eager: true, import: 'default' });
export const caseStudies: Record<string, CaseStudy> = Object.create(null);
for (const [path, study] of Object.entries(sources)) {
  if (!study?.slug || path !== './cases/' + study.slug + '.ts') {
    throw new Error('Match case filename and slug: ' + path);
  }
  const ids = new Set(['overview', 'challenge']);
  const sections = study.sections.filter(section => !section.hidden).map(section => {
    if (!section.id || ids.has(section.id)) throw new Error('Duplicate or empty section id: ' + path + ' ' + section.id);
    ids.add(section.id);
    return { ...section, blocks: section.blocks.filter(block => !block.hidden) };
  });
  caseStudies[study.slug] = { ...study, sections };
}
