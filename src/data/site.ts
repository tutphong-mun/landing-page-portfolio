// Profile content. Source of truth: Drive portfolio frames (port-beta-6).
// Notion Career Hub is supporting material only. Do not add claims that are
// not in those sources; mark unknowns with [TODO].

export const site = {
  url: 'https://tutphong.com',
  title: 'Tutphong Mungkalakul | Graphic & Visual Designer',
  description:
    'Selected creative projects by Tutphong "Pun" Mungkalakul, a Thai Graphic & Visual Designer working across key visuals, campaigns, motion, editorial, and web design.',
  lang: 'en',
};

export const profile = {
  fullName: 'Tutphong Mungkalakul',
  fullNameTh: 'ทัตพงศ์ มงคลกุล',
  nickname: 'Pun',
  nicknameTh: 'ปั้น',
  role: 'Graphic & Visual Designer',
  direction: 'growing into UI and web',
  availability: 'Open to work · Visual, Graphic & UI/Web roles',
  heroSummary:
    'Graphic, motion, and web design for festival stages, entertainment, and digital products. Past work includes S2O & K2O, MollageBKK / Netflix Thailand, and Binance TH.',
  // About text verbatim from Frame 1
  about: [
    "My name is Tutphong Mungkalakul, but you can call me Pun.",
    "I graduated with a degree in Fine and Applied Arts (Graphic Design) from Sripatum University. I'm passionate about visual communication especially in areas like infographics, motion graphics, and UX/UI design. I'm always eager to learn new tools and improve my skills to create better, smarter design solutions.",
  ],
  aboutTh: [
    'สวัสดีครับ ผมชื่อ ทัตพงศ์ มงคลกุล เรียกสั้น ๆ ว่า ปั้น นะครับ',
    'สำเร็จการศึกษาจากคณะศิลปกรรมศาสตร์ สาขาการออกแบบกราฟิก มหาวิทยาลัยศรีปทุม มีความหลงใหลในงานสื่อสารด้วยภาพ (Visual Communication) โดยเฉพาะสาย Infographic, Motion Graphics และการออกแบบ UX/UI พร้อมเรียนรู้เครื่องมือใหม่ ๆ และพัฒนาทักษะอยู่เสมอ เพื่อสร้างสรรค์งานออกแบบที่ฉลาดและตอบโจทย์ยิ่งขึ้น',
  ],
};

export const contact = {
  email: 'tutphong.mun@gmail.com',
  linkedin: { label: 'linkedin.com/in/tutphong', href: 'https://www.linkedin.com/in/tutphong/' },
  behance: { label: 'behance.net/tutphong', href: 'https://www.behance.net/gallery/212437889/PORTFOLIO-2026' },
  github: { label: 'github.com/tutphong-mun', href: 'https://github.com/tutphong-mun' },
  // Phone is intentionally not published. Pun must approve before adding it.
};

export interface Job {
  period: string;
  title: string;
  company: string;
  summary: string;
  summaryTh: string;
}

// Frame 2. Enter to Start summary lightly rewritten from first person to
// match the others (same facts, nothing added), approved by Pun.
export const experience: Job[] = [
  {
    period: 'Dec 2025 – Sep 2026',
    title: 'Graphic Designer',
    company: 'S2O Festival',
    summary:
      'Designed key visuals, festival branding, and merchandise for S2O and K2O Songkran Music Festival across digital, print, and venue touchpoints.',
    summaryTh:
      'ออกแบบ Key Visual ระบบภาพลักษณ์เทศกาล และ Merchandise สำหรับงาน S2O และ K2O Songkran Music Festival ทั้งสื่อดิจิทัล สิ่งพิมพ์ และชิ้นงานหน้างานจริง',
  },
  {
    period: 'Jan – Apr 2025',
    title: 'Freelance Graphic Designer',
    company: 'MollageBKK',
    summary:
      'Designed key artwork and YouTube thumbnails for MollageBKK, a production house working on film, ad, and branded content for clients like Netflix Thailand.',
    summaryTh:
      'ออกแบบ Artwork และ YouTube Thumbnail ให้กับ MollageBKK โปรดักชันเฮาส์ที่ทำภาพยนตร์ โฆษณา และคอนเทนต์ให้ลูกค้าอย่าง Netflix Thailand',
  },
  {
    period: 'Mar – Aug 2024',
    title: 'Outsource Graphic Designer',
    company: 'Binance TH',
    summary:
      "Designed campaign visuals and social assets for Thailand's cryptocurrency exchange, working closely with the marketing team on promo launches.",
    summaryTh:
      'ออกแบบภาพแคมเปญและชิ้นงานโซเชียลมีเดียให้ Binance TH ร่วมงานใกล้ชิดกับทีมการตลาดในแคมเปญโปรโมตต่าง ๆ',
  },
  {
    period: '2022 – 2024',
    title: 'Visual & Graphic Designer',
    company: 'Enter to Start Co., Ltd.',
    summary:
      'Designed social posts, event visuals, and video assets, including editorial collages, infographics, posters, banners, and motion graphics.',
    summaryTh:
      'ออกแบบชิ้นงานกราฟิกสำหรับโซเชียลมีเดีย อีเวนต์ และวิดีโอ ทั้งภาพคอลลาจ Infographic โปสเตอร์ แบนเนอร์ และ Motion Graphics',
  },
];

export const education = [
  {
    period: '2020 – 2022',
    school: 'Sripatum University',
    program: 'Fine and Applied Arts (Graphic Design)',
  },
  {
    period: '2015 – 2020',
    school: 'Viboon Business Administration Technological College Ramindra (VBAC)',
    program: 'Computer Graphic',
  },
];

// Skills: from the Resume (Notion, supporting source). Tools: Frame 2.
export const skills = [
  'Branding',
  'Key Visual Design',
  'Visual Identity',
  'Campaign Design',
  'Motion Graphics',
  'Social Media Design',
  'UI Design',
];

export type ToolId = 'ps' | 'ai' | 'ae' | 'pr' | 'lr' | 'id' | 'blender' | 'figma' | 'procreate';

export const tools: Record<ToolId, { abbr: string; name: string }> = {
  ps: { abbr: 'Ps', name: 'Photoshop' },
  ai: { abbr: 'Ai', name: 'Illustrator' },
  ae: { abbr: 'Ae', name: 'After Effects' },
  pr: { abbr: 'Pr', name: 'Premiere Pro' },
  lr: { abbr: 'Lr', name: 'Lightroom' },
  id: { abbr: 'Id', name: 'InDesign' },
  blender: { abbr: 'Bl', name: 'Blender' },
  figma: { abbr: 'Fg', name: 'Figma' },
  procreate: { abbr: 'Pc', name: 'Procreate' },
};

export const profileTools: ToolId[] = ['ps', 'ai', 'ae', 'pr', 'lr', 'blender', 'figma'];
