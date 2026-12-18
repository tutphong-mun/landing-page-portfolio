import type { CaseStudy } from '../caseStudies';

const infographicItems = [
  {
    image: '05-info-bitcoin-timeline',
    alt: 'Timeline of major Bitcoin price events from 2020 to 2023',
    label: 'Bitcoin Timeline (2020–2023)',
    category: 'crypto',
    featured: true,
  },
  {
    image: '05-info-ethereum',
    alt: 'Five stages of the Ethereum roadmap infographic',
    label: 'Ethereum 5-Stage Roadmap',
    category: 'crypto',
  },
  {
    image: '05-info-documentaries',
    alt: 'Five crypto documentaries worth watching infographic',
    label: '5 Crypto Documentaries',
    category: 'crypto',
  },
  {
    image: '05-info-ev-sales',
    alt: 'Infographic comparing electric car prices and sales in Thailand',
    label: 'Thailand EV Prices & Sales',
    category: 'business',
  },
  {
    image: '05-info-pixar',
    alt: 'Infographic: nine business lessons from Pixar',
    label: '9 Business Lessons from Pixar',
    category: 'business',
  },
  {
    image: '05-info-skills',
    alt: 'Infographic: nine hard and soft skills companies look for',
    label: '9 Hard & Soft Skills',
    category: 'business',
    featured: true,
    alignRight: true,
  },
  {
    image: '05-info-investing',
    alt: 'Infographic: a beginner guide to investing',
    label: "Beginner's Guide to Investing",
    category: 'finance',
  },
  {
    image: '05-info-credit-cards',
    alt: 'Infographic comparing credit cards for fresh graduates',
    label: 'Credit Cards for Fresh Graduates',
    category: 'finance',
  },
];

export default {
  slug: 'infographic',
  sidebarName: 'Infographic',
  galleryOnly: true,
  metaFirst: true,
  hideSectionHeadings: true,
  hideToc: true,
  hideCover: true,
  wideColumn: true,
  subtitle:
    'Editorial infographics built to make finance, investing, and crypto easy to follow. Breaks down jargon, numbers, and timelines into clean visual guides for beginners.',
  subtitleTh:
    'ชุดอินโฟกราฟิกที่ตั้งใจย่อยเรื่องการเงิน การลงทุน และคริปโตให้อ่านง่าย แปลงศัพท์เทคนิค ตัวเลข และไทม์ไลน์ให้เป็นภาพที่เป็นมิตรสำหรับมือใหม่',
  meta: [
    { label: 'Role', value: 'Graphic Designer' },
    { label: 'Tags', value: 'Infographic, Data, Editorial' },
    { label: 'Year', value: '2022–2024' },
  ],
  cover: {
    kind: 'triptych',
    variant: 'portrait',
    cards: [
      {
        pos: 'is-left',
        image: '05-info-ev-sales',
        alt: 'Infographic comparing electric car prices and sales in Thailand',
      },
      {
        pos: 'is-right',
        image: '05-info-pixar',
        alt: 'Infographic: nine business lessons from Pixar',
      },
      {
        pos: 'is-center',
        image: '05-info-ethereum',
        alt: 'Infographic: the five stages of the Ethereum roadmap',
      },
    ],
  },
  overviewParagraphs: [],
  overviewParagraphsTh: [],
  challenge: {
    paragraphs: [],
    paragraphsTh: [],
    callouts: [],
  },
  sections: [
    {
      id: 'infographics',
      tocLabel: 'All infographics',
      heading: 'Editorial infographics collection',
      paragraphs: [],
      paragraphsTh: [],
      blocks: [
        {
          kind: 'bento-gallery',
          layout: 'bento-3-duo',
          aspect: '4 / 5',
          variant: 'light',
          items: infographicItems,
          caption: '4:5 editorial infographics. Click any card to view full resolution.',
          captionTh: 'ชุด Infographic ขนาด 4:5 คลิกที่ภาพเพื่อขยายอ่านเต็มขนาดได้',
        },
      ],
    },
  ],
  outcome:
    'Designed eight 4:5 infographics combining clear hierarchy, custom vector icons, and structured layouts to turn long articles into quick visual references.',
  outcomeTh:
    'ส่งมอบ Infographic 8 ชิ้นที่จัดลำดับข้อมูล ไอคอนเวกเตอร์ และตัวอักษรให้อ่านง่าย เปลี่ยนบทความยาวให้เป็นภาพสรุปที่คนเซฟเก็บไว้ดูได้ทันที',
} satisfies CaseStudy;
