import type { CaseStudy } from '../caseStudies';

export default {
  slug: '16-personalities',
  sidebarName: '16 Personalities',
  metaFirst: true,
  hideSectionHeadings: true,
  hideToc: true,
  wideColumn: true,
  subtitle:
    'A 60-page illustrated book interpreting all 16 MBTI personality types in my own drawing style, paired with AR so the printed pages come alive.',
  subtitleTh:
    'หนังสือภาพประกอบ 60 หน้า ที่ตีความบุคลิกภาพ MBTI ทั้ง 16 แบบในสไตล์การวาดของตัวเอง พร้อมระบบ AR ให้สแกนหน้าหนังสือแล้วตัวละครเคลื่อนไหวได้จริง',
  meta: [
    { label: 'Role', value: 'Book Designer & Illustrator' },
    { label: 'Tags', value: 'Character Design, Book Design' },
    { label: 'Year', value: '2022' },
  ],
  cover: {
    kind: 'photo',
    image: '06-16p-cover-banner',
    alt: 'All sixteen 16 Personalities illustrated book spreads laid out in a diagonal flatlay',
    bg: '#ece8e1',
    position: 'center center',
  },
  overviewParagraphs: [],
  overviewParagraphsTh: [],
  challengeHeading: 'Concept',
  challengeTocLabel: 'Concept',
  challenge: {
    paragraphs: [
      'Personality frameworks often read like textbooks, so I illustrated all 16 types as approachable characters organized by four color families across 60 pages. Scanning the printed spreads with a phone triggers AR animations that bring each character and scene to life.',
    ],
    paragraphsTh: [
      'ทฤษฎีจิตวิทยามักดูเป็นวิชาการและอ่านยาก เลยตีความทั้ง 16 บุคลิกภาพใหม่เป็นตัวละครและภาพประกอบที่เข้าถึงง่าย แบ่งเป็น 4 กลุ่มสีตลอดทั้ง 60 หน้า พร้อมใส่ AR ให้สแกนผ่านมือถือแล้วตัวละครขยับได้จริงบนหน้ากระดาษ',
    ],
    callouts: [],
  },
  sections: [
    {
      id: 'identity',
      tocLabel: 'Identity & system',
      heading: 'Logo, typography & color system',
      paragraphs: [],
      paragraphsTh: [],
      blocks: [
        {
          kind: 'book-identity',
          caption: 'Rounded geometric book logotype paired with the Mitr Thai–Latin typeface.',
          captionTh: 'โลโก้หน้าปกทรงเรขาคณิตโค้งมนคู่กับฟอนต์ Mitr ที่ออกแบบให้เป็นมิตรและอ่านง่าย',
        },
        {
          kind: 'palette',
          variant: 'cards',
          caption: 'Four MBTI group colors (CMYK calibrated) used across chapter tabs, character accents, and spreads.',
          captionTh: 'ชุด 4 สีประจำกลุ่ม MBTI ที่ใช้คุมทั้งแท็บคั่นบท เสื้อผ้าตัวละคร และโทนสีในแต่ละหน้าคู่',
        },
      ],
    },
    {
      id: 'character-design',
      tocLabel: 'Character design',
      heading: 'Character design: 16 animated MBTI cast',
      paragraphs: [],
      paragraphsTh: [],
      blocks: [
        {
          kind: 'personality-cast',
          caption: 'Click any character avatar on the right to preview their looping animation and personality traits.',
          captionTh: 'คลิกที่ไอคอนตัวละครด้านขวาเพื่อดูแอนิเมชันและบุคลิกภาพของแต่ละไทป์',
        },
      ],
    },
    {
      id: 'spreads',
      tocLabel: 'Editorial spreads',
      heading: 'Color-coded double-page spreads',
      paragraphs: [],
      paragraphsTh: [],
      blocks: [
        {
          kind: 'book-mockups',
          caption: 'Printed book cover and color-coded double-page spread mockups across all four MBTI groups.',
          captionTh: 'ม็อกอัพปกหนังสือฉบับพิมพ์และหน้าคู่แยกสีครบทั้ง 4 กลุ่มบุคลิกภาพ MBTI',
        },
      ],
    },
    {
      id: 'interactive-book',
      tocLabel: 'Interactive book',
      heading: 'Explore the interactive book',
      paragraphs: [],
      paragraphsTh: [],
      blocks: [
        {
          kind: 'book-flipbook',
          caption: 'Interactive 60-page edition. Click, drag a page edge, or use arrow keys (← / →) to flip.',
          captionTh: 'หนังสือแบบ Interactive ครบ 60 หน้า คลิก ลากมุมหน้า หรือกดลูกศร ← / → เพื่อพลิกหน้า',
        },
      ],
    },
  ],
  outcome:
    'Completed a print-ready 60-page thesis book with 16 AR character loops, custom cover logotype, and 16 illustrated spreads that make MBTI personality types fun to explore.',
  outcomeTh:
    'ส่งมอบโปรเจกต์ธีสิสหนังสือ 60 หน้าพร้อมพิมพ์ พร้อมแอนิเมชันคาแรคเตอร์ AR ทั้ง 16 ตัว โลโก้หน้าปก และหน้าคู่ 16 ฉาก ที่ทำให้เรื่องจิตวิทยาบุคลิกภาพสนุกและเข้าถึงง่าย',
} satisfies CaseStudy;
