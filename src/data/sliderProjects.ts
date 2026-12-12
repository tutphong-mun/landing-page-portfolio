// Curated slide data for Portfolio 2.0 Horizontal Fullscreen Exhibition (Landscape).
// Maps all 7 projects to their strongest high-res artwork, editorial copy (EN/TH), and metadata.
import { projects } from './projects';
import { caseStudies } from './caseStudies';
import { assetUrl, imageEntry } from '../lib/media';

export interface SliderProject {
  no: string;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  subtitleTh: string;
  role: string;
  tags: string[];
  year: string;
  accent: string;
  src: string;
  srcSet: string;
  width: number;
  height: number;
  alt: string;
  focusX: number;
  focusY: number;
}

const SLIDE_ARTWORK: Record<
  string,
  {
    image: string;
    alt: string;
    focusX?: number;
    focusY?: number;
  }
> = {
  k2o: {
    image: '01-k2o-bg-wide',
    alt: 'K2O Songkran Music Festival underwater neon glass emblem over Bangkok skyline',
    focusX: 0.5,
    focusY: 0.5,
  },
  'startup-standup': {
    image: '02-standup-motion-poster',
    alt: 'Startup Standup Comedy bold key visual and event identity',
    focusX: 0.5,
    focusY: 0.5,
  },
  'thumbnails-posters': {
    image: '03-thumbs-netflix-snow',
    alt: 'Netflix Thailand YouTube thumbnail and entertainment key art',
    focusX: 0.5,
    focusY: 0.5,
  },
  'visual-content': {
    image: '04-content-tree-of-alpha',
    alt: 'Editorial newspaper collage artwork for Enter to Start',
    focusX: 0.5,
    focusY: 0.44,
  },
  infographic: {
    image: '05-info-ethereum',
    alt: 'Editorial infographic illustrating the five stages of the Ethereum roadmap',
    focusX: 0.5,
    focusY: 0.18,
  },
  '16-personalities': {
    image: '06-16p-cover-banner',
    alt: '16 Personalities illustrated editorial print book flatlay',
    focusX: 0.5,
    focusY: 0.5,
  },
  'sybil-husky': {
    image: '07-sybil-mac-mockup',
    alt: 'Sybil Husky brand identity, arctic fantasy world, and web design',
    focusX: 0.5,
    focusY: 0.5,
  },
};

function buildImageMeta(name: string) {
  const entry = imageEntry(name);
  if (!entry) {
    return {
      src: assetUrl(`media/${name}-800.webp`),
      srcSet: '',
      width: 1600,
      height: 1000,
    };
  }
  const largest = Math.max(...entry.sizes);
  const src = assetUrl(`media/${name}-${largest}.webp`);
  const srcSet = entry.sizes.map((w) => `${assetUrl(`media/${name}-${w}.webp`)} ${w}w`).join(', ');
  return {
    src,
    srcSet,
    width: entry.width,
    height: entry.height,
  };
}

export function getSliderProjects(): SliderProject[] {
  return projects.map((p) => {
    const cs = caseStudies[p.slug];
    const art = SLIDE_ARTWORK[p.slug];
    const img = buildImageMeta(art?.image ?? '01-k2o-bg-wide');

    const metaList = cs?.meta ?? [];
    const role = metaList.find((m) => m.label === 'Role')?.value ?? 'Graphic & Visual Designer';
    const tagsRaw = metaList.find((m) => m.label === 'Tags')?.value ?? '';
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const year = metaList.find((m) => m.label === 'Year')?.value ?? '';

    const fallbackDesc = Array.isArray(p.description) ? p.description.join(' ') : p.description;
    const fallbackDescTh = Array.isArray(p.descriptionTh) ? p.descriptionTh.join(' ') : p.descriptionTh;

    return {
      no: p.no,
      slug: p.slug,
      title: p.title,
      shortTitle: cs?.sidebarName ?? p.spine.label,
      subtitle: cs?.subtitle ?? fallbackDesc,
      subtitleTh: cs?.subtitleTh ?? fallbackDescTh,
      role,
      tags,
      year,
      accent: p.spine.bg,
      src: img.src,
      srcSet: img.srcSet,
      width: img.width,
      height: img.height,
      alt: art?.alt ?? p.title,
      focusX: art?.focusX ?? 0.5,
      focusY: art?.focusY ?? 0.5,
    };
  });
}
