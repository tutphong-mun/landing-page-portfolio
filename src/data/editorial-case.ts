import type { CaseBlock, CaseStudy } from './caseStudies';
import type { Bilingual } from '../lib/passport3d/book-model';

// A short authoring format for the standard reader. Custom projects can
// still supply the entire CaseStudy object (e.g. cases/k2o.ts).
interface EditorialCase {
  slug: string;
  overview: Bilingual;
  cover?: CaseStudy['cover'];
  meta?: CaseStudy['meta'];
  tools?: CaseStudy['tools'];
  sections: {
    id: string;
    heading?: string;
    hidden?: boolean;
    blocks: (CaseBlock & { hidden?: boolean })[];
  }[];
}

export function editorialCase(input: EditorialCase): CaseStudy {
  const [en, th] = input.overview;
  return {
    slug: input.slug, sidebarName: input.slug, subtitle: en, subtitleTh: th,
    metaFirst: true, hideToc: true, wideColumn: true, tools: input.tools,
    meta: input.meta ?? [], hideCover: !input.cover,
    cover: input.cover ?? { kind: 'photo', image: '', alt: '', bg: 'transparent' },
    overviewParagraphs: [], overviewParagraphsTh: [],
    challenge: { paragraphs: [], paragraphsTh: [], callouts: [] },
    sections: input.sections.map(section => ({
      ...section, heading: section.heading ?? '', tocLabel: section.heading ?? section.id,
      paragraphs: [], paragraphsTh: [],
    })),
    outcome: '', outcomeTh: '',
  };
}
