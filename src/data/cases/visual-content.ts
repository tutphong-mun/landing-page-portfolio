import type { CaseStudy } from '../caseStudies';

// Curated 19-item Bento order (4-col dense grid):
// 3 featured 2x2 heroes (Left -> Right -> Left) + 16 1x1 tiles = 28 cells = 7 flush rows.
const articleVisualBentoItems = [
  {
    image: '04-content-tree-of-alpha',
    alt: 'Editorial poster: newspaper collage about crypto trader Tree of Alpha',
    label: 'Tree of Alpha · Trader Profile',
    category: 'culture',
    featured: true,
  },
  {
    image: '04-content-luck',
    alt: 'Editorial poster: orange dice on green, The Mechanism of Luck',
    label: 'The Mechanism of Luck',
    category: 'culture',
  },
  {
    image: '04-content-chatgpt',
    alt: 'Editorial poster comparing ChatGPT and Google Translate',
    label: 'ChatGPT vs Translate',
    category: 'tech',
  },
  {
    image: '04-content-word-vs-docs',
    alt: 'Editorial poster: why ChatGPT could help Microsoft Word overtake Google Docs',
    label: 'Word vs Google Docs',
    category: 'tech',
  },
  {
    image: '04-content-webtoon',
    alt: 'Editorial poster about investing in Webtoon as Korean soft power',
    label: 'Webtoon Soft Power',
    category: 'culture',
  },
  {
    image: '04-content-outlook-2023',
    alt: 'Editorial poster: Outlook 2023 global economy trends across energy, tech, real estate, and crypto',
    label: 'Outlook 2023',
    category: 'finance',
  },
  {
    image: '04-content-51-attack',
    alt: 'Editorial poster: Bitcoin 51% Attack explained',
    label: 'Bitcoin 51% Attack',
    category: 'crypto',
  },
  {
    image: '04-content-buyback',
    alt: 'Editorial poster explaining crypto buyback and token burn, half Bitcoin coin in flames',
    label: 'Buyback & Token Burn',
    category: 'crypto',
    featured: true,
    alignRight: true,
  },
  {
    image: '04-content-peter-schiff',
    alt: 'Editorial poster: Peter Schiff, legendary Bitcoin critic',
    label: 'Peter Schiff · Bitcoin Critic',
    category: 'crypto',
  },
  {
    image: '04-content-bear-market',
    alt: 'Editorial poster: what investors should do in a bear market',
    label: 'Bear Market Guide',
    category: 'crypto',
  },
  {
    image: '04-content-layer2',
    alt: 'Editorial poster on how Layer 2 will change the future of Ethereum',
    label: 'Ethereum Layer 2',
    category: 'crypto',
  },
  {
    image: '04-content-dnft',
    alt: 'Editorial poster explaining dynamic NFTs (dNFT)',
    label: 'Dynamic NFTs',
    category: 'crypto',
  },
  {
    image: '04-content-nft-photojournalism',
    alt: 'Editorial poster: how NFTs could reshape photojournalism',
    label: 'NFT Photojournalism',
    category: 'tech',
  },
  {
    image: '04-content-crypto-hacks',
    alt: 'Editorial poster: top 10 crypto hacks of 2022',
    label: '2022 Crypto Hacks',
    category: 'crypto',
  },
  {
    image: '04-content-call-center',
    alt: 'Editorial poster on call-center scam psychology, hooded figure in red',
    label: 'Scam Psychology',
    category: 'culture',
    featured: true,
  },
  {
    image: '04-content-money-management',
    alt: 'Editorial poster: why money management matters for investors',
    label: 'Money Management',
    category: 'finance',
  },
  {
    image: '04-content-mortgage',
    alt: 'Editorial poster: three techniques to pay off a home loan faster',
    label: 'Home Loan Tactics',
    category: 'finance',
  },
  {
    image: '04-content-credit-card-101',
    alt: 'Editorial poster: Credit Card 101 beginner guide',
    label: 'Credit Card 101',
    category: 'finance',
  },
  {
    image: '04-content-credit-card',
    alt: 'Editorial poster: credit cards for first jobbers',
    label: 'First-Jobber Credit',
    category: 'finance',
  },
];

export default {
  slug: 'visual-content',
  sidebarName: 'Article Visuals',
  galleryOnly: true,
  metaFirst: true,
  hideSectionHeadings: true,
  hideToc: true,
  hideCover: true,
  wideColumn: true,
  subtitle:
    'Social and web article covers for Enter to Start. Mixed photography with playful collage graphics so finance, tech, and crypto topics feel light and easy to get into.',
  subtitleTh:
    'ภาพประกอบบทความการเงิน เทคโนโลยี และคริปโตสำหรับ Enter to Start ใช้สไตล์คอลลาจผสมภาพถ่ายจริงกับกราฟิกในเฟรมเดียว เพื่อให้เรื่องที่ดูเครียดสนุกและน่าอ่านขึ้น',
  meta: [
    { label: 'Role', value: 'Graphic & Visual Designer' },
    { label: 'Tags', value: 'Article, Collage, Social Media' },
    { label: 'Year', value: '2022–2024' },
  ],
  cover: {
    kind: 'triptych',
    variant: 'square',
    cards: [
      {
        pos: 'is-left',
        image: '04-content-chatgpt',
        alt: 'Social post comparing ChatGPT and Google Translate',
      },
      {
        pos: 'is-right',
        image: '04-content-call-center',
        alt: 'Social post on call-center scam psychology',
      },
      {
        pos: 'is-center',
        image: '04-content-buyback',
        alt: 'Social post explaining crypto buyback and token burn',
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
      id: 'article-posters',
      tocLabel: 'Article posters',
      heading: 'Editorial article posters',
      paragraphs: [],
      paragraphsTh: [],
      blocks: [
        {
          kind: 'bento-gallery',
          variant: 'light',
          items: articleVisualBentoItems,
          caption: '19 square article posters for Enter to Start. Click any piece to view full size.',
          captionTh: 'โปสเตอร์บทความ 19 ชิ้นสำหรับ Enter to Start คลิกที่ภาพเพื่อขยายดูได้',
        },
      ],
    },
  ],
  outcome:
    'Built a recognizable collage style for Enter to Start’s social feed, making crypto, tech, and personal finance stories easier to spot and share.',
  outcomeTh:
    'สร้างเอกลักษณ์ภาพคอลลาจที่จำได้ทันทีให้กับสื่อโซเชียลของ Enter to Start ช่วยให้เรื่องคริปโต เทคโนโลยี และการเงินชวนคลิกและแชร์ง่ายขึ้น',
} satisfies CaseStudy;
