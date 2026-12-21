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
      fit?: 'cover' | 'contain';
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
      cols: 2 | 3 | 5;
      items: { image: string; alt: string; label?: string; href?: string; linkLabel?: string }[];
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
      fit?: 'cover' | 'contain';
      aspect?: string;
      overlay?: boolean;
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
      width?: number;
      height?: number;
      aspect?: string;
      easing?: 'bezier' | 'linear';
      bg?: string;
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
      interactive?: boolean;
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'video-stage';
      name: string;
      label: string;
      poster?: string;
      aspect?: string;
      maxWidth?: number;
      bg?: string;
      interactive?: boolean;
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'lookdev-duo';
      turntable: {
        baseDir: string;
        frameCount: number;
        label: string;
        fps?: number;
        width?: number;
        height?: number;
        aspect?: string;
        easing?: 'bezier' | 'linear';
        bg?: string;
      };
      still: {
        image: string;
        alt: string;
        label?: string;
        bg?: string;
      };
      captionTitle?: string;
      captionTitleTh?: string;
      caption?: string;
      captionTh?: string;
    }
  | {
      kind: 'video-duo';
      items: {
        badge: string;
        title: string;
        titleTh?: string;
        note: string;
        noteTh?: string;
        name: string;
        label: string;
        poster?: string;
        bg?: string;
        interactive?: boolean;
      }[];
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
    metaFirst: true,
    hideSectionHeadings: true,
    // NOTE: TOC sidebar previously enabled for K2O; remove `hideToc: true` to restore the left TOC sidebar anytime.
    hideToc: true,
    wideColumn: true,
    subtitle:
      'Underwater neon campaign identity for K2O Songkran Music Festival under S2O Festival. Covers key visuals, artist posters, BTS Plan B OOH motion, merchandise, 3D logo work, and an interactive venue map.',
    subtitleTh:
      'แคมเปญภาพลักษณ์เทศกาลดนตรี K2O Songkran ภายใต้เครือ S2O Festival ในธีมนีออนใต้น้ำ ครอบคลุมตั้งแต่ Key Visual โปสเตอร์ศิลปิน จอ Plan B บน BTS สินค้าที่ระลึก โลโก้ 3D จนถึงแผนที่เทศกาลแบบ Interactive',
    meta: [
      { label: 'Role', value: 'Graphic & Visual Designer' },
      { label: 'Tags', value: 'Branding, Key Visual, Merch' },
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
        'A music festival identity has to flex across very different artists, wide transit screens, apparel, and dense venue maps while still feeling like one event.',
        'The direction pairs deep underwater neon lighting with quick readability, whether someone catches a BTS Asok LED screen for three seconds or checks the map mid-water fight at S2O Land.',
      ],
      paragraphsTh: [
        'งานเทศกาลดนตรีต้องมีระบบภาพที่ยืดหยุ่นพอจะรับทั้งศิลปินหลากหลายสไตล์ จอกว้างบนรถไฟฟ้า เสื้อผ้า ไปจนถึงแผนที่หน้างาน โดยยังรู้สึกว่าเป็นงานเดียวกัน',
        'ทิศทางหลักคือจับคู่แสงนีออนใต้น้ำที่เข้มจัดกับความชัดเจนในการอ่าน ไม่ว่าจะเห็นจอบน BTS อโศกแค่ 3 วินาที หรือเปิดแผนที่ดูกลางงานที่ S2O Land',
      ],
      callouts: [],
    },
    sections: [
      {
        id: 'identity',
        tocLabel: 'Identity & lineup',
        heading: 'Visual identity & artist posters',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'k2o-identity-bento',
            caption: 'Main key visual paired with the flat vector mark and underwater neon glass render.',
            captionTh: 'Key Visual หลักคู่กับโลโก้ Flat Vector และเวอร์ชันเรนเดอร์แก้วนีนอนใต้น้ำ',
          },
          {
            kind: 'palette',
            variant: 'cards',
            caption: 'Six-color campaign palette built around Neon Red and Deep Atlantic Blue.',
            captionTh: 'ชุด 6 สีประจำแคมเปญที่วางคู่หลักด้วย Neon Red และ Deep Atlantic Blue',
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
            caption: 'Artist announcement poster series. Click a side card, drag, or use arrow keys to browse.',
            captionTh: 'เซ็ตโปสเตอร์เปิดตัวศิลปิน 6 วง คลิกการ์ดด้านข้าง ลาก หรือกดลูกศรเพื่อเลื่อนดูได้',
          },
        ],
      },
      {
        id: 'ooh-motion',
        tocLabel: 'Plan B OOH motion',
        heading: 'Plan B digital OOH takeover',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'video',
            name: '01-k2o-planb',
            label: 'K2O Songkran Music Festival: Plan B OOH Screen Animation',
            poster: '01-k2o-planb-poster',
            caption: 'Five-panel Plan B Media transit animation timed for quick reading on the move.',
            captionTh: 'แอนิเมชันจอ Plan B Media 5 จอ ออกแบบจังหวะให้คนเดินผ่านอ่านข้อมูลสำคัญได้ทันที',
          },
        ],
      },
      {
        id: 'merch-3d',
        tocLabel: 'Merchandise',
        heading: 'Merchandise',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'k2o-merch-bento',
            variant: 'b',
            items: [
              {
                image: '01-k2o-merch-tee-front',
                alt: 'Light blue K2O festival T-shirt front and back lineup',
                label: 'K2O Lineup Tee',
                layers: [
                  {
                    side: 'front',
                    image: '01-k2o-merch-tee-front',
                    alt: 'Light blue K2O festival T-shirt — Front ("Body Needs Water!")',
                    label: 'Front',
                  },
                  {
                    side: 'back',
                    image: '01-k2o-merch-tee-back',
                    alt: 'Light blue K2O festival T-shirt — Back (Angel wings & 2026 artist lineup)',
                    label: 'Back Lineup',
                  },
                ],
              },
              {
                image: '01-k2o-merch-tiedye',
                alt: 'Tie-dye S2O Wet Me T-shirt',
                label: 'S2O Tie-Dye Tee',
              },
              {
                image: '01-k2o-merch-black-front',
                alt: 'Black S2O Free Water T-shirt front and back lineup',
                label: 'S2O Lineup Tee',
                layers: [
                  {
                    side: 'front',
                    image: '01-k2o-merch-black-front',
                    alt: 'Black S2O Free Water T-shirt — Front (Sci-fi collage graphic)',
                    label: 'Front',
                  },
                  {
                    side: 'back',
                    image: '01-k2o-merch-black-back',
                    alt: 'Black S2O Free Water T-shirt — Back (2026 3-day full lineup)',
                    label: 'Back Lineup',
                  },
                ],
              },
              { image: '01-k2o-merch-wristband', alt: 'K2O and Artist woven fabric festival wristbands', label: 'Fabric Wristbands' },
              { image: '01-k2o-merch-wristbands', alt: 'Color-coded paper wristbands for Owner Box, Artist, Sponsor, Vendor, Re-entry, and Influencer', label: 'Paper Wristband Tiers' },
            ],
            caption: 'K2O & S2O merch lineup. Hover or click the front or back of each lineup tee to inspect it full-size.',
            captionTh: 'ชุด Merchandise ของ K2O และ S2O วางเมาส์หรือคลิกเลือกดูด้านหน้า-ด้านหลังของเสื้อ Full Line-up แบบเต็มจอได้ทันที',
          },
          {
            kind: 'turntable-360',
            baseDir: 'media/k2o-turntable',
            frameCount: 120,
            fps: 24,
            label: 'K2O 3D neon glass logo interactive 360-degree turntable',
            caption: '360° Blender turntable (120 frames). Drag left or right to rotate.',
            captionTh: 'โลโก้ 3D จาก Blender (120 เฟรม) ลากซ้ายหรือขวาเพื่อหมุนดูรอบทิศ 360° ได้',
          },
        ],
      },
      {
        id: 'festival-map',
        tocLabel: 'Festival map',
        heading: 'Interactive Festival Map',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'map',
            name: '01-k2o-map',
            label: 'K2O interactive festival map: stages, wet zone, entrances, food zone, and facilities',
            caption: 'Interactive layered map built directly from the production Illustrator file.',
            captionTh: 'แผนที่ Interactive แยกเลเยอร์ที่ดึงมาจากไฟล์ Production Illustrator จริง',
          },
        ],
      },
    ],
    outcome:
      'Delivered the full festival visual package ready for rollout: key visual, six artist posters, five-screen BTS OOH motion, K2O & S2O merch and wristbands, a 3D Blender emblem, and an isometric venue map.',
    outcomeTh:
      'ส่งมอบชุดงานภาพลักษณ์เทศกาลครบชุดพร้อมใช้งานจริง ตั้งแต่ Key Visual โปสเตอร์ศิลปิน 6 วง โมชันจอ BTS 5 จอ เสื้อผ้าและสายรัดข้อมือ โมเดลโลโก้ 3D จนถึงแผนที่ Isometric ภายในงาน',
  },

  'startup-standup': {
    slug: 'startup-standup',
    sidebarName: 'Startup Standup',
    metaFirst: true,
    hideSectionHeadings: true,
    hideToc: true,
    wideColumn: true,
    subtitle:
      'Startup Standup Comedy puts founders and investors on stage to share real business stories through stand-up. Replacing stiff corporate seminar templates with bold stage typography, playful icons, and high-contrast color across the key visual, speaker posters, venue collaterals, and intro motion.',
    subtitleTh:
      'Startup Standup Comedy คืองานที่ชวนนักลงทุนและคนทำธุรกิจมาเล่าประสบการณ์ตรงในรูปแบบสแตนด์อัปคอเมดี้ เปลี่ยนภาพงานสัมมนาธุรกิจที่มักดูเป็นทางการให้สนุกและเข้าถึงง่ายขึ้น ผ่านระบบไทโปกราฟี ไอคอน และโทนสีเวทีที่ต่อยอดตั้งแต่ Key Visual โปสเตอร์วิทยากร สื่อหน้างาน จนถึงโมชันเปิดเวที',
    meta: [
      { label: 'Role', value: 'Graphic & Motion Designer' },
      { label: 'Tags', value: 'Event Branding, Key Visual, Motion' },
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
    challenge: {
      paragraphs: [],
      paragraphsTh: [],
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
            captionTitle: 'Main Key Visual',
            captionTitleTh: 'Key Visual หลัก',
            caption: 'Stage-inspired poster combining bold display type, spotlight gradients, and stand-up comedy icons.',
            captionTh: 'ภาพหลักของงานที่ผสานไทโปกราฟีขนาดใหญ่ แสงสปอตไลต์ และไอคอนอารมณ์ขันสไตล์สแตนด์อัป',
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
            captionTitle: 'Speaker Posters',
            captionTitleTh: 'โปสเตอร์วิทยากร',
            caption: 'Announcement series for all five speakers. Click a side card, drag, or use arrow keys to browse.',
            captionTh: 'เซ็ตโปสเตอร์เปิดตัววิทยากรทั้ง 5 ท่าน คลิกการ์ดด้านข้าง ลาก หรือกดลูกศรเพื่อเลื่อนดูได้',
          },
        ],
      },
      {
        id: 'identity',
        tocLabel: 'Logo & color',
        heading: 'Logo & color system',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'logo-showcase',
            leftSvg: 'media/02-standup-logo-grid.svg',
            leftAlt: 'Startup Standup Comedy wordmark construction grid',
            rightSvg: 'media/02-standup-logo-main.svg',
            rightAlt: 'Startup Standup Comedy full-color stacked wordmark',
            bg: '#272727',
            captionTitle: 'Wordmark & Construction Grid',
            captionTitleTh: 'โลโก้และโครงสร้างกริด',
            caption: 'Two-line stacked wordmark connecting "Startup" and "Standup" through a shared yellow "UP".',
            captionTh: 'Wordmark สองบรรทัดเชื่อมคำว่า Startup และ Standup เข้าด้วยกันผ่านตัว "UP" สีเหลือง',
          },
          {
            kind: 'palette',
            variant: 'cards',
            captionTitle: 'Color System',
            captionTitleTh: 'ระบบสีหลัก',
            caption: 'Deep Ocean, Electric Cyan, and stage yellow built for high contrast across print and screens.',
            captionTh: 'ชุดสี Deep Ocean, Electric Cyan และสีเหลืองเวทีที่ให้คอนทราสต์คมชัดทั้งงานพิมพ์และจอภาพ',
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
            captionTitle: 'Event Collaterals',
            captionTitleTh: 'สื่อประชาสัมพันธ์ในงาน',
            caption: 'Billboard, venue roll-up banners, standees, and printed lineup poster applications.',
            captionTh: 'ม็อกอัพบิลบอร์ด แบนเนอร์ Roll-Up สแตนดี้ และโปสเตอร์หน้างาน',
          },
        ],
      },
      {
        id: 'motion',
        tocLabel: 'Stage intro motion',
        heading: 'Event intro motion graphic',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'video',
            name: '02-standup-motion',
            label: 'Startup Standup Comedy 5-second intro motion graphic',
            poster: '02-standup-motion-poster',
            captionTitle: 'Stage Intro Motion',
            captionTitleTh: 'โมชันเปิดเวที',
            caption: '5-second 1280×720 After Effects loop built for stage openings and social ticket promos.',
            captionTh: 'แอนิเมชัน 5 วินาทีขนาด 1280×720 จาก After Effects สำหรับเปิดเวทีและโปรโมตโซเชียล',
          },
        ],
      },
    ],
    outcome:
      'Built a complete event identity covering the logo, key visual, billboard, venue roll-ups, five speaker posters, and stage intro motion, giving Enter to Start a playful look far from typical corporate seminars.',
    outcomeTh:
      'ส่งมอบชุดงานอีเวนต์ครบระบบ ตั้งแต่โลโก้ Key Visual บิลบอร์ด Roll-Up โปสเตอร์วิทยากร 5 ท่าน จนถึงวิดีโอ Intro บนเวที ให้ Enter to Start มีภาพจำที่สนุกและต่างจากงานสัมมนาธุรกิจทั่วไป',
  },

  'thumbnails-posters': {
    slug: 'thumbnails-posters',
    sidebarName: 'Thumbnails & Posters',
    galleryOnly: true,
    metaFirst: true,
    hideSectionHeadings: true,
    hideToc: true,
    hideCover: true,
    wideColumn: true,
    subtitle:
      'Key art and YouTube thumbnails designed with MollageBKK for Netflix Thailand series, films, and variety shows. Focused on expression, mood, and layered composition so each cover reads fast at thumbnail size.',
    subtitleTh:
      'งานออกแบบ Artwork และ Thumbnail ร่วมกับทีม MollageBKK สำหรับซีรีส์ ภาพยนตร์ และวาไรตี้ของ Netflix Thailand เน้นคาแรคเตอร์ อารมณ์ของเรื่อง และการจัดวางหน้า-หลังให้เล่าเรื่องจบในแวบเดียว',
    meta: [
      { label: 'Role', value: 'Freelance Graphic Designer' },
      { label: 'Tags', value: 'Thumbnails, Posters' },
      { label: 'Year', value: '2025' },
    ],
    cover: {
      kind: 'triptych',
      variant: 'landscape',
      cards: [
        {
          pos: 'is-left',
          image: '03-thumbs-netflix-codex',
          alt: 'Netflix Thailand The Codex six technologies YouTube thumbnail',
        },
        {
          pos: 'is-right',
          image: '03-thumbs-netflix-yaya',
          alt: 'Netflix Thailand Playback Yaya roles YouTube thumbnail',
        },
        {
          pos: 'is-center',
          image: '03-thumbs-netflix-snow',
          alt: 'Netflix Thailand snow challenge Sapporo trip YouTube thumbnail',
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
        id: 'posters',
        tocLabel: 'Vertical posters',
        heading: 'Vertical key posters',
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
            caption: 'Vertical 1080×1920 entertainment posters pairing photo compositing with custom Thai display type.',
            captionTh: 'โปสเตอร์บันเทิงแนวตั้ง 1080×1920 ที่ผสานงาน Photo Compositing กับ Typography ภาษาไทย',
          },
        ],
      },
      {
        id: 'netflix',
        tocLabel: 'Netflix thumbnails',
        heading: 'Netflix Thailand YouTube thumbnails',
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
            caption: 'Selected 1920×1080 Netflix Thailand thumbnails made with MollageBKK.',
            captionTh: 'ตัวอย่างปกคลิป Netflix Thailand ความละเอียด 1920×1080 ที่ทำร่วมกับ MollageBKK',
          },
        ],
      },
      {
        id: 'highlight',
        tocLabel: 'Highlight thumbnails',
        heading: 'Highlight thumbnails: Dicut & Composition (16:9)',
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
            caption: 'Netflix Thailand Highlight 16:9 thumbnails focused on character cutouts, split frames, and focal staging.',
            captionTh: 'ตัวอย่างปก Highlight 16:9 ของ Netflix Thailand เน้นการไดคัทตัวละคร แบ่งเฟรม และจัดวางจุดนำสายตา',
          },
        ],
      },
    ],
    outcome:
      'Delivered a series of 16:9 thumbnails and 9:16 key posters for MollageBKK and Netflix Thailand, balancing fast turnaround with clean photo compositing and Thai display type.',
    outcomeTh:
      'ส่งมอบชุด Thumbnail 16:9 และโปสเตอร์แนวตั้ง 9:16 สำหรับ MollageBKK และ Netflix Thailand ที่รักษามาตรฐานงานตัดต่อและตัวอักษรภาษาไทยควบคู่ความไวของการผลิตคอนเทนต์',
  },

  'visual-content': {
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
  },

  infographic: {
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
  },

  '16-personalities': {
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
  },

  'sybil-husky': {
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
  },

  'gldh-apple': {
    slug: 'gldh-apple',
    sidebarName: 'G&LDH — The Apple',
    metaFirst: true,
    hideSectionHeadings: true,
    hideToc: true,
    wideColumn: true,
    subtitle:
      '3D motion poster ("THE APPLE") and alpha-channel bite transitions for G&LDH Global Audition Phase 1 (ADAM & EVE 1st Gen Audition, Bangkok). Spans Blender 3D look-development, a 9:16 4K motion poster, a 360° turntable, and ProRes 4444 stop-motion bite transitions built for editors.',
    subtitleTh:
      'งาน 3D Motion Poster ("THE APPLE") และทรานซิชันรอยกัดแบบ Alpha Channel สำหรับแคมเปญ G&LDH Global Audition Phase 1 (ADAM & EVE 1st Gen Audition) กรุงเทพฯ ครอบคลุมตั้งแต่ 3D Look-dev ใน Blender โปสเตอร์เคลื่อนไหว 4K แนวตั้ง 9:16 โมเดลหมุน 360° จนถึงทรานซิชัน ProRes 4444 ที่ทีมตัดต่อนำไปซ้อนฟุตเทจใช้งานได้ทันที',
    meta: [
      { label: 'Role', value: 'Freelance 3D & Motion Designer' },
      { label: 'Tags', value: '3D Motion, Motion Poster, Lookdev' },
      { label: 'Year', value: '2026' },
    ],
    cover: {
      kind: 'photo',
      image: '08-gldh-cover-wide',
      alt: 'G&LDH — THE APPLE: glossy metallic crimson 3D apple framed against an obsidian studio backdrop',
      bg: '#050407',
      position: 'center center',
      fit: 'contain',
    },
    overviewParagraphs: [],
    overviewParagraphsTh: [],
    challengeHeading: 'Concept',
    challengeTocLabel: 'Concept',
    challenge: {
      paragraphs: [
        'For G&LDH’s ADAM & EVE 1st Gen Audition launch, the hero apple needed to carry two distinct roles: a 9:16 4K motion poster that shifts from stark studio tension into bright Thai–Japanese pop energy, and clean editor-ready transition assets.',
        'Every shader, lighting pass, and Boolean bite cutout was engineered in Blender and finished across After Effects, Premiere Pro, and Photoshop so the glossy crimson skin and brushed silver core stay sharp under both dark and daylight backdrops.',
      ],
      paragraphsTh: [
        'สำหรับการเปิดตัวแคมเปญ ADAM & EVE 1st Gen Audition ของ G&LDH โมเดลแอปเปิลหลักต้องทำหน้าที่สองบทบาท ทั้งเป็น 3D Motion Poster แนวตั้ง 9:16 4K ที่เปลี่ยนอารมณ์จากสตูดิโอมืดสู่ความสดใสแบบป๊อปไทย–ญี่ปุ่น และเป็นชุดทรานซิชันพร้อมใช้งานสำหรับทีมตัดต่อ',
        'ทั้งงาน Shader แสง และรอยกัดแบบ Boolean ถูกสร้างใน Blender และคอมโพสิตต่อใน After Effects, Premiere Pro และ Photoshop เพื่อให้ผิวแล็กเกอร์แดงเงาและแกนโลหะเงินคมชัดทั้งในฉากมืดและฉากกลางวัน',
      ],
      callouts: [],
    },
    sections: [
      {
        id: 'motion-poster',
        tocLabel: 'THE APPLE motion poster',
        heading: 'THE APPLE — 9:16 4K Motion Poster',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'video-stage',
            name: '08-gldh-poster',
            label: 'G&LDH — THE APPLE 9:16 4K Motion Poster',
            poster: '08-gldh-poster-poster',
            aspect: '9 / 16',
            maxWidth: 380,
            bg: '#0c0c0e',
            interactive: true,
            captionTitle: 'THE APPLE — 9:16 4K Motion Poster',
            captionTitleTh: 'THE APPLE — โปสเตอร์เคลื่อนไหว 4K แนวตั้ง 9:16',
            caption:
              'Glossy metallic crimson 3D apple rising from black into cerulean sky, exploding into the G&LDH globe and Thai–Japanese pop-culture orbit before landing on the minimal white APPLY NOW end card.',
            captionTh:
              'แอปเปิล 3D ผิวเงาสีแดงเข้มลอยขึ้นจากฉากดำสู่ท้องฟ้า ก่อนแตกออกเป็นลูกโลก G&LDH และวงโคจรวัฒนธรรมป๊อปไทย–ญี่ปุ่น ปิดจบด้วยเอนด์การ์ดสีขาว APPLY NOW',
          },
          {
            kind: 'grid',
            cols: 5,
            aspect: '9 / 16',
            overlay: true,
            items: [
              {
                image: '08-gldh-frame-rise',
                alt: 'THE APPLE motion poster frame 01: glossy crimson 3D apple emerging from black',
                label: '01 · Black Rise',
              },
              {
                image: '08-gldh-frame-sky',
                alt: 'THE APPLE motion poster frame 02: sunlit crimson apple against cerulean sky',
                label: '02 · Cerulean Sky',
              },
              {
                image: '08-gldh-frame-burst',
                alt: 'THE APPLE motion poster frame 03: crystalline splash burst revealing the metallic G&LDH globe',
                label: '03 · Globe Burst',
              },
              {
                image: '08-gldh-frame-orbit',
                alt: 'THE APPLE motion poster frame 04: metallic G&LDH globe surrounded by Thai–Japanese pop-culture orbit',
                label: '04 · Pop Orbit',
              },
              {
                image: '08-gldh-frame-endcard',
                alt: 'THE APPLE motion poster frame 05: minimal white ADAM & EVE APPLY NOW end card',
                label: '05 · Apply Now',
              },
            ],
            captionTitle: 'Sequence Breakdown',
            captionTitleTh: 'ลำดับภาพสำคัญในแอนิเมชัน',
            caption:
              'Five key narrative beats from the 20-second vertical master. Click any frame to inspect full resolution.',
            captionTh:
              '5 จังหวะหลักจากมาสเตอร์แนวตั้งความยาว 20 วินาที คลิกที่แต่ละเฟรมเพื่อขยายดูรายละเอียดเต็มจอ',
          },
        ],
      },
      {
        id: 'lookdev-3d',
        tocLabel: '3D lookdev & turntable',
        heading: '3D Lookdev & 360° Turntable',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'lookdev-duo',
            turntable: {
              baseDir: 'media/08-gldh-turntable',
              frameCount: 50,
              fps: 20,
              width: 800,
              height: 800,
              aspect: '1 / 1',
              easing: 'linear',
              bg: 'radial-gradient(circle at 50% 50%, #1d1f26 0%, #111317 100%)',
              label: 'G&LDH 3D crimson metallic apple interactive 360-degree turntable',
            },
            still: {
              image: '08-gldh-globe-3d',
              alt: '3D extruded metallic silver G&LDH globe emblem rendered on dark studio ground',
              label: 'G&LDH 3D Globe',
              bg: '#111317',
            },
            captionTitle: '360° Apple Turntable & 3D Globe',
            captionTitleTh: 'โมเดลแอปเปิลหมุน 360° และลูกโลก G&LDH 3D',
            caption:
              '50-frame linear Blender turntable (drag left or right to rotate) paired with the extruded metallic silver G&LDH globe emblem.',
            captionTh:
              'โมเดลแอปเปิล 3D จาก Blender แบบหมุน 360° (50 เฟรม ลากซ้ายหรือขวาเพื่อหมุนดูรอบทิศ) คู่กับโลโก้ลูกโลกโลหะเงิน G&LDH',
          },
          {
            kind: 'figure',
            image: '08-gldh-lookdev-shaders',
            alt: 'Side-by-side Blender look-development study comparing organic micro-pitted and satin-smooth metallic crimson lacquer shaders',
            captionTitle: 'Crimson Lacquer Shader Look-Dev',
            captionTitleTh: 'การทดสอบแสงและผิวแล็กเกอร์สีแดง (Look-Dev)',
            caption:
              'Side-by-side Blender shader study comparing organic micro-pitted skin (left) and satin-smooth metallic lacquer (right) so clearcoat reflections read crisply under both dark studio and bright sky lighting.',
            captionTh:
              'เปรียบเทียบงาน Shader ใน Blender ระหว่างผิวเมทัลลิกมีเท็กซ์เจอร์ละเอียด (ซ้าย) และผิวแล็กเกอร์เรียบเงา (ขวา) เพื่อให้แสงสะท้อนคมชัดทั้งในฉากสตูดิโอมืดและฉากท้องฟ้าสว่าง',
          },
          {
            kind: 'palette',
            variant: 'cards',
            captionTitle: 'Material & Environment Palette',
            captionTitleTh: 'ชุดโทนสีวัสดุและสภาพแวดล้อม',
            caption:
              'Four signature tones spanning glossy crimson skin, obsidian studio shadows, brushed silver metal, and cerulean sky.',
            captionTh:
              '4 โทนสีหลักตั้งแต่ผิวแดงเมทัลลิก เงาสตูดิโอดำ โลหะเงินขัดลาย จนถึงสีท้องฟ้าสว่าง',
          },
        ],
      },
      {
        id: 'bite-transitions',
        tocLabel: 'Apple bite transitions',
        heading: 'Apple Bite Transitions (Opt 1 vs Opt 2)',
        paragraphs: [],
        paragraphsTh: [],
        blocks: [
          {
            kind: 'video-duo',
            items: [
              {
                badge: 'OPT 01',
                title: 'Outside → In',
                titleTh: 'กัดจากด้านนอกเข้าด้านใน',
                note: 'Stop-motion Boolean bites carve outer red geometry inward to expose the sculpted brushed-silver core.',
                noteTh: 'กัดเซาะผิวแดงด้านนอกทีละจังหวะแบบ Stop-Motion จนเผยแกนโลหะเงินด้านใน',
                name: '08-gldh-bite-opt1',
                label: 'Apple Bite Transition Opt 1: Outside to In revealing silver core',
                poster: '08-gldh-bite-opt1-poster',
                bg: '#1b1b1d',
                interactive: true,
              },
              {
                badge: 'OPT 02',
                title: 'Inside → Out · Alpha Window',
                titleTh: 'เปิดช่องด้านในออกด้านนอก · Alpha Window',
                note: 'Preserves the outer crimson shell while expanding a brushed-silver beveled ProRes 4444 alpha window so editors drop footage underneath without re-masking.',
                noteTh: 'คงกรอบแอปเปิลสีแดงด้านนอกไว้ พร้อมขยายช่องโปร่งใสขอบโลหะเงินแบบ ProRes 4444 เพื่อให้ทีมตัดต่อซ้อนฟุตเทจด้านล่างได้ทันทีโดยไม่ต้องมาส์กใหม่',
                name: '08-gldh-bite-opt2',
                label: 'Apple Bite Transition Opt 2: Inside to Out expanding ProRes 4444 alpha window',
                poster: '08-gldh-bite-opt2-poster',
                bg: '#1b1b1d',
                interactive: true,
              },
            ],
            captionTitle: 'ProRes 4444 Alpha Transition Mechanics',
            captionTitleTh: 'กลไกทรานซิชัน ProRes 4444 แบบมี Alpha Channel',
            caption:
              'Both stop-motion bite options were sculpted in Blender (Boolean/Sculpt) and exported with clean alpha channels—previewed here on a neutral #1B1B1D backdrop.',
            captionTh:
              'ทรานซิชันทั้งสองรูปแบบปั้นด้วย Blender (Boolean/Sculpt) และส่งออกเป็น ProRes 4444 แบบมี Alpha Channel แสดงบนฉากหลัง #1B1B1D เพื่อให้เห็นขอบรอยกัดและพื้นที่โปร่งใสชัดเจน',
          },
          {
            kind: 'grid',
            cols: 2,
            aspect: '1 / 1',
            overlay: true,
            items: [
              {
                image: '08-gldh-bite-opt1-still',
                alt: 'Apple Bite Transition Opt 1 high-resolution still showing sculpted outer bite and brushed silver core',
                label: 'Opt 01 · Outside → In Core',
              },
              {
                image: '08-gldh-bite-opt2-still',
                alt: 'Apple Bite Transition Opt 2 high-resolution still showing glossy crimson outer frame around hollow alpha window',
                label: 'Opt 02 · Inside → Out Alpha Portal',
              },
            ],
            captionTitle: 'Sculpt & Cutout Detail Stills',
            captionTitleTh: 'ภาพนิ่งรายละเอียดรอยกัดและขอบตัดโปร่งใส',
            caption:
              'Close-up comparison of Opt 1’s carved metallic core and Opt 2’s clean center cutout frame. Click to view full size.',
            captionTh:
              'ภาพเปรียบเทียบระยะใกล้ระหว่างแกนโลหะเงินของ Opt 1 และกรอบช่องโปร่งใสของ Opt 2 คลิกเพื่อขยายดูเต็มขนาด',
          },
        ],
      },
    ],
    outcome:
      'Delivered the 9:16 4K "THE APPLE" motion poster, 360° 3D apple turntable, and two ProRes 4444 alpha bite transitions (Opt 1 Outside→In and Opt 2 Inside→Out) ready for direct editorial integration in G&LDH Global Audition Phase 1.',
    outcomeTh:
      'ส่งมอบชุดงาน 3D Motion ครบพร้อมใช้งานสำหรับ G&LDH Global Audition Phase 1 ทั้งโปสเตอร์เคลื่อนไหว 4K แนวตั้ง "THE APPLE" โมเดลหมุน 360° และทรานซิชันรอยกัด ProRes 4444 ทั้ง Opt 1 และ Opt 2 ที่ทีมตัดต่อนำไปซ้อนฟุตเทจได้ทันที',
  },
};
