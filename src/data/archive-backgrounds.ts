export const backgrounds = [
  { id: 'graphite', code: 'A', name: 'Graphite', th: 'แผ่นรองสีกราไฟต์', color: '#242426' },
  { id: 'cutting', code: 'B', name: 'Cutting mat', th: 'แผ่นรองตัด', color: '#183F35' },
  { id: 'concrete', code: 'C', name: 'Concrete', th: 'ปูนสีเทาอุ่น', color: '#A8A49C' },
  { id: 'walnut', code: 'D', name: 'Walnut', th: 'ไม้วอลนัท', color: '#493126' },
  { id: 'burgundy', code: 'E', name: 'Burgundy leather', th: 'หนังแดงไวน์', color: '#491D26' },
  { id: 'blueprint', code: 'F', name: 'Blueprint', th: 'พิมพ์เขียว', color: '#173961' },
  { id: 'white', code: '', name: 'White', th: 'สีขาว', color: '#FFFFFF' },
  { id: 'black', code: '', name: 'Black', th: 'สีดำ', color: '#000000' },
] as const;

export type Background = (typeof backgrounds)[number]['id'] | 'auto';
export const defaultBackground: Background = 'black';

export function backgroundId(query: string | null, saved: string | null): Background {
  const value = query ?? saved;
  if (value === 'auto') return 'auto';
  return backgrounds.find(({ id }) => id === value)?.id ?? defaultBackground;
}

export function isSolid(id: Background) {
  return id === 'white' || id === 'black';
}
