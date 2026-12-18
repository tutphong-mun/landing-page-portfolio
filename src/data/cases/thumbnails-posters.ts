import type { CaseStudy } from '../caseStudies';

export default {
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
} satisfies CaseStudy;
