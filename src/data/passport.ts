import {
  contact,
  education,
  experience,
  profile,
  profileTools,
  skills,
  tools,
  type Job,
  type ToolId,
} from './site';
import { projects, type Project } from './projects';
import { generatePassportMrz, type MrzResult } from '../lib/mrz';

export type SpreadId =
  | 'cover'
  | 'profile'
  | 'work-a'
  | 'work-b'
  | 'experience'
  | 'skills'
  | 'contact'
  | 'back';

export type SpreadPaperTone = 'leather' | 'cream' | 'coral' | 'marigold';

export interface PassportSpread {
  index: number;
  id: SpreadId;
  code: string; // "00" .. "07"
  label: string;
  labelTh: string;
  shortLabel: string;
  shortLabelTh: string;
  paperTone: SpreadPaperTone;
  leftPageNo?: string;
  rightPageNo?: string;
  projectSlugs?: readonly string[];
}

export const WORK_SPREAD_SLUGS = {
  'work-a': ['k2o', 'startup-standup', 'thumbnails-posters', 'visual-content'],
  'work-b': ['infographic', '16-personalities', 'sybil-husky'],
} as const;

export const PASSPORT_SPREADS: readonly PassportSpread[] = [
  {
    index: 0,
    id: 'cover',
    code: '00',
    label: 'Cover',
    labelTh: 'ปกหน้า',
    shortLabel: 'Cover',
    shortLabelTh: 'ปกหน้า',
    paperTone: 'leather',
  },
  {
    index: 1,
    id: 'profile',
    code: '01',
    label: 'Profile & Bio',
    labelTh: 'ข้อมูลส่วนตัว',
    shortLabel: 'Profile',
    shortLabelTh: 'โปรไฟล์',
    paperTone: 'cream',
    leftPageNo: '01',
    rightPageNo: '02',
  },
  {
    index: 2,
    id: 'work-a',
    code: '02',
    label: 'Selected Work I',
    labelTh: 'ผลงานคัดสรร I',
    shortLabel: 'Work I',
    shortLabelTh: 'ผลงาน I',
    paperTone: 'coral',
    leftPageNo: '03',
    rightPageNo: '04',
    projectSlugs: WORK_SPREAD_SLUGS['work-a'],
  },
  {
    index: 3,
    id: 'work-b',
    code: '03',
    label: 'Selected Work II',
    labelTh: 'ผลงานคัดสรร II',
    shortLabel: 'Work II',
    shortLabelTh: 'ผลงาน II',
    paperTone: 'cream',
    leftPageNo: '05',
    rightPageNo: '06',
    projectSlugs: WORK_SPREAD_SLUGS['work-b'],
  },
  {
    index: 4,
    id: 'experience',
    code: '04',
    label: 'Experience & Visas',
    labelTh: 'ประสบการณ์ทำงาน',
    shortLabel: 'Experience',
    shortLabelTh: 'ประสบการณ์',
    paperTone: 'cream',
    leftPageNo: '07',
    rightPageNo: '08',
  },
  {
    index: 5,
    id: 'skills',
    code: '05',
    label: 'Skills & Tools',
    labelTh: 'ทักษะและเครื่องมือ',
    shortLabel: 'Skills',
    shortLabelTh: 'ทักษะ',
    paperTone: 'marigold',
    leftPageNo: '09',
    rightPageNo: '10',
  },
  {
    index: 6,
    id: 'contact',
    code: '06',
    label: 'Contact & Customs',
    labelTh: 'ติดต่อ',
    shortLabel: 'Contact',
    shortLabelTh: 'ติดต่อ',
    paperTone: 'cream',
    leftPageNo: '11',
    rightPageNo: '12',
  },
  {
    index: 7,
    id: 'back',
    code: '07',
    label: 'Back Cover',
    labelTh: 'ปกหลัง',
    shortLabel: 'Back',
    shortLabelTh: 'ปกหลัง',
    paperTone: 'leather',
  },
] as const;

export const SPREAD_BY_ID: Record<SpreadId, PassportSpread> = PASSPORT_SPREADS.reduce(
  (acc, spread) => {
    acc[spread.id] = spread;
    return acc;
  },
  {} as Record<SpreadId, PassportSpread>,
);

const PROJECT_BY_SLUG: Record<string, Project> = projects.reduce(
  (acc, project) => {
    acc[project.slug] = project;
    return acc;
  },
  {} as Record<string, Project>,
);

/**
 * Resolve the ordered Project records belonging to a work spread.
 */
export function getProjectsForSpread(spreadId: 'work-a' | 'work-b'): Project[] {
  return WORK_SPREAD_SLUGS[spreadId]
    .map((slug) => PROJECT_BY_SLUG[slug])
    .filter((p): p is Project => Boolean(p));
}

/**
 * Find which work spread owns a given project slug.
 */
export function getSpreadForProjectSlug(slug: string): 'work-a' | 'work-b' | null {
  if ((WORK_SPREAD_SLUGS['work-a'] as readonly string[]).includes(slug)) return 'work-a';
  if ((WORK_SPREAD_SLUGS['work-b'] as readonly string[]).includes(slug)) return 'work-b';
  return null;
}

export type VisaStampShape = 'rect' | 'oval' | 'circle';

export interface VisaStampMeta {
  id: string;
  stampCode: string;
  port: string;
  shape: VisaStampShape;
  inkColor: string;
  rotation: number; // degrees for authentic hand-stamped tilt
  job: Job;
}

const findJob = (companyStartsWith: string): Job => {
  const match = experience.find((item) => item.company.startsWith(companyStartsWith));
  if (!match) {
    throw new Error(`Missing experience entry in src/data/site.ts for "${companyStartsWith}"`);
  }
  return match;
};

export const CAREER_VISA_STAMPS: readonly VisaStampMeta[] = [
  {
    id: 's2o-festival',
    stampCode: 'BKK · S2O',
    port: 'FESTIVAL KV & BRANDING',
    shape: 'rect',
    inkColor: '#C8283B',
    rotation: -4,
    job: findJob('S2O Festival'),
  },
  {
    id: 'mollage-bkk',
    stampCode: 'BKK · MLG',
    port: 'PRODUCTION HOUSE',
    shape: 'oval',
    inkColor: '#1E4E8C',
    rotation: 3.5,
    job: findJob('MollageBKK'),
  },
  {
    id: 'binance-th',
    stampCode: 'BKK · BTH',
    port: 'CAMPAIGN & SOCIAL',
    shape: 'circle',
    inkColor: '#9A6300',
    rotation: -2.5,
    job: findJob('Binance TH'),
  },
  {
    id: 'enter-to-start',
    stampCode: 'BKK · ETS',
    port: 'EDITORIAL & MOTION',
    shape: 'rect',
    inkColor: '#1F6F54',
    rotation: 2,
    job: findJob('Enter to Start'),
  },
] as const;

export interface PostageStampMeta {
  id: ToolId;
  abbr: string;
  name: string;
  category: string;
  categoryTh: string;
  accentColor: string;
  code: string;
  isCore: boolean;
}

const TOOL_STYLE_META: Record<
  ToolId,
  { category: string; categoryTh: string; accentColor: string; code: string }
> = {
  ps: { category: 'Imaging', categoryTh: 'แต่งภาพ', accentColor: '#0073E6', code: '01' },
  ai: { category: 'Vector', categoryTh: 'เวกเตอร์', accentColor: '#D96B00', code: '02' },
  ae: { category: 'Motion', categoryTh: 'โมชัน', accentColor: '#6E46B8', code: '03' },
  pr: { category: 'Video', categoryTh: 'ตัดต่อ', accentColor: '#8E3A9C', code: '04' },
  lr: { category: 'Color', categoryTh: 'ปรับสี', accentColor: '#1A85B8', code: '05' },
  id: { category: 'Editorial', categoryTh: 'สิ่งพิมพ์', accentColor: '#C42B5A', code: '06' },
  blender: { category: '3D', categoryTh: 'สามมิติ', accentColor: '#E06D1B', code: '07' },
  figma: { category: 'UI / Web', categoryTh: 'ยูไอ/เว็บ', accentColor: '#0F9D68', code: '08' },
  procreate: { category: 'Illustration', categoryTh: 'วาดภาพ', accentColor: '#3B5998', code: '09' },
};

const ALL_TOOL_IDS: readonly ToolId[] = [
  'ps',
  'ai',
  'ae',
  'pr',
  'lr',
  'id',
  'blender',
  'figma',
  'procreate',
];

export const TOOL_POSTAGE_STAMPS: readonly PostageStampMeta[] = ALL_TOOL_IDS.map((id) => ({
  id,
  abbr: tools[id].abbr,
  name: tools[id].name,
  isCore: profileTools.includes(id),
  ...TOOL_STYLE_META[id],
}));

export interface PassportMeta {
  title: string;
  edition: string;
  documentType: string;
  passportNumber: string;
  issuingCountry: string;
  countryCode: string;
  city: string;
  issueDate: string;
  expiryDate: string;
  roleStamps: readonly string[];
  mrz: MrzResult;
}

export const PASSPORT_META: PassportMeta = {
  title: 'DESIGNER PASSPORT',
  edition: '2026',
  documentType: 'P',
  passportNumber: 'TP2026BKK',
  issuingCountry: 'THAILAND',
  countryCode: 'THA',
  city: 'BANGKOK',
  issueDate: '01 JAN 2026',
  expiryDate: '31 DEC 2031',
  roleStamps: ['GRAPHIC DESIGNER', 'VISUAL DESIGNER', 'BANGKOK · TH'],
  mrz: generatePassportMrz(),
};

export { contact, education, experience, profile, skills };
