import { compileBook, type Chapter } from '../lib/passport3d/book-model';

// Reorder chapters or prints here. Book covers, page numbers, reader order
// and mobile pages follow this list. See PASSPORT-EDITING.md for recipes.
export const chapters: Chapter[] = [
  'profile',
  {
    kind: 'gallery', id: 'work',
    cards: [
      { slug: 'k2o', caption: ['Key visual & artist posters', 'ภาพหลักและโปสเตอร์ศิลปิน'],
        images: [['01-k2o-bg-wide-800', 0.51]] },
      { slug: 'startup-standup', caption: ['Event identity & motion', 'อัตลักษณ์งานและโมชันกราฟิก'],
        images: [['02-standup-banner-wide-800', 0.5, 0.39]] },
      { slug: 'thumbnails-posters', caption: ['Netflix Thailand · Key art', 'Netflix Thailand · ภาพโปรโมต'],
        images: [['03-thumbs-netflix-snow-800', 0.5, 0.57]] },
      { slug: 'visual-content', caption: ['Editorial collage', 'ภาพคอลลาจประกอบบทความ'],
        images: [['04-content-luck-800', 0.48], ['04-content-tree-of-alpha-800', 0.49]] },
      { slug: 'infographic', caption: ['Data visualization', 'ออกแบบภาพสื่อสารข้อมูล'],
        images: [['05-info-ev-sales-800', 0.5, 0], ['05-info-skills-800', 0.5, 0]] },
      { slug: '16-personalities', caption: ['Illustration & editorial design', 'ภาพประกอบและออกแบบหนังสือ'],
        images: [['06-16p-cover-banner-800', 0.5, 0.52]] },
      { slug: 'sybil-husky', caption: ['Visual identity · Character design · UI', 'อัตลักษณ์ภาพ · ออกแบบตัวละคร · UI'],
        images: [['07-sybil-char-supreme', 0.5, 0.34]] },
    ],
  },
  'experience',
  'skills',
  'contact',
];

export const book = compileBook(chapters);
