import type { CaseStudy } from '../caseStudies';

export default {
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
} satisfies CaseStudy;
