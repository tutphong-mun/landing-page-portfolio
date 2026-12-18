import type { CaseStudy } from '../caseStudies';

export default {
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
} satisfies CaseStudy;
