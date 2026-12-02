// Project content, verbatim from the Drive portfolio frames (port-beta-6).
// Media names follow the asset convention NN-slug-asset (see README).
// Where each image sits on the desktop slides lives in ./layouts.ts.
// `client` is used for the [CHECK RIGHTS] list in HANDOFF.md, not rendered.
import type { ToolId } from './site';

export type Media =
  | { kind: 'image'; name: string; alt: string }
  | { kind: 'video'; name: string; label: string; poster?: string }
  | { kind: 'model'; name: string; label: string; poster?: string }
  | { kind: 'map'; name: string; label: string } // interactive map (FestivalMap)
  | { kind: 'embed'; provider: 'youtube' | 'vimeo' | 'sketchfab'; id: string; label: string; poster?: string };

export interface Swatch {
  hex: string;
  name: string;
}

export interface Project {
  no: string;
  slug: string;
  title: string;
  indexTitle?: string;
  client?: string;
  description: string | string[]; // string[] renders as bullets
  descriptionTh: string | string[];
  role: string[];
  roleTh: string[];
  tools: ToolId[];
  palette?: Swatch[];
  // Bookshelf book: short spine label + book color (bright, to stand off the dark page)
  spine: { label: string; bg: string; ink: string };
  media: Media[];
}

export const projects: Project[] = [
  {
    no: '01',
    slug: 'k2o',
    spine: { label: 'K2O Festival', bg: '#FF2A44', ink: '#111111' },
    title: 'K2O Songkran Music Festival',
    client: 'S2O Festival',
    description:
      "A visual campaign for K2O Songkran Music Festival, developed under S2O Festival. Inspired by Songkran's water celebrations, the project extends a bold underwater visual direction across key visuals, artist posters, merchandise, and on-site festival materials.",
    descriptionTh:
      'แคมเปญภาพลักษณ์สำหรับ K2O Songkran Music Festival ภายใต้เครือ S2O Festival ต่อยอดแรงบันดาลใจจากเทศกาลสงกรานต์สู่งานภาพใต้น้ำ ตั้งแต่ Key Visual โปสเตอร์ศิลปิน Merchandise จนถึงสื่อภายในงาน',
    role: ['Key visual and artist posters', 'K2O and S2O merchandise design', 'Festival map and event artwork'],
    roleTh: ['ออกแบบ Key Visual และโปสเตอร์ศิลปิน', 'ออกแบบสินค้าที่ระลึก K2O และ S2O', 'ออกแบบแผนที่เทศกาลและสื่อหน้างาน'],
    tools: ['ps', 'ai', 'ae', 'pr', 'blender'],
    palette: [
      { hex: '#FF0033', name: 'Neon Red' },
      { hex: '#051026', name: 'Deep Atlantic Blue' },
      { hex: '#00F2FF', name: 'Neon Cyan' },
      { hex: '#245F84', name: 'Ocean Blue' },
      { hex: '#C0C0C0', name: 'Silver Grey' },
      { hex: '#FFFFFF', name: 'White' },
    ],
    media: [
      { kind: 'image', name: '01-k2o-kv', alt: 'K2O key visual: a glowing red neon K2O logo submerged underwater above a Bangkok skyline, dated 14 April 2026, S2O Land' },
      { kind: 'image', name: '01-k2o-poster-bus', alt: 'K2O artist poster for BUS in the underwater festival style' },
      { kind: 'image', name: '01-k2o-poster-daou', alt: 'K2O artist poster for DAOU with special guest Offroad' },
      { kind: 'image', name: '01-k2o-poster-fiftyfifty', alt: 'K2O artist poster for FIFTY FIFTY' },
      { kind: 'image', name: '01-k2o-poster-kissoflife', alt: 'K2O artist poster for KISS OF LIFE' },
      { kind: 'image', name: '01-k2o-poster-lngshot', alt: 'K2O artist poster for LNGSHOT' },
      { kind: 'image', name: '01-k2o-poster-riize', alt: 'K2O artist poster for RIIZE' },
      { kind: 'image', name: '01-k2o-logo', alt: 'K2O Songkran Music Festival logo, white on black' },
      { kind: 'image', name: '01-k2o-logo-water', alt: 'K2O logo rendered as red neon glass underwater' },
      { kind: 'model', name: '01-k2o-logo', label: 'K2O logo, 3D (Blender)', poster: '01-k2o-logo-water' },
      { kind: 'video', name: '01-k2o-planb', label: 'K2O Songkran Music Festival — Plan B OOH Screen Animation', poster: '01-k2o-planb-poster' },
      { kind: 'image', name: '01-k2o-merch-tee', alt: 'Light blue K2O festival T-shirt, front "Water!" print and back artist line-up' },
      { kind: 'image', name: '01-k2o-merch-tiedye', alt: 'Tie-dye S2O "Wet Me!" T-shirt' },
      { kind: 'image', name: '01-k2o-merch-black', alt: 'Black S2O "Free Water" T-shirts, front and back' },
      { kind: 'image', name: '01-k2o-merch-wristband', alt: 'Single K2O fabric festival wristband' },
      { kind: 'image', name: '01-k2o-merch-wristbands', alt: 'Festival wristbands for Owner\'s Box, Artist, Sponsor, Vendor, Re-entry and Influencer' },
      { kind: 'map', name: '01-k2o-map', label: 'K2O festival map, interactive: main stage, wet zone, speed stage, entrance, food zone and facilities' },
    ],
  },
  {
    no: '02',
    slug: 'startup-standup',
    spine: { label: 'Startup Standup', bg: '#FF8A1F', ink: '#111111' },
    title: 'Startup Standup Comedy',
    client: 'Enter to Start',
    description:
      '“Startup Standup Comedy” invites investors and founders to share real stories through stand-up comedy—turning serious investment talk into something fun and approachable. I led the visual direction and main Key Visual, extending it across posters, banners, venue standees, and motion graphics.',
    descriptionTh:
      '“Startup Standup Comedy” คืองานอีเวนต์ที่ชวนนักลงทุนและคนทำธุรกิจมาเล่าประสบการณ์ตรงในรูปแบบสแตนด์อัปคอเมดี้ เพื่อเปลี่ยนเรื่องการลงทุนที่ดูจริงจังให้สนุกและเข้าถึงได้ง่ายขึ้น ผมรับผิดชอบการวางทิศทางภาพและออกแบบ Key Visual หลักของงาน ก่อนต่อยอดสู่ระบบสื่อประชาสัมพันธ์ครบชุด ทั้งโปสเตอร์ แบนเนอร์ สแตนดี้หน้างาน และโมชั่นกราฟิก เพื่อให้ทุกจุดสัมผัสสื่อสารคาแรกเตอร์ความขี้เล่นและพลังของงานไปในทิศทางเดียวกัน',
    role: [
      'Developed the key visual and supporting graphics.',
      'Designed promotional materials for print and digital platforms.',
      'Adapted the visual identity across posters, banners, and event signage.',
    ],
    roleTh: [
      'พัฒนา Key Visual และกราฟิกประกอบหลัก',
      'ออกแบบสื่อโปรโมตทั้งสิ่งพิมพ์และดิจิทัล',
      'ปรับใช้อัตลักษณ์ภาพกับโปสเตอร์ แบนเนอร์ และป้ายหน้างาน',
    ],
    tools: ['ps', 'ai', 'ae', 'pr'],
    palette: [
      { hex: '#06C5F2', name: 'Electric Cyan' },
      { hex: '#003C58', name: 'Deep Ocean' },
      { hex: '#FCD700', name: 'Vivid Yellow' },
      { hex: '#FFFFFF', name: 'White' },
    ],
    media: [
      { kind: 'image', name: '02-standup-kv', alt: 'Startup Standup Comedy key visual: a smiling comedian with a microphone over bold yellow and white type, 18 Aug 2023' },
      { kind: 'image', name: '02-standup-banners', alt: 'Two roll-up banners using the Startup Standup Comedy key visual' },
      { kind: 'image', name: '02-standup-billboard', alt: 'Billboard mockup of the Startup Standup Comedy campaign' },
      { kind: 'image', name: '02-standup-wall-posters', alt: 'Three speaker posters mounted on a brick wall' },
      { kind: 'image', name: '02-standup-poster-mockup', alt: 'Framed event poster with the speaker line-up' },
      { kind: 'image', name: '02-standup-logo', alt: 'Startup Standup Comedy logo, white on black' },
      { kind: 'video', name: '02-standup-motion', label: 'Startup Standup Comedy intro motion', poster: '02-standup-motion-poster' },
    ],
  },
  {
    no: '03',
    slug: 'thumbnails-posters',
    spine: { label: 'Thumbnails & Posters', bg: '#FFD21F', ink: '#111111' },
    title: 'Thumbnails & Posters',
    client: 'MollageBKK / Netflix Thailand',
    description:
      'Key artwork and YouTube thumbnails created with MollageBKK for Netflix Thailand series, films, and variety shows—combining character expression, atmospheric mood, and foreground-background composition so every frame tells its story in a split second.',
    descriptionTh:
      'งานออกแบบ Artwork และ Thumbnail ร่วมกับทีม MollageBKK เพื่อโปรโมตคอนเทนต์ซีรีส์ ภาพยนตร์ และวาไรตี้ของ Netflix Thailand ดึงคาแรคเตอร์ อารมณ์ของเรื่อง และจังหวะการจัดวางหน้า-หลัง (Composition) มาประกอบรวมกัน ให้ภาพปกและโปสเตอร์เล่าเรื่องจบได้ภายในเสี้ยววินาทีและชวนกดดูทันที',
    role: ['Visual Concept & Composition', 'Photo Compositing & Retouching', 'Typography & Final Artwork'],
    roleTh: ['คิดคอนเซปต์ภาพและจัดองค์ประกอบ', 'ตัดต่อภาพ (Compositing) และรีทัช', 'ออกแบบ Typography และทำ Final Artwork'],
    tools: ['ps', 'ai'],
    media: [
      { kind: 'image', name: '03-thumbs-poster-ice', alt: 'Thai word-game poster: a cast of eight posing among ice cubes, with bold Thai headline type' },
      { kind: 'image', name: '03-thumbs-poster-jail', alt: 'Poster of a group of men behind prison bars, Thai headline about guessing job jargon in one minute' },
      { kind: 'image', name: '03-thumbs-netflix-snow', alt: 'Netflix Thailand thumbnail: a snow challenge with a Sapporo trip prize' },
      { kind: 'image', name: '03-thumbs-masterchef', alt: 'MasterChef The Professionals Thailand thumbnail with four judges' },
      { kind: 'image', name: '03-thumbs-netflix-codex', alt: 'Netflix Thailand thumbnail about six technologies, helpful or harmful' },
      { kind: 'image', name: '03-thumbs-netflix-whats', alt: 'Netflix Thailand "What\'s ศัพท์" episode 17 thumbnail' },
      { kind: 'image', name: '03-thumbs-netflix-playback', alt: 'Netflix Thailand Playback thumbnail' },
      { kind: 'image', name: '03-thumbs-netflix-backstage', alt: 'Netflix Thailand behind-the-scenes thumbnail' },
      { kind: 'image', name: '03-thumbs-netflix-yaya', alt: 'Netflix Thailand Playback thumbnail featuring Yaya' },
    ],
  },
  {
    no: '04',
    slug: 'visual-content',
    spine: { label: 'Article Visuals', bg: '#2BD46B', ink: '#111111' },
    title: 'Article Visuals',
    client: 'Enter to Start',
    description:
      'Article visuals for Enter to Start across social media and web, focused on finance and cryptocurrency. Built with a playful mixed-media collage style—combining real photography and graphic elements in one frame so complex, rigid topics feel approachable and scroll-stopping.',
    descriptionTh:
      'งานออกแบบภาพประกอบบทความสำหรับโซเชียลมีเดียและเว็บไซต์ของ Enter to Start ในเนื้อหาการเงินและคริปโต เลือกใช้สไตล์คอลลาจ (Collage) ผสานภาพถ่ายจริงเข้ากับกราฟิกในเฟรมเดียว เพื่อเปลี่ยนเรื่องที่ดูแข็งและซับซ้อนให้สนุก น่าสนใจ และเข้าถึงได้ง่ายขึ้น',
    role: [
      'Developed visual concepts for editorial content.',
      'Designed collage-based graphics and compositions.',
      'Translated complex topics into clear visual narratives.',
      'Prepared final artwork for social media publishing.',
    ],
    roleTh: [
      'พัฒนาคอนเซปต์ภาพสำหรับคอนเทนต์เชิงบรรณาธิการ',
      'ออกแบบกราฟิกและองค์ประกอบสไตล์คอลลาจ',
      'ย่อยเรื่องซับซ้อนให้เล่าเรื่องด้วยภาพได้ชัดเจน',
      'เตรียมไฟล์ Final Artwork พร้อมลงโซเชียลมีเดีย',
    ],
    tools: ['ps', 'ai'],
    media: [
      { kind: 'image', name: '04-content-tree-of-alpha', alt: 'Editorial poster: newspaper collage about the trader Tree of Alpha' },
      { kind: 'image', name: '04-content-luck', alt: 'Editorial poster: orange dice on green, "The Mechanism of Luck"' },
      { kind: 'image', name: '04-content-buyback', alt: 'Editorial poster explaining crypto buyback and token burn, half Bitcoin coin in flames' },
      { kind: 'image', name: '04-content-call-center', alt: 'Editorial poster on call-center scam psychology, hooded figure in red' },
      { kind: 'image', name: '04-content-chatgpt', alt: 'Editorial poster comparing ChatGPT and Google Translate' },
      { kind: 'image', name: '04-content-word-vs-docs', alt: 'Editorial poster: why ChatGPT could help Microsoft Word overtake Google Docs' },
      { kind: 'image', name: '04-content-webtoon', alt: 'Editorial poster about investing in Webtoon as Korean soft power' },
      { kind: 'image', name: '04-content-outlook-2023', alt: 'Editorial poster: Outlook 2023 global economy trends' },
      { kind: 'image', name: '04-content-51-attack', alt: 'Editorial poster: Bitcoin 51% Attack explained' },
      { kind: 'image', name: '04-content-peter-schiff', alt: 'Editorial poster: Peter Schiff, legendary Bitcoin critic' },
      { kind: 'image', name: '04-content-bear-market', alt: 'Editorial poster: what investors should do in a bear market' },
      { kind: 'image', name: '04-content-layer2', alt: 'Editorial poster on how Layer 2 will change Ethereum' },
      { kind: 'image', name: '04-content-dnft', alt: 'Editorial poster explaining dynamic NFTs' },
      { kind: 'image', name: '04-content-nft-photojournalism', alt: 'Editorial poster: how NFTs could reshape photojournalism' },
      { kind: 'image', name: '04-content-crypto-hacks', alt: 'Editorial poster: top 10 crypto hacks of 2022' },
      { kind: 'image', name: '04-content-money-management', alt: 'Editorial poster: why money management matters for investors' },
      { kind: 'image', name: '04-content-mortgage', alt: 'Editorial poster: three techniques to pay off a home loan faster' },
      { kind: 'image', name: '04-content-credit-card-101', alt: 'Editorial poster: Credit Card 101 beginner guide' },
      { kind: 'image', name: '04-content-credit-card', alt: 'Editorial poster: credit cards for first jobbers' },
    ],
  },
  {
    no: '05',
    slug: 'infographic',
    spine: { label: 'Infographic', bg: '#00C2CF', ink: '#111111' },
    title: 'Infographic',
    client: 'Enter to Start',
    description:
      'An infographic collection designed to make finance, investing, and crypto easy to understand—breaking down technical jargon, numbers, and complex mechanics into friendly, engaging visual guides accessible even for beginners.',
    descriptionTh:
      'คอลเลกชันงานอินโฟกราฟิกที่ตั้งใจออกแบบเพื่อให้ความรู้และเล่าเรื่องการเงิน การลงทุน และคริปโตอย่างเข้าใจง่าย ผ่านการย่อยศัพท์เทคนิค ตัวเลข และกลไกที่ซับซ้อน ให้กลายเป็นงานภาพที่เป็นมิตร ชวนอ่าน และเข้าถึงได้แม้สำหรับมือใหม่',
    role: [
      'Designed editorial infographics and visual layouts.',
      'Organized information through typography and visual hierarchy.',
      'Created illustrations, icons, and supporting graphics.',
      'Prepared final artwork for digital publishing.',
    ],
    roleTh: [
      'ออกแบบ Infographic และการจัดวางเลย์เอาต์',
      'จัดลำดับข้อมูลด้วย Typography และ Visual Hierarchy',
      'วาดภาพประกอบ ไอคอน และกราฟิกเสริมเนื้อหา',
      'เตรียมไฟล์ Final Artwork สำหรับเผยแพร่ออนไลน์',
    ],
    tools: ['ps', 'ai'],
    media: [
      { kind: 'image', name: '05-info-ev-sales', alt: 'Infographic comparing electric car prices and sales in Thailand' },
      { kind: 'image', name: '05-info-pixar', alt: 'Infographic: nine business lessons from Pixar' },
      { kind: 'image', name: '05-info-bitcoin-timeline', alt: 'Long infographic: timeline of Bitcoin price events from 2020 to 2023' },
      { kind: 'image', name: '05-info-skills', alt: 'Infographic: nine hard and soft skills companies are looking for' },
      { kind: 'image', name: '05-info-documentaries', alt: 'Infographic: five crypto documentaries worth watching' },
      { kind: 'image', name: '05-info-ethereum', alt: 'Infographic: the five stages of the Ethereum roadmap' },
      { kind: 'image', name: '05-info-investing', alt: 'Infographic: a beginner\'s guide to investing' },
      { kind: 'image', name: '05-info-credit-cards', alt: 'Infographic: credit cards comparison for fresh graduates' },
    ],
  },
  {
    no: '06',
    slug: '16-personalities',
    spine: { label: '16 Personalities', bg: '#1EA7FF', ink: '#111111' },
    title: '16 Personalities Book Design',
    indexTitle: '16 Personalities',
    description:
      'An illustrated book design project reimagining the 16 MBTI personality types through original character illustrations and accessible visual storytelling—paired with AR (Augmented Reality) so scanning the printed pages with a smartphone brings characters and scenes to life.',
    descriptionTh:
      'โปรเจกต์ออกแบบหนังสือภาพประกอบ ที่นำคอนเซ็ปต์เรื่องบุคลิกภาพ MBTI มาถ่ายทอดใหม่ในสไตล์การวาดของตัวเอง ผ่านการเล่าเรื่องราวของแต่ละบุคลิกภาพในรูปแบบภาพประกอบที่ทั้งเข้าใจง่ายและดึงดูดสายตา ความพิเศษคือหนังสือเล่มนี้ถูกผสานเข้ากับเทคโนโลยี AR (Augmented Reality) ซึ่งเมื่อใช้สมาร์ตโฟนสแกนไปบนหน้าหนังสือ ตัวละครและองค์ประกอบต่าง ๆ จะเคลื่อนไหวได้จริง ทำให้การอ่านเป็นประสบการณ์แบบ interactive และมีชีวิตชีวามากขึ้น',
    role: [
      "Designed the book's editorial layout and visual identity.",
      'Illustrated 16 personality-inspired characters.',
      'Created thematic graphics and supporting illustrations.',
      'Prepared print-ready artwork for production.',
    ],
    roleTh: [
      'ออกแบบเลย์เอาต์หนังสือและอัตลักษณ์หลัก',
      'ออกแบบและวาดคาแรคเตอร์ทั้ง 16 บุคลิกภาพ',
      'สร้างสรรค์ฉากประกอบและกราฟิกประจำหน้า',
      'เตรียมไฟล์อาร์ตเวิร์กพร้อมส่งโรงพิมพ์',
    ],
    tools: ['ps', 'ai', 'ae', 'id'],
    palette: [
      { hex: '#C47ACC', name: 'Orchid Purple' },
      { hex: '#8FCC52', name: 'Meadow Green' },
      { hex: '#52BBCC', name: 'Lagoon Blue' },
      { hex: '#F7C64B', name: 'Sunshine Yellow' },
    ],
    media: [
      { kind: 'image', name: '06-16p-cover', alt: 'Stack of 16 Personalities books with a colorful rounded type cover' },
      { kind: 'image', name: '06-16p-spread-green', alt: 'Green book spread: a wizard character for the INFJ type' },
      { kind: 'image', name: '06-16p-spread-purple', alt: 'Purple book spread for the INTP type with DNA graphics' },
      { kind: 'image', name: '06-16p-spread-blue', alt: 'Blue book spread with a winter scene' },
      { kind: 'image', name: '06-16p-spread-yellow', alt: 'Yellow book spread: an adventurer character in a desert' },
      { kind: 'image', name: '06-16p-characters', alt: 'Line-up of 16 original characters, one per MBTI type' },
      { kind: 'image', name: '06-16p-all-spreads', alt: 'All sixteen book spreads, grouped by color family' },
    ],
  },
  {
    no: '07',
    slug: 'sybil-husky',
    spine: { label: 'Sybil Husky', bg: '#9D6BFF', ink: '#111111' },
    title: 'Sybil Husky',
    client: '[TODO] confirm client / project owner',
    description: [
      'Developed the visual identity and overall art direction.',
      'Designed six character tiers and collectible card visuals.',
      'Created fantasy-inspired environments and illustrations.',
      'Designed the landing page interface and supporting visual assets.',
    ],
    descriptionTh: [
      'พัฒนาอัตลักษณ์ภาพ (Visual Identity) และทิศทางศิลป์โดยรวม',
      'ออกแบบคาแรคเตอร์ 6 ระดับและการ์ด NFT สะสม',
      'วาดฉากและภาพประกอบโลกแฟนตาซีขั้วโลก',
      'ออกแบบหน้า Landing Page UI และกราฟิกประกอบเว็บไซต์',
    ],
    role: ['Visual Identity', 'Character Design', 'Illustration', 'Landing Page UI', 'NFT Card Design', 'Art Direction'],
    roleTh: ['อัตลักษณ์ภาพ', 'ออกแบบคาแรคเตอร์', 'ภาพประกอบ', 'Landing Page UI', 'ออกแบบการ์ด NFT', 'กำหนดทิศทางศิลป์'],
    tools: ['ps', 'ai', 'lr', 'figma', 'procreate'],
    media: [
      { kind: 'image', name: '07-sybil-logo', alt: 'Sybil Husky logo: a minimal husky head mark above the wordmark' },
      { kind: 'image', name: '07-sybil-environment', alt: 'Illustrated snowy mountain landscape with a castle under the northern lights' },
      { kind: 'image', name: '07-sybil-tiers', alt: 'Six husky character cards: Apprentice, Mage, Sorcerer, Supreme, Special, Super Special' },
      { kind: 'image', name: '07-sybil-landing', alt: 'Sybil Husky landing page UI shown on laptops and as a section overview' },
    ],
  },
];
