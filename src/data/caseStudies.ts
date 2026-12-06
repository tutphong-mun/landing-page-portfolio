// Editorial Full Case Study definitions for all 7 portfolio projects (Bilingual EN + TH body copy).
// Every project shares the same Worachet-inspired full-screen reader shell
// (256px sticky TOC sidebar, flush-top 486px full-width cover, 720px text column,
// 864px media breakout) while telling its own authentic visual and process story.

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
      kind: 'logo';
      logoFile: string;
      alt: string;
      bg: string;
    };

export type CaseBlock =
  | {
      kind: 'figure';
      image: string;
      alt: string;
      caption?: string;
      captionTh?: string;
      aspect?: string;
      transparent?: boolean;
    }
  | {
      kind: 'figure-stack';
      items: { image: string; alt: string }[];
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'grid';
      cols: 2 | 3;
      items: { image: string; alt: string; label?: string; href?: string; linkLabel?: string }[];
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
        views?: { label: string; image: string; alt: string }[];
        viewIndex?: number;
      }[];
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
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'palette';
      variant?: 'strip' | 'bencho' | 'cards';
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
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'standup-mockups';
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'book-mockups';
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'personality-cast';
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'book-identity';
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'turntable-360';
      baseDir: string;
      frameCount: number;
      label: string;
      fps?: number;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'video';
      name: string;
      label: string;
      poster?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'model';
      name: string;
      label: string;
      poster?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'map';
      name: string;
      label: string;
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
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'poster-deck';
      items: { image: string; alt: string; label?: string }[];
      initialIndex?: number;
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
  blocks: CaseBlock[];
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
  challengeHeading?: string;
  challengeTocLabel?: string;
  challenge: {
    paragraphs: string[];
    paragraphsTh: string[];
    callouts: { title: string; titleTh: string; body: string; bodyTh: string }[];
  };
  sections: CaseSection[];
  outcome: string;
  outcomeTh: string;
}

const articleVisualCategories = [
  { id: 'crypto', label: 'Crypto & Web3', labelTh: 'คริปโต & Web3' },
  { id: 'tech', label: 'Tech & AI', labelTh: 'เทคโนโลยี & AI' },
  { id: 'finance', label: 'Finance & Money', labelTh: 'การเงิน & ลงทุน' },
  { id: 'culture', label: 'Culture & Psychology', labelTh: 'วัฒนธรรม & จิตวิทยา' },
];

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

export const caseStudies: Record<string, CaseStudy> = {
  k2o: {
    slug: 'k2o',
    sidebarName: 'K2O Festival',
    subtitle:
      'An underwater neon campaign identity for K2O Songkran Music Festival under S2O Festival—spanning key visuals, artist posters, BTS Plan B OOH motion, wearable merch, 3D logo craft, and an interactive festival map.',
    subtitleTh:
      'แคมเปญภาพลักษณ์เทศกาลดนตรี K2O Songkran ภายใต้เครือ S2O Festival ที่ผสานโลกนีออนใต้น้ำ ตั้งแต่ Key Visual โปสเตอร์ศิลปิน จอ Plan B BTS สินค้าที่ระลึก โลโก้ 3D จนถึงแผนที่เทศกาลแบบ Interactive',
    meta: [
      { label: 'Category', value: 'Festival & Campaign Identity' },
      { label: 'Scope', value: 'Key Visual, OOH, Merch & Map' },
      { label: 'Year', value: '2026' },
    ],
    cover: {
      kind: 'photo',
      image: '01-k2o-bg-wide',
      alt: 'K2O Songkran Music Festival wide underwater neon glass emblem over Bangkok skyline',
      bg: '#051026',
      position: 'center center',
    },
    overviewParagraphs: [],
    overviewParagraphsTh: [],
    challengeHeading: 'Concept',
    challengeTocLabel: 'Concept',
    challenge: {
      paragraphs: [
        'Music festivals demand an identity system elastic enough to hold completely different artists, ultra-wide transit screens, physical apparel, and dense venue wayfinding without losing recognition in a crowd.',
        'The visual concept balances dramatic underwater neon mood with instant legibility—whether someone glances up at a moving BTS Asok LED wall for three seconds or navigates S2O Land in the middle of a water fight.',
      ],
      paragraphsTh: [
        'งานเทศกาลดนตรีต้องใช้ระบบอัตลักษณ์ที่ยืดหยุ่นพอจะรองรับศิลปินหลากหลายสไตล์ จอภาพขนาดกว้างพิเศษบนสถานีรถไฟฟ้า สินค้าที่ระลึก ไปจนถึงแผนที่นำทางในพื้นที่จริงโดยไม่สูญเสียเอกลักษณ์',
        'แนวคิดหลักคือการผสานบรรยากาศนีออนใต้น้ำที่ลุ่มลึกเข้ากับการอ่านที่คมชัดในเสี้ยววินาที ไม่ว่าผู้ชมจะมองเห็นป้าย BTS แค่ 3 วินาที หรือกำลังหาเวทีท่ามกลางสายน้ำใน S2O Land',
      ],
      callouts: [],
    },
    sections: [
      {
        id: 'identity',
        tocLabel: 'Identity & lineup',
        heading: 'Visual identity & artist posters',
        paragraphs: [
          'The key visual submerges a glowing red glass K2O emblem above a Bangkok skyline beneath rippling water caustics. From that anchor piece, the system scales across six headliner posters—adapting lighting tint and framing to each act while preserving consistent grid rhythm and festival branding.',
        ],
        paragraphsTh: [
          'Key Visual หลักวางสัญลักษณ์แก้ว K2O สีแดงเรืองแสงลอยอยู่เหนือเส้นขอบฟ้ากรุงเทพฯ ใต้ผืนน้ำที่มีคลื่นแสงหักเห ก่อนขยายโครงสร้างนี้ไปยังโปสเตอร์ศิลปินทั้ง 6 วง โดยปรับโทนแสงให้เข้ากับคาแรคเตอร์ศิลปินแต่ยังคงจังหวะกริดเดียวกันทั้งหมด',
        ],
        blocks: [
          {
            kind: 'grid',
            cols: 3,
            items: [
              { image: '01-k2o-kv', alt: 'K2O Songkran Music Festival main underwater key visual', label: 'Key Visual' },
              { image: '01-k2o-logo', alt: 'K2O monochrome primary emblem mark', label: 'Primary Mark' },
              { image: '01-k2o-logo-water', alt: 'K2O red neon glass emblem submerged underwater', label: 'Neon Glass Render' },
            ],
            fit: 'contain',
            caption: 'Main key visual paired with the flat vector mark and refractive underwater glass treatment.',
            captionTh: 'Key Visual หลักคู่กับโลโก้ Flat Vector และเวอร์ชันเรนเดอร์แก้วนีนอนใต้น้ำ',
          },
          {
            kind: 'palette',
            caption: 'Six-color underwater festival system anchored by Neon Red and Deep Atlantic Blue.',
            captionTh: 'ระบบ 6 สีประจำแคมเปญที่จับคู่ Neon Red กับ Deep Atlantic Blue',
          },
          {
            kind: 'poster-deck',
            initialIndex: 2,
            items: [
              { image: '01-k2o-poster-riize', alt: 'K2O artist poster for RIIZE', label: 'RIIZE' },
              { image: '01-k2o-poster-kissoflife', alt: 'K2O artist poster for KISS OF LIFE', label: 'KISS OF LIFE' },
              { image: '01-k2o-poster-fiftyfifty', alt: 'K2O artist poster for FIFTY FIFTY', label: 'FIFTY FIFTY' },
              { image: '01-k2o-poster-lngshot', alt: 'K2O artist poster for LNGSHOT', label: 'LNGSHOT' },
              { image: '01-k2o-poster-daou', alt: 'K2O artist poster for DAOU with special guest Offroad', label: 'DAOU ft. Offroad' },
              { image: '01-k2o-poster-bus', alt: 'K2O artist poster for BUS', label: 'BUS' },
            ],
            caption: 'Artist announcement poster series — click any side card, drag, or use arrows to browse.',
            captionTh: 'เซ็ตโปสเตอร์เปิดตัวศิลปิน 6 วง — คลิกการ์ดด้านข้าง ลาก หรือกดลูกศรเพื่อเลื่อนดูทีละศิลปิน',
          },
        ],
      },
      {
        id: 'ooh-motion',
        tocLabel: 'Plan B OOH motion',
        heading: 'Plan B digital OOH takeover',
        paragraphs: [
          'For Bangkok transit screens across BTS Asok, the static campaign was choreographed into a synchronized panoramic motion loop—sweeping across five connected panels to showcase the glowing K2O mark, artist spotlights, festival dates, and scannable ticket QR calls to action.',
        ],
        paragraphsTh: [
          'สำหรับสื่อจอบนสถานี BTS อโศก งานภาพนิ่งถูกออกแบบจังหวะการเคลื่อนไหวใหม่ให้วิ่งต่อเนื่องข้าม 5 หน้าจอแบบพาโนรามา โชว์โลโก้ K2O สปอตไลต์ศิลปิน วันจัดงาน และ QR Code จองบัตรในลูปเดียว',
        ],
        blocks: [
          {
            kind: 'video',
            name: '01-k2o-planb',
            label: 'K2O Songkran Music Festival — Plan B OOH Screen Animation',
            poster: '01-k2o-planb-poster',
            caption: 'Multi-screen Plan B Media transit animation engineered for rapid commuter legibility.',
            captionTh: 'แอนิเมชันจอ Plan B Media ที่ออกแบบให้ผู้โดยสารมองเห็นข้อมูลสำคัญได้ทันทีระหว่างเดินผ่าน',
          },
        ],
      },
      {
        id: 'merch-3d',
        tocLabel: 'Merch & 3D logo',
        heading: 'Merchandise & interactive 3D emblem',
        paragraphs: [
          'Off the screen, the identity translated into a wearable K2O + S2O capsule—including oversized festival tees ("Water!", tie-dye "Wet Me!", and "Free Water" editions) alongside color-coded woven wristbands for Artist, Owner’s Box, Sponsor, Vendor, Influencer, and Re-entry tiers.',
          'The hero K2O logo was also modeled and shaded in Blender as refractive red neon glass, exported here as an interactive real-time WebGL viewer with procedural water reflection.',
        ],
        paragraphsTh: [
          'นอกจอ อัตลักษณ์ของงานยังถูกพัฒนาต่อเป็นคอลเลกชัน Merchandise ทั้งเสื้อยืดเทศกาล ("Water!", มัดย้อม "Wet Me!", และ "Free Water") รวมถึงสายรัดข้อมือผ้าแยกสีตามสิทธิ์สำหรับ Artist, Owner’s Box, Sponsor, Vendor, Influencer และ Re-entry',
          'ส่วนโลโก้ K2O ถูกปั้นและจัดแสงใน Blender ให้เป็นหลอดแก้วนีนอนโปร่งแสง แล้วนำมาแสดงผลเป็นโมเดล 3D WebGL บนหน้าเว็บให้หมุนดูได้แบบเรียลไทม์พร้อมเงาสะท้อนผิวน้ำ',
        ],
        blocks: [
          {
            kind: 'k2o-merch-bento',
            variant: 'b',
            items: [
              {
                image: '01-k2o-merch-tee',
                alt: 'Light blue K2O festival T-shirt front and back lineup',
                label: 'K2O Lineup Tee',
                viewIndex: 0,
                views: [
                  { label: 'Mockup', image: '01-k2o-merch-tee', alt: 'Light blue K2O festival T-shirt front and back lineup' },
                  { label: 'Front Artwork', image: '01-k2o-art-k2o-front', alt: 'K2O T-shirt front graphic — "Body Needs Water!" lettering' },
                  { label: 'Back Lineup', image: '01-k2o-art-k2o-back', alt: 'K2O T-shirt back graphic — Angel wings & 2026 artist lineup' },
                ],
              },
              {
                image: '01-k2o-merch-tiedye',
                alt: 'Tie-dye S2O Wet Me T-shirt',
                label: 'S2O Tie-Dye Tee',
                viewIndex: 0,
                views: [
                  { label: 'Mockup', image: '01-k2o-merch-tiedye', alt: 'Tie-dye S2O Wet Me T-shirt' },
                  { label: 'Screen Print', image: '01-k2o-art-tiedye-screen', alt: 'S2O Tie-Dye screen print lettering — "WET ME! The World’s Wettest Party"' },
                  { label: 'Tie-Dye Pattern', image: '01-k2o-art-tiedye-pattern', alt: 'Custom blue and yellow spiral tie-dye fabric pattern' },
                ],
              },
              {
                image: '01-k2o-merch-black',
                alt: 'Black S2O Free Water T-shirts front and back',
                label: 'Free Water Tee',
                viewIndex: 0,
                views: [
                  { label: 'Mockup', image: '01-k2o-merch-black', alt: 'Black S2O Free Water T-shirts front and back' },
                  { label: 'Front Artwork', image: '01-k2o-art-s2o-front', alt: 'S2O Free Water T-shirt front sci-fi collage artwork' },
                  { label: 'Back Lineup', image: '01-k2o-art-s2o-back', alt: 'S2O 2026 3-day full lineup back print' },
                ],
              },
              { image: '01-k2o-merch-wristband', alt: 'K2O and Artist woven fabric festival wristbands', label: 'Fabric Wristbands' },
              { image: '01-k2o-merch-wristbands', alt: 'Color-coded paper wristbands for Owner Box, Artist, Sponsor, Vendor, Re-entry, and Influencer', label: 'Paper Wristband Tiers' },
            ],
            caption: 'Wearable K2O & S2O festival capsule — click any shirt to switch between Mockup, Front, and Back print artwork.',
            captionTh: 'คอลเลกชัน Merchandise สำหรับงาน K2O และ S2O — คลิกที่เสื้อแต่ละตัวเพื่อสลับดู Mockup และลายสกรีนหน้า–หลังได้ทันที',
          },
          {
            kind: 'k2o-merch-prints',
            items: [
              {
                image: '01-k2o-art-k2o-front',
                alt: 'K2O T-shirt front graphic — "Body Needs Water!" lettering',
                label: 'K2O Tee · Front',
                bg: '#b3e2f4',
                viewIndex: 1,
                views: [
                  { label: 'Mockup', image: '01-k2o-merch-tee', alt: 'Light blue K2O festival T-shirt front and back lineup' },
                  { label: 'Front Artwork', image: '01-k2o-art-k2o-front', alt: 'K2O T-shirt front graphic — "Body Needs Water!" lettering' },
                  { label: 'Back Lineup', image: '01-k2o-art-k2o-back', alt: 'K2O T-shirt back graphic — Angel wings & 2026 artist lineup' },
                ],
              },
              {
                image: '01-k2o-art-k2o-back',
                alt: 'K2O T-shirt back graphic — Angel wings & 2026 artist lineup',
                label: 'K2O Tee · Back Lineup',
                bg: '#b3e2f4',
                viewIndex: 2,
                views: [
                  { label: 'Mockup', image: '01-k2o-merch-tee', alt: 'Light blue K2O festival T-shirt front and back lineup' },
                  { label: 'Front Artwork', image: '01-k2o-art-k2o-front', alt: 'K2O T-shirt front graphic — "Body Needs Water!" lettering' },
                  { label: 'Back Lineup', image: '01-k2o-art-k2o-back', alt: 'K2O T-shirt back graphic — Angel wings & 2026 artist lineup' },
                ],
              },
              {
                image: '01-k2o-art-tiedye-screen',
                alt: 'S2O Tie-Dye screen print lettering — "WET ME! The World’s Wettest Party"',
                label: 'S2O Tie-Dye · Screen',
                bg: '#f7f7f5',
                viewIndex: 1,
                views: [
                  { label: 'Mockup', image: '01-k2o-merch-tiedye', alt: 'Tie-dye S2O Wet Me T-shirt' },
                  { label: 'Screen Print', image: '01-k2o-art-tiedye-screen', alt: 'S2O Tie-Dye screen print lettering — "WET ME! The World’s Wettest Party"' },
                  { label: 'Tie-Dye Pattern', image: '01-k2o-art-tiedye-pattern', alt: 'Custom blue and yellow spiral tie-dye fabric pattern' },
                ],
              },
              {
                image: '01-k2o-art-s2o-front',
                alt: 'S2O Free Water T-shirt front sci-fi collage artwork',
                label: 'S2O Free Water · Front',
                bg: '#000000',
                viewIndex: 1,
                views: [
                  { label: 'Mockup', image: '01-k2o-merch-black', alt: 'Black S2O Free Water T-shirts front and back' },
                  { label: 'Front Artwork', image: '01-k2o-art-s2o-front', alt: 'S2O Free Water T-shirt front sci-fi collage artwork' },
                  { label: 'Back Lineup', image: '01-k2o-art-s2o-back', alt: 'S2O 2026 3-day full lineup back print' },
                ],
              },
              {
                image: '01-k2o-art-s2o-back',
                alt: 'S2O 2026 3-day full lineup back print',
                label: 'S2O Free Water · Back Lineup',
                bg: '#000000',
                viewIndex: 2,
                views: [
                  { label: 'Mockup', image: '01-k2o-merch-black', alt: 'Black S2O Free Water T-shirts front and back' },
                  { label: 'Front Artwork', image: '01-k2o-art-s2o-front', alt: 'S2O Free Water T-shirt front sci-fi collage artwork' },
                  { label: 'Back Lineup', image: '01-k2o-art-s2o-back', alt: 'S2O 2026 3-day full lineup back print' },
                ],
              },
              {
                image: '01-k2o-art-tiedye-pattern',
                alt: 'Custom blue and yellow spiral tie-dye fabric pattern',
                label: 'S2O Tie-Dye · Pattern',
                fit: 'cover',
                viewIndex: 2,
                views: [
                  { label: 'Mockup', image: '01-k2o-merch-tiedye', alt: 'Tie-dye S2O Wet Me T-shirt' },
                  { label: 'Screen Print', image: '01-k2o-art-tiedye-screen', alt: 'S2O Tie-Dye screen print lettering — "WET ME! The World’s Wettest Party"' },
                  { label: 'Tie-Dye Pattern', image: '01-k2o-art-tiedye-pattern', alt: 'Custom blue and yellow spiral tie-dye fabric pattern' },
                ],
              },
            ],
            caption: 'Separated print artwork — custom lettering, sci-fi collage, lineup typography, and tie-dye fabric pattern.',
            captionTh: 'ลายสกรีนแยกชิ้น — งาน Lettering, คอลลาจ Sci-Fi, จัดวางรายชื่อศิลปิน และลายผ้ามัดย้อม',
          },
          {
            kind: 'turntable-360',
            baseDir: 'media/k2o-turntable',
            frameCount: 120,
            fps: 24,
            label: 'K2O 3D neon glass logo interactive 360-degree turntable',
            caption: '360° Blender turntable — drag left or right to rotate smoothly across 120 seamless frames.',
            captionTh: 'โมเดลโลโก้ 3D จาก Blender — ลากซ้ายหรือขวาเพื่อหมุนดูรอบทิศ 360° แบบไร้รอยต่อ',
          },
        ],
      },
      {
        id: 'festival-map',
        tocLabel: 'Festival map',
        heading: 'Interactive layered festival map',
        paragraphs: [
          'To help thousands of festivalgoers navigate S2O Land intuitively, I illustrated an isometric venue map organizing the Main Stage, Wet Zone, Speed Stage, Food Zone, entrances, medical stations, and emergency exits into distinct visual layers.',
          'Use the layer slider below to inspect the Illustrator build order step by step, or hover any legend category to spotlight matching pins across the grounds.',
        ],
        paragraphsTh: [
          'เพื่อให้ผู้ร่วมงานนับหมื่นคนเดินเที่ยวใน S2O Land ได้ง่ายที่สุด จึงวาดแผนที่แบบ Isometric แยกโครงสร้างแต่ละส่วนเป็นเลเยอร์ชัดเจน ทั้ง Main Stage, Wet Zone, Speed Stage, Food Zone จุดเข้างาน ปฐมพยาบาล และทางออกฉุกเฉิน',
          'ลองเลื่อนแถบ Layer ด้านล่างเพื่อดูลำดับการวาดจากไฟล์ Illustrator ทีละชั้น หรือชี้ที่หมวดหมู่ทางขวาเพื่อไฮไลต์ตำแหน่งจุดสำคัญบนแผนที่ได้ทันที',
        ],
        blocks: [
          {
            kind: 'map',
            name: '01-k2o-map',
            label: 'K2O interactive festival map: stages, wet zone, entrances, food zone, and facilities',
            caption: 'Interactive layered map built directly from production Illustrator artwork.',
            captionTh: 'แผนที่ Interactive แยกเลเยอร์ที่ดึงมาจากไฟล์ Production Illustrator จริง',
          },
        ],
      },
    ],
    outcome:
      'Delivered a complete, production-ready festival visual system spanning key artwork, six artist posters, panoramic BTS OOH motion, wearable merch and tiered wristbands, an interactive 3D emblem, and a full isometric venue map.',
    outcomeTh:
      'ส่งมอบระบบภาพลักษณ์เทศกาลครบวงจรพร้อมใช้งานจริง ตั้งแต่ Key Visual โปสเตอร์ศิลปิน 6 วง สื่อเคลื่อนไหว BTS OOH ชุดเสื้อผ้าและสายรัดข้อมือ โมเดลโลโก้ 3D จนถึงแผนที่ Isometric ภายในงาน',
  },

  'startup-standup': {
    slug: 'startup-standup',
    sidebarName: 'Startup Standup',
    subtitle:
      '“Startup Standup Comedy” invites investors and founders to share real stories through stand-up comedy—turning serious investment talk into something fun and approachable. I led the visual direction and main Key Visual before extending it across posters, banners, venue standees, and motion graphics so every touchpoint speaks with the same playful energy.',
    subtitleTh:
      '“Startup Standup Comedy” คืองานอีเวนต์ที่ชวนนักลงทุนและคนทำธุรกิจมาเล่าประสบการณ์ตรงในรูปแบบสแตนด์อัปคอเมดี้ เพื่อเปลี่ยนเรื่องการลงทุนที่ดูจริงจังให้สนุกและเข้าถึงได้ง่ายขึ้น ผมรับผิดชอบการวางทิศทางภาพและออกแบบ Key Visual หลักของงาน ก่อนต่อยอดสู่ระบบสื่อประชาสัมพันธ์ครบชุด ทั้งโปสเตอร์ แบนเนอร์ สแตนดี้หน้างาน และโมชั่นกราฟิก เพื่อให้ทุกจุดสัมผัสสื่อสารคาแรกเตอร์ความขี้เล่นและพลังของงานไปในทิศทางเดียวกัน',
    meta: [
      { label: 'Category', value: 'Event Branding' },
      { label: 'Scope', value: 'Key Visual · Logo · OOH · Motion' },
      { label: 'Year', value: '2023' },
    ],
    cover: {
      kind: 'photo',
      image: '02-standup-banner-wide',
      alt: 'Startup Standup Comedy wide key visual banner with comedian holding microphone and bold stacked wordmark',
      bg: '#003C58',
      position: 'center 25%',
    },
    overviewParagraphs: [],
    overviewParagraphsTh: [],
    challengeHeading: 'Concept',
    challengeTocLabel: 'Concept',
    challenge: {
      paragraphs: [
        'Business and investment events usually default to sterile navy grids and stock photography, while comedy flyers often become chaotic and hard to read. The challenge was inventing a typographic voice that immediately signaled both startup ambition and stand-up comedy energy.',
      ],
      paragraphsTh: [
        'งานสัมมนาธุรกิจและการลงทุนส่วนใหญ่มักติดภาพจำกริดสีน้ำเงินเรียบนิ่งและภาพสต็อก ในขณะที่โปสเตอร์สายตลกมักรกตาและอ่านยาก ความท้าทายจึงอยู่ที่การสร้างน้ำเสียงของตัวอักษรที่สื่อสารทั้งความทะเยอทะยานแบบสตาร์ทอัพและพลังของเดี่ยวไมโครโฟนได้ในพริบตา',
      ],
      callouts: [],
    },
    sections: [
      {
        id: 'main-poster',
        tocLabel: 'Main poster',
        heading: 'Main poster',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'figure',
            image: '02-standup-kv',
            alt: 'Startup Standup Comedy main key visual poster featuring comedian with microphone',
          },
          {
            kind: 'poster-deck',
            initialIndex: 1,
            items: [
              { image: '02-standup-speaker-1', alt: "Startup Standup Comedy speaker poster 1: P'Chit (Chitbeer)", label: "01 · พี่ชิต Chitbeer" },
              { image: '02-standup-speaker-2', alt: 'Startup Standup Comedy speaker poster 2: Apiwat Wangmeechai', label: '02 · อภิวัฒน์ หวังมีชัย' },
              { image: '02-standup-speaker-3', alt: 'Startup Standup Comedy speaker poster 3: Premwich Seechartwong', label: '03 · เปรมวิชช์ สีห์ชาติวง' },
              { image: '02-standup-speaker-4', alt: 'Startup Standup Comedy speaker poster 4: Khun Nat', label: '04 · คุณแนท' },
              { image: '02-standup-speaker-5', alt: 'Startup Standup Comedy speaker poster 5: Khun Ko', label: '05 · คุณโก' },
            ],
            caption: 'Speaker announcement poster series (1–5) — click any side card, drag, or use arrows to browse.',
            captionTh: 'เซ็ตโปสเตอร์เปิดตัววิทยากรทั้ง 5 ท่าน — คลิกการ์ดด้านข้าง ลาก หรือกดลูกศรเพื่อเลื่อนดูทีละคน',
          },
        ],
      },
      {
        id: 'identity',
        tocLabel: 'Logo & color',
        heading: 'Logo & color system',
        paragraphs: [
          'At the heart of the campaign sits a stacked wordmark where the shared "UP" links Startup and Standup in Vivid Yellow (#FCD700). Layered over Deep Ocean (#003C58) and Electric Cyan (#06C5F2), the palette delivers electric stage energy.',
        ],
        paragraphsTh: [
          'หัวใจของแคมเปญคือ Wordmark แบบซ้อนสองบรรทัดที่เชื่อมคำว่า Startup และ Standup เข้าด้วยกันด้วยตัว "UP" สีเหลือง Vivid Yellow (#FCD700) ตัดบนพื้น Deep Ocean (#003C58) และ Electric Cyan (#06C5F2) เพื่อถ่ายทอดพลังความสนุกบนเวทีอย่างเต็มที่',
        ],
        blocks: [
          {
            kind: 'logo-showcase',
            leftSvg: 'media/02-standup-logo-grid.svg',
            leftAlt: 'Startup Standup Comedy wordmark construction grid',
            rightSvg: 'media/02-standup-logo-main.svg',
            rightAlt: 'Startup Standup Comedy full-color stacked wordmark',
            bg: '#272727',
          },
          {
            kind: 'palette',
            variant: 'cards',
          },
        ],
      },
      {
        id: 'mockup',
        tocLabel: 'Mockups',
        heading: 'Mockups',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'standup-mockups',
          },
        ],
      },
      {
        id: 'motion',
        tocLabel: 'Stage intro motion',
        heading: 'Event intro motion graphic',
        paragraphs: [
          'To open the show on stage and promote ticket drops on social feeds, the static typography and brand icons were animated in After Effects into a punchy 5-second bumper—timed to hit with rhythmic kinetic pops before the first speaker walks out.',
        ],
        paragraphsTh: [
          'เพื่อใช้เปิดตัวบนเวทีและโปรโมตรอบขายบัตรบนโซเชียลมีเดีย ชุดตัวอักษรและไอคอนทั้งหมดถูกนำไปทำแอนิเมชันใน After Effects เป็น Intro ความยาว 5 วินาที จังหวะกระชับพร้อมเข้าโชว์',
        ],
        blocks: [
          {
            kind: 'video',
            name: '02-standup-motion',
            label: 'Startup Standup Comedy 5-second intro motion graphic',
            poster: '02-standup-motion-poster',
            caption: '1280×720 looping stage & social intro animation built in After Effects.',
            captionTh: 'แอนิเมชันเปิดเวทีและสื่อโซเชียลขนาด 1280×720 จาก After Effects',
          },
        ],
      },
    ],
    outcome:
      'Delivered a cohesive, high-energy event brand spanning logo guidelines, key visual, billboard and venue roll-ups, speaker poster series, and stage intro motion—giving Enter to Start a distinctive non-corporate event identity.',
    outcomeTh:
      'ส่งมอบแบรนด์อีเวนต์ที่สนุกและแตกต่างจากงานธุรกิจทั่วไปอย่างชัดเจน ครอบคลุมตั้งแต่ Logo Guideline, Key Visual, บิลบอร์ด, Roll-Up, โปสเตอร์วิทยากร จนถึงวิดีโอ Intro บนเวที',
  },

  'thumbnails-posters': {
    slug: 'thumbnails-posters',
    sidebarName: 'Thumbnails & Posters',
    galleryOnly: true,
    subtitle:
      'Key artwork and YouTube thumbnails crafted with MollageBKK for Netflix Thailand series, films, and variety shows—combining expressive characters, mood, and layered composition to tell the story in a split second.',
    subtitleTh:
      'งานออกแบบ Artwork และ Thumbnail ร่วมกับทีม MollageBKK เพื่อโปรโมตคอนเทนต์ซีรีส์ ภาพยนตร์ และวาไรตี้ของ Netflix Thailand ดึงคาแรคเตอร์ อารมณ์ของเรื่อง และจังหวะการจัดวางหน้า-หลัง (Composition) มาประกอบให้เล่าเรื่องจบในเสี้ยววินาทีและชวนกดดูทันที',
    meta: [
      { label: 'Category', value: 'Entertainment & Key Art' },
      { label: 'Scope', value: '16:9 Thumbnails & 9:16 Posters' },
      { label: 'Year', value: '2025' },
    ],
    cover: {
      kind: 'framed',
      image: '03-thumbs-netflix-snow',
      alt: 'Netflix Thailand snow challenge Sapporo trip YouTube thumbnail',
      bg: 'radial-gradient(circle at 50% 35%, #2b1316 0%, #141312 76%)',
      maxWidth: 820,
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
        id: 'posters',
        tocLabel: 'Vertical posters',
        heading: 'Vertical key posters (9:16)',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'grid',
            cols: 3,
            items: [
              {
                image: '03-thumbs-poster-ice',
                alt: 'Thai word-game vertical poster with cast among ice cubes',
                label: 'Ice Word-Game Poster',
                href: 'https://www.youtube.com/shorts/R1a_n8w-kwg',
              },
              { image: '03-thumbs-poster-jail', alt: 'Cast behind prison bars vertical variety show poster', label: '1-Minute Jargon Challenge' },
              { image: '03-thumbs-masterchef', alt: 'MasterChef The Professionals Thailand vertical key poster with four judges', label: 'MasterChef Thailand' },
            ],
            aspect: '9 / 16',
            caption: 'Vertical 1080×1920 entertainment posters combining custom compositing and stylized Thai typography.',
            captionTh: 'โปสเตอร์บันเทิงแนวตั้ง 1080×1920 ที่ผสานงาน Photo Compositing เข้ากับ Typography ภาษาไทย',
          },
        ],
      },
      {
        id: 'netflix',
        tocLabel: 'Netflix thumbnails',
        heading: 'Netflix Thailand YouTube thumbnails (16:9)',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'grid',
            cols: 2,
            items: [
              {
                image: '03-thumbs-netflix-snow',
                alt: 'Netflix Thailand snow challenge Sapporo trip thumbnail',
                label: 'Snow Challenge · Sapporo',
                href: 'https://www.youtube.com/watch?v=-HH1S5fmbXI',
              },
              {
                image: '03-thumbs-netflix-codex',
                alt: 'Netflix Thailand six technologies helpful or harmful thumbnail',
                label: 'Tech Codex Breakdown',
                href: 'https://www.youtube.com/watch?v=V5Y4_s2A0Ns',
              },
              {
                image: '03-thumbs-netflix-whats',
                alt: 'Netflix Thailand What is Sap episode 17 thumbnail',
                label: "What's ศัพท์ · Ep.17",
                href: 'https://www.youtube.com/watch?v=Q3PUuRong8o',
              },
              {
                image: '03-thumbs-netflix-playback',
                alt: 'Netflix Thailand Playback reaction show thumbnail',
                label: 'Netflix Playback',
                href: 'https://www.youtube.com/watch?v=LOmetwseSvE',
              },
              {
                image: '03-thumbs-netflix-backstage',
                alt: 'Netflix Thailand behind-the-scenes backstage thumbnail',
                label: 'Backstage Special',
                href: 'https://www.youtube.com/watch?v=S07p6_QTSAI',
              },
              {
                image: '03-thumbs-netflix-yaya',
                alt: 'Netflix Thailand Playback episode featuring Yaya',
                label: 'Playback ft. Yaya',
                href: 'https://www.youtube.com/watch?v=OuNQVCqNH3s',
              },
            ],
            aspect: '16 / 9',
            caption: 'Selected 1920×1080 Netflix Thailand thumbnails crafted in collaboration with MollageBKK.',
            captionTh: 'ตัวอย่างปกคลิป Netflix Thailand ความละเอียด 1920×1080 ที่ร่วมผลิตกับ MollageBKK',
          },
        ],
      },
      {
        id: 'highlight',
        tocLabel: 'Highlight thumbnails',
        heading: 'Highlight thumbnails — Dicut & Composition (16:9)',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'grid',
            cols: 3,
            items: [
              {
                image: '03-thumbs-hl-sakamoto-days',
                alt: 'Netflix Thailand Highlight thumbnail for Sakamoto Days with split composition',
                label: 'Highlight · Sakamoto Days',
                href: 'https://www.youtube.com/watch?v=3pwZ4LLcSWU',
              },
              {
                image: '03-thumbs-hl-404-run-run',
                alt: 'Netflix Thailand Highlight thumbnail for 404 Run Run with three-panel cast cutout',
                label: 'Highlight · 404 Run Run',
                href: 'https://www.youtube.com/watch?v=KBK9LoqHC5o',
              },
              {
                image: '03-thumbs-hl-adolescence',
                alt: 'Netflix Thailand Highlight thumbnail for Adolescence with foreground cutout and CCTV laptop',
                label: 'Highlight · Adolescence',
                href: 'https://www.youtube.com/watch?v=C9pPh8Ykxuc',
              },
              {
                image: '03-thumbs-hl-american-primeval',
                alt: 'Netflix Thailand Highlight thumbnail for American Primeval with dual-character cutout',
                label: 'Highlight · American Primeval',
                href: 'https://www.youtube.com/watch?v=Cq_PXhgD49c',
              },
              {
                image: '03-thumbs-hl-back-in-action',
                alt: 'Netflix Thailand Highlight thumbnail for Back in Action with actor cutouts and car composite',
                label: 'Highlight · Back in Action',
                href: 'https://www.youtube.com/watch?v=Cy5ZjSyiFzo',
              },
              {
                image: '03-thumbs-hl-black-sea',
                alt: 'Netflix Thailand Highlight thumbnail for Black Sea with diagonal split submarine composition',
                label: 'Highlight · Black Sea',
                href: 'https://www.youtube.com/watch?v=0PHc-yE1Ovc',
              },
              {
                image: '03-thumbs-hl-bogota',
                alt: 'Netflix Thailand Highlight thumbnail for Bogota with driver cutout and chase composite',
                label: 'Highlight · Bogotá: City of the Lost',
                href: 'https://www.youtube.com/watch?v=bZGNwMWpkZI',
              },
              {
                image: '03-thumbs-hl-melo-movie',
                alt: 'Netflix Thailand Highlight thumbnail for Melo Movie with foreground lead cutouts',
                label: 'Highlight · Melo Movie',
                href: 'https://youtu.be/IiLjnqH4AcA',
              },
              {
                image: '03-thumbs-hl-perfect-day',
                alt: 'Netflix Thailand Highlight thumbnail for Perfect Days with central character cutout',
                label: 'Highlight · Perfect Days',
                href: 'https://www.youtube.com/watch?v=Jtt-kMdVdzc',
              },
              {
                image: '03-thumbs-hl-witcher-siren',
                alt: 'Netflix Thailand Highlight thumbnail for The Witcher: Sirens of the Deep with split cutouts',
                label: 'Highlight · The Witcher: Sirens of the Deep',
                href: 'https://www.youtube.com/watch?v=m63cwYdo8tY',
              },
              { image: '03-thumbs-hl-slam-dunk', alt: 'Netflix Thailand Highlight thumbnail for The First Slam Dunk with layered court composition', label: 'Highlight · The First Slam Dunk' },
              {
                image: '03-thumbs-hl-castlevania',
                alt: 'Netflix Thailand Highlight thumbnail for Castlevania: Nocturne with three-panel cutouts',
                label: 'Highlight · Castlevania: Nocturne',
                href: 'https://www.youtube.com/watch?v=Co0rs99E00s',
              },
            ],
            aspect: '16 / 9',
            caption: 'Netflix Thailand Highlight 16:9 thumbnails showcasing character dicutting, split-frame staging, and focal composition.',
            captionTh: 'ตัวอย่างปก Highlight 16:9 ของ Netflix Thailand ที่เน้นการไดคัทตัวละคร การแบ่งเฟรม และการจัดวาง Composition',
          },
        ],
      },
    ],
    outcome:
      'Delivered a library of scroll-stopping 16:9 thumbnails and 9:16 key posters for MollageBKK and Netflix Thailand—combining rapid turnaround production with studio-grade compositing and Thai display typography.',
    outcomeTh:
      'ส่งมอบชุด Thumbnail 16:9 และโปสเตอร์แนวตั้ง 9:16 สำหรับ MollageBKK และ Netflix Thailand ที่รักษามาตรฐานงานตัดต่อระดับสตูดิโอควบคู่ความเร็วของการผลิตคอนเทนต์ออนไลน์',
  },

  'visual-content': {
    slug: 'visual-content',
    sidebarName: 'Article Visuals',
    galleryOnly: true,
    subtitle:
      'Article visuals for social media and web—blending real photography with playful collage graphics to turn rigid finance and crypto topics into approachable, scroll-stopping stories.',
    subtitleTh:
      'ภาพประกอบบทความการเงินและคริปโตสำหรับโซเชียลและเว็บไซต์ ใช้สไตล์ Collage ผสานภาพถ่ายจริงเข้ากับกราฟิก เพื่อให้สิ่งที่แตกต่างอยู่ร่วมกันอย่างลงตัว และเปลี่ยนเรื่องที่ดูแข็งให้สนุก น่าติดตามตั้งแต่แรกเห็น',
    meta: [
      { label: 'Category', value: 'Social Media Design' },
      { label: 'Scope', value: '19 Editorial Article Posters' },
      { label: 'Year', value: '2022–2024' },
    ],
    cover: {
      kind: 'trio',
      images: ['04-content-chatgpt', '04-content-buyback', '04-content-call-center'],
      alts: [
        'ChatGPT vs Google Translate editorial collage',
        'Crypto buyback and token burn flaming Bitcoin editorial',
        'Call-center scam psychology red hooded figure editorial',
      ],
      bg: 'radial-gradient(circle at 50% 35%, #2a241f 0%, #141312 75%)',
      aspect: '1 / 1',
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
            categories: articleVisualCategories,
            items: articleVisualBentoItems,
            caption: '19 square editorial article posters for Enter to Start — filter by topic or click any artwork to inspect full-resolution detail.',
            captionTh: 'ชุดโปสเตอร์บทความสี่เหลี่ยมจัตุรัส 19 ชิ้นสำหรับ Enter to Start — เลือกกรองตามหมวดหรือคลิกที่ภาพใดก็ได้เพื่อซูมดูรายละเอียดเต็มความละเอียด',
          },
        ],
      },
    ],
    outcome:
      'Built an unmistakable collage-driven visual identity for Enter to Start’s social publishing—making complex crypto, tech, and personal finance stories visually magnetic and easy to share.',
    outcomeTh:
      'สร้างเอกลักษณ์ภาพคอลลาจที่จดจำได้ทันทีให้กับสื่อโซเชียลของ Enter to Start ช่วยย่อยข่าวคริปโต เทคโนโลยี และการเงินส่วนบุคคลให้ชวนคลิกและชวนแชร์มากยิ่งขึ้น',
  },

  infographic: {
    slug: 'infographic',
    sidebarName: 'Infographic',
    galleryOnly: true,
    subtitle:
      'An editorial infographic collection designed to make finance, investing, and crypto approachable—distilling technical jargon, numbers, and complex mechanics into friendly, readable visual guides even for complete beginners.',
    subtitleTh:
      'คอลเลกชันงานอินโฟกราฟิกที่ตั้งใจออกแบบเพื่อให้ความรู้และเล่าเรื่องการเงิน การลงทุน และคริปโตอย่างเข้าใจง่าย ผ่านการย่อยศัพท์เทคนิค ตัวเลข และกลไกที่ซับซ้อน ให้กลายเป็นงานภาพที่เป็นมิตร ชวนอ่าน และเข้าถึงได้แม้สำหรับมือใหม่',
    meta: [
      { label: 'Category', value: 'Information Design' },
      { label: 'Scope', value: '8 Editorial Infographics (4:5)' },
      { label: 'Year', value: '2022–2024' },
    ],
    cover: {
      kind: 'trio',
      images: ['05-info-ev-sales', '05-info-bitcoin-timeline', '05-info-ethereum'],
      alts: [
        'Thailand EV prices and sales comparison infographic',
        'Bitcoin price timeline 2020 to 2023 infographic',
        'Five stages of the Ethereum roadmap infographic',
      ],
      bg: 'radial-gradient(circle at 50% 35%, #182a2e 0%, #111314 76%)',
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
            caption: 'High-resolution 4:5 editorial infographics — click any card to inspect full-resolution detail.',
            captionTh: 'ชุด Infographic ความละเอียดสูง 4:5 — คลิกที่ภาพใดก็ได้เพื่อขยายอ่านเต็มขนาด',
          },
        ],
      },
    ],
    outcome:
      'Delivered eight illustrated 4:5 infographics combining clean information architecture, custom vector iconography, and cohesive typographic hierarchy—turning complex research into bookmarkable social content.',
    outcomeTh:
      'ส่งมอบ Infographic ครบทั้ง 8 ชิ้นที่ผสมผสานสถาปัตยกรรมข้อมูล ภาพประกอบเวกเตอร์ และการจัดลำดับตัวอักษรอย่างลงตัว เปลี่ยนบทวิเคราะห์ซับซ้อนให้กลายเป็นคอนเทนต์ที่คนนิยมกดบันทึกเก็บไว้',
  },

  '16-personalities': {
    slug: '16-personalities',
    sidebarName: '16 Personalities',
    subtitle:
      'A 60-page illustrated book reimagining all 16 MBTI personality types in an original drawing style—paired with AR so the printed pages come alive.',
    subtitleTh:
      'โปรเจกต์ออกแบบหนังสือภาพประกอบ 60 หน้า ที่นำบุคลิกภาพ MBTI ทั้ง 16 แบบมาถ่ายทอดใหม่ในสไตล์การวาดของตัวเอง ผสานเทคโนโลยี AR ให้หน้าหนังสือโต้ตอบได้จริง',
    meta: [
      { label: 'Category', value: 'Editorial Book & AR' },
      { label: 'Scope', value: 'Book, AR Characters & 16 Spreads' },
      { label: 'Year', value: '2022' },
    ],
    cover: {
      kind: 'framed',
      image: '06-16p-all-spreads',
      alt: 'All sixteen 16 Personalities illustrated book spreads grouped into four color families',
      bg: '#181715',
      maxWidth: 960,
    },
    overviewParagraphs: [],
    overviewParagraphsTh: [],
    challengeHeading: 'Concept',
    challengeTocLabel: 'Concept',
    challenge: {
      paragraphs: [
        'Psychology frameworks often feel dense and academic, so each personality is reimagined through approachable, eye-catching illustrations united by a four-family color system across all 60 pages—and paired with AR (Augmented Reality) so scanning the book with a smartphone brings characters and elements to life in an interactive reading experience.',
      ],
      paragraphsTh: [
        'ทฤษฎีจิตวิทยามักดูเป็นวิชาการและเข้าถึงยาก จึงตั้งใจถ่ายทอดแต่ละบุคลิกภาพผ่านภาพประกอบที่เข้าใจง่าย ดึงดูดสายตา และเป็นมิตรต่อผู้อ่าน พร้อมเชื่อมโยงด้วยระบบ 4 กลุ่มสีตลอดทั้งเล่ม และผสานเทคโนโลยี AR (Augmented Reality) เมื่อใช้สมาร์ตโฟนสแกนบนหน้าหนังสือ ตัวละครและองค์ประกอบต่าง ๆ จะเคลื่อนไหวได้จริง ทำให้การอ่านเป็นประสบการณ์แบบ Interactive ที่มีชีวิตชีวามากขึ้น',
      ],
      callouts: [],
    },
    sections: [
      {
        id: 'identity',
        tocLabel: 'Identity & system',
        heading: 'Logo, typography & color system',
        paragraphs: [
          'The book logotype builds “16 PERSONALITIES” from rounded geometric capsules textured with soft stipple grain and layered in all four group colors. For body and headings, I paired it with Mitr—a Thai word meaning “friend”—whose friendly, rounded terminals stay clean and legible for young readers.',
        ],
        paragraphsTh: [
          'โลโก้ปก “16 PERSONALITIES” ออกแบบจากรูปทรงเรขาคณิตโค้งมนผสานเท็กซ์เจอร์เกรนและ 4 สีหลักเพื่อสื่อถึงความหลากหลายของบุคลิกภาพ จับคู่กับฟอนต์ Mitr (มิตร) ที่มีความโค้งมน แปลกใหม่ เป็นมิตร และอ่านสบายตาสำหรับกลุ่มผู้อ่านวัยเรียน',
        ],
        blocks: [
          {
            kind: 'book-identity',
            caption: 'Rounded geometric book logotype paired with the Mitr Thai–Latin typeface.',
            captionTh: 'โลโก้หน้าปกทรงเรขาคณิตโค้งมนคู่กับฟอนต์ Mitr ที่ออกแบบให้เป็นมิตรและอ่านง่าย',
          },
          {
            kind: 'palette',
            variant: 'cards',
            caption: 'Four signature MBTI group colors (calibrated for print CMYK) guiding chapter tabs, character accents, and spread lighting.',
            captionTh: 'ชุด 4 สีประจำกลุ่ม MBTI ที่ใช้คุมทั้งแท็บคั่นบท เสื้อผ้าตัวละคร และโทนแสงในแต่ละหน้าคู่',
          },
        ],
      },
      {
        id: 'character-design',
        tocLabel: 'Character design',
        heading: 'Character design — 16 animated MBTI cast',
        paragraphs: [
          'Created for both the printed spreads and the book’s Augmented Reality (AR) companion, all 16 characters share one geometric proportion grid—so silhouettes, props, and looping micro-motions tell each archetype’s story instantly. Filter by group or click any character to explore their MBTI profile and design notes.',
        ],
        paragraphsTh: [
          'ออกแบบขึ้นสำหรับทั้งหน้าคู่ในหนังสือและสื่อ Augmented Reality (AR) โดยทั้ง 16 ตัวละครใช้โครงสร้างสัดส่วนเรขาคณิตชุดเดียวกัน ให้พร็อพ ท่าทาง และแอนิเมชันลูปเล่าตัวตนของแต่ละไทป์ได้ทันที ลองกดกรองตามกลุ่มสี หรือคลิกที่ตัวละครเพื่อดูรายละเอียด MBTI และแนวคิดการออกแบบ',
        ],
        blocks: [
          {
            kind: 'personality-cast',
            caption: 'Click any animated character card to view full MBTI traits, suggested careers, and character design notes (use ← / → or Esc).',
            captionTh: 'คลิกที่การ์ดตัวละครเพื่อดูรายละเอียด MBTI จุดเด่น สายอาชีพที่เหมาะ และแนวคิดการออกแบบ (กด ← / → หรือ Esc ได้)',
          },
        ],
      },
      {
        id: 'spreads',
        tocLabel: 'Editorial spreads',
        heading: 'Color-coded double-page spreads',
        paragraphs: [
          'Each personality group carries its own atmospheric setting—scientific labs and debate stages for Purple Analysts, enchanted forests and castles for Green Diplomats, crisp structured offices and winter scenes for Blue Sentinels, and sunlit deserts and stages for Yellow Explorers.',
        ],
        paragraphsTh: [
          'แต่ละกลุ่มบุคลิกมีบรรยากาศฉากหลังเฉพาะตัว ทั้งห้องทดลองและเวทีโต้วาทีสำหรับกลุ่มสีม่วง ป่าเวทมนตร์และปราสาทสำหรับกลุ่มสีเขียว ห้องทำงานและฉากฤดูหนาวสำหรับกลุ่มสีฟ้า รวมถึงทะเลทรายและเวทีแสงสีสำหรับกลุ่มสีเหลือง',
        ],
        blocks: [
          {
            kind: 'book-mockups',
            caption: 'Printed book cover and color-coded double-page spread mockups across all four MBTI personality families.',
            captionTh: 'ม็อกอัพปกหนังสือฉบับพิมพ์และหน้าคู่แยกสีครบทั้ง 4 กลุ่มบุคลิกภาพ MBTI',
          },
        ],
      },
      {
        id: 'interactive-book',
        tocLabel: 'Interactive book',
        heading: 'Explore the 60-page interactive book',
        paragraphs: [
          'Flip through the complete 60-page square edition directly below—from cover, preface, and personality quiz to all 16 illustrated character spreads. Click or drag any page edge, use the chapter tabs to jump between the four MBTI color families, or expand fullscreen to read the Thai copy up close.',
        ],
        paragraphsTh: [
          'ลองเปิดพลิกอ่านหนังสือฉบับเต็มทั้ง 60 หน้าขนาด 1:1 ได้จากด้านล่าง ตั้งแต่หน้าปก คำนำ สารบัญ แบบทดสอบบุคลิกภาพ ไปจนถึงหน้าคู่คาแรคเตอร์ครบทั้ง 16 แบบ สามารถคลิกหรือลากมุมหน้ากระดาษ กดข้ามหมวด 4 กลุ่มสี หรือขยายเต็มหน้าจอเพื่ออ่านรายละเอียดได้ทันที',
        ],
        blocks: [
          {
            kind: 'book-flipbook',
            caption: 'Interactive 60-page edition — click, drag a page edge, or use arrow keys (← / →) to flip.',
            captionTh: 'หนังสือแบบ Interactive ครบ 60 หน้า — คลิก ลากมุมหน้า หรือกดลูกศร ← / → เพื่อพลิกหน้า',
          },
        ],
      },
    ],
    outcome:
      'Completed a print-ready 60-page thesis publication paired with 16 AR character animations, custom geometric logotype, and 16 thematic double-page spreads—turning personality psychology into an inviting visual experience for young readers.',
    outcomeTh:
      'ส่งมอบโปรเจกต์ธีสิสหนังสือ 60 หน้าพร้อมพิมพ์ ควบคู่กับแอนิเมชันคาแรคเตอร์ AR ทั้ง 16 ตัว โลโก้หน้าปก และภาพประกอบหน้าคู่ 16 ฉาก เปลี่ยนเนื้อหาจิตวิทยาให้กลายเป็นประสบการณ์อ่านที่สนุกและเข้าถึงง่ายสำหรับวัยรุ่น',
  },

  'sybil-husky': {
    slug: 'sybil-husky',
    sidebarName: 'Sybil Husky',
    subtitle:
      'A Web3 NFT collectible brand and airdrop farming platform built around Arctic folklore—spanning vector branding, tiered husky companions, dual Day/Night worlds, and a shipped Next.js website.',
    subtitleTh:
      'แบรนด์ NFT และแพลตฟอร์มฟาร์ม Airdrop ในโลกแฟนตาซีขั้วโลก ครอบคลุมตั้งแต่การออกแบบโลโก้ คาแรคเตอร์ฮัสกี้ 6 ระดับ ฉาก Day/Night แบบเต็มจอ จนถึงหน้าเว็บไซต์ Next.js ที่ใช้งานได้จริง',
    meta: [
      { label: 'Category', value: 'Brand Identity & Web UI' },
      { label: 'Scope', value: 'Identity, 6 NFT Tiers & Next.js Site' },
      { label: 'Year', value: '2024' },
    ],
    cover: {
      kind: 'logo',
      logoFile: 'media/07-sybil-logo-mark.webp',
      alt: 'Sybil Husky brand mark and wordmark',
      bg: 'linear-gradient(180deg, #bbdefb 0%, #ffffff 100%)',
    },
    overviewParagraphs: [],
    overviewParagraphsTh: [],
    challengeHeading: 'Concept',
    challengeTocLabel: 'Concept',
    challenge: {
      paragraphs: [
        'DeFi and airdrop farming tools often intimidate newcomers with dense spreadsheets and generic dark dashboards, while many NFT projects rely on cluttered mascots that break down at small UI sizes.',
        'The concept brings both sides together: an iconic, minimal husky emblem that scales cleanly from favicon to hero banner, paired with real utility—Mint Tier selection, 38-month Airdrop Estimator math, and FAQ onboarding—wrapped inside an inviting storybook world.',
      ],
      paragraphsTh: [
        'เครื่องมือ DeFi และแพลตฟอร์ม Airdrop ส่วนใหญ่มักเต็มไปด้วยตารางตัวเลขและหน้าจอดำที่ดูเข้าถึงยากสำหรับมือใหม่ ขณะที่โปรเจกต์ NFT หลายแห่งมีมาสคอตลายเส้นเยอะจนดูไม่ออกเมื่อถูกย่อบน UI ขนาดเล็ก',
        'แนวคิดการออกแบบจึงผสาน 2 ด้านเข้าด้วยกัน คือสร้างโลโก้หัวฮัสกี้แบบมินิมอลที่คมชัดตั้งแต่ขนาด Favicon ยันป้ายแบนเนอร์ใหญ่ และห่อหุ้มฟีเจอร์จริงอย่างการเลือก Mint Tier เครื่องคำนวณ Airdrop 38 เดือน และ FAQ ไว้ในโลกนิทานที่ชวนสำรวจ',
      ],
      callouts: [],
    },
    sections: [
      {
        id: 'world',
        tocLabel: 'World & environment',
        heading: 'Dual Day & Night Arctic world',
        paragraphs: [
          'Set at the foot of an Arctic fortress surrounded by frosted pines, the key environment was illustrated in two full 4K (3840×2160) lighting states that power the Theme Toggle on the live site—transitioning between crisp golden alpine sunrise and glowing northern-lights twilight.',
        ],
        paragraphsTh: [
          'ฉากหลังป้อมปราการขั้วโลกที่โอบล้อมด้วยป่าสนหิมะถูกวาดขึ้นในความละเอียด 4K (3840×2160) ถึง 2 เวอร์ชัน เพื่อขับเคลื่อนระบบสลับธีมบนเว็บไซต์จริง เปลี่ยนบรรยากาศได้ทันทีระหว่างแสงอาทิตย์ยามเช้าและแสงออโรรายามค่ำคืน',
        ],
        blocks: [{ kind: 'sybil-world' }],
      },
      {
        id: 'tiers',
        tocLabel: 'Character & NFT tiers',
        heading: 'Character & NFT tiers',
        paragraphs: [
          'Six collectible husky ranks, from Apprentice up to Supreme alongside limited Detective and Cosmic editions. Each tier steps up in costume, staff detail, and rarity.',
        ],
        paragraphsTh: [
          'คาแรคเตอร์ฮัสกี้สะสม 6 ระดับ ตั้งแต่ Apprentice ถึง Supreme รวมถึงรุ่นพิเศษ Detective และ Cosmic แต่ละระดับไล่ดีเทลชุด คทา และความหายากเพิ่มขึ้นตามลำดับ',
        ],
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
        paragraphs: [
          'Built and deployed on Next.js with a working Day/Night toggle, Mint tier cards, an airdrop estimator, and FAQ. Scroll and interact with the live site below.',
        ],
        paragraphsTh: [
          'พัฒนาและขึ้นเว็บจริงด้วย Next.js พร้อมปุ่มสลับธีม Day/Night การ์ด Mint ตัวคำนวณ Airdrop และ FAQ ลองเลื่อนและกดใช้งานบนหน้าจอจำลองด้านล่างได้เลย',
        ],
        blocks: [{ kind: 'sybil-live', liveUrl: 'https://sybil-husky.vercel.app' }],
      },
    ],
    outcome:
      'Delivered a complete end-to-end visual package and production Next.js 16 front-end—preserving crisp vector logo geometry, dual 4K (3840×2160) environmental artwork, eight character portraits with six collectible card tiers, and interactive calculator/mint controls ready for Web3 launch.',
    outcomeTh:
      'ส่งมอบงานครบตั้งแต่งานอัตลักษณ์ภาพจนถึงหน้าเว็บไซต์จริงบน Next.js 16 คงความคมชัดของโลโก้เวกเตอร์ ฉากหลัง 4K (3840×2160) ทั้งสองโหมด คาแรคเตอร์ทั้ง 8 แบบ การ์ดสะสม 6 ระดับ และหน้าคำนวณ/Mint ที่พร้อมเปิดตัวโปรเจกต์ Web3 ทันที',
  },
};
