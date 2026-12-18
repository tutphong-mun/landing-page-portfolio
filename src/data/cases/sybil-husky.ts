import type { CaseStudy } from '../caseStudies';

export default {
  slug: 'sybil-husky',
  sidebarName: 'Sybil Husky',
  metaFirst: true,
  hideSectionHeadings: true,
  hideToc: true,
  wideColumn: true,
  subtitle:
    'A Web3 NFT collectible brand and airdrop platform set in an Arctic world. Covers vector branding, six husky character tiers, Day/Night illustrations, and a live Next.js site.',
  subtitleTh:
    'แบรนด์ NFT และแพลตฟอร์ม Airdrop ในโลกแฟนตาซีขั้วโลก ครอบคลุมตั้งแต่โลโก้ คาแรคเตอร์ฮัสกี้ 6 ระดับ ฉาก Day/Night แบบเต็มจอ จนถึงหน้าเว็บไซต์ Next.js ที่ใช้งานได้จริง',
  meta: [
    { label: 'Role', value: 'Brand, Character & UI Designer' },
    { label: 'Tags', value: 'Web Design, Character Design, Brand Identity' },
    { label: 'Year', value: '2024' },
  ],
  cover: {
    kind: 'photo',
    image: '07-sybil-mac-mockup',
    alt: 'Sybil Husky landing page displayed on a MacBook mockup over an illustrated snowy mountain landscape',
    bg: '#c7a4e8',
    position: 'center center',
  },
  overviewParagraphs: [],
  overviewParagraphsTh: [],
  challengeHeading: 'Concept',
  challengeTocLabel: 'Concept',
  challenge: {
    paragraphs: [
      'DeFi tools often intimidate newcomers with dense tables and dark dashboards, while many NFT projects use busy mascots that fall apart at small UI sizes.',
      'The design bridges both: a clean husky mark that holds up from favicon to hero banner, paired with real site features like Mint tier cards, a 38-month airdrop estimator, and an FAQ inside a storybook Arctic setting.',
    ],
    paragraphsTh: [
      'เครื่องมือ DeFi ส่วนใหญ่มักเต็มไปด้วยตารางตัวเลขและหน้าจอดำที่ดูยากสำหรับมือใหม่ ขณะที่โปรเจกต์ NFT หลายแห่งใช้มาสคอตที่ลายเส้นแน่นจนดูไม่ออกเวลาถูกย่อบน UI',
      'งานนี้เลยรวมทั้งสองฝั่งเข้าด้วยกัน: โลโก้หัวฮัสกี้มินิมอลที่คมชัดตั้งแต่ขนาด Favicon ถึงแบนเนอร์ใหญ่ คู่กับฟีเจอร์ใช้งานจริงอย่างการ์ด Mint ตัวคำนวณ Airdrop 38 เดือน และ FAQ ในฉากโลกขั้วโลกที่ดูเป็นมิตร',
    ],
    callouts: [],
  },
  sections: [
    {
      id: 'world',
      tocLabel: 'World & environment',
      heading: 'Dual Day & Night Arctic world',
      paragraphs: [],
      paragraphsTh: [],
      blocks: [{ kind: 'sybil-world' }],
    },
    {
      id: 'tiers',
      tocLabel: 'Character & NFT tiers',
      heading: 'Character & NFT tiers',
      paragraphs: [],
      paragraphsTh: [],
      blocks: [
        {
          kind: 'figure-stack',
          items: [
            {
              image: '07-sybil-artwork-tiers',
              alt: 'Sybil Husky character tiers artwork: Husky Apprentice, Husky Sorcerer, and Husky Supreme',
            },
            {
              image: '07-sybil-artwork-special',
              alt: 'Sybil Husky special editions artwork: Special Husky (Detective) and Super Special Husky (Cosmic)',
            },
          ],
          caption:
            'Core character tiers (Apprentice, Sorcerer, Supreme) & limited collector editions (Special Detective, Super Special Cosmic).',
          captionTh:
            'ชุดคาแรคเตอร์ระดับหลัก (Apprentice, Sorcerer, Supreme) และรุ่นพิเศษ (Special Detective, Super Special Cosmic)',
        },
      ],
    },
    {
      id: 'landing',
      tocLabel: 'Live landing page',
      heading: 'Live landing page experience',
      paragraphs: [],
      paragraphsTh: [],
      blocks: [{ kind: 'sybil-live', liveUrl: 'https://sybil-husky.vercel.app' }],
    },
  ],
  outcome:
    'Shipped the full visual package and Next.js landing page: vector logo, dual 4K Day/Night environments, six character card tiers, and working mint and estimator controls.',
  outcomeTh:
    'ส่งมอบครบทั้งชุดภาพลักษณ์และหน้าเว็บไซต์ Next.js จริง ตั้งแต่โลโก้เวกเตอร์ ฉาก Day/Night 4K การ์ดคาแรคเตอร์ 6 ระดับ จนถึงหน้า Mint และตัวคำนวณที่กดใช้งานได้จริง',
} satisfies CaseStudy;
