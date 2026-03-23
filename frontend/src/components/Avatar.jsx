const COLORS = {
  a: '#FF5630', b: '#FF7452', c: '#FF8F73', d: '#FFAB00', e: '#FFD740',
  f: '#36B37E', g: '#00B8D9', h: '#0065FF', i: '#6554C0', j: '#8777D9',
  k: '#FF5630', l: '#00C7E6', m: '#36B37E', n: '#0052CC', o: '#FF991F',
  p: '#403294', q: '#00875A', r: '#C80000', s: '#006644', t: '#0747A6',
  u: '#8912A3', v: '#00A3BF', w: '#FF6347', x: '#6B778C', y: '#DE350B',
  z: '#505F79',
};

export default function Avatar({ name = '', size = 'md' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  const colorKey = (name[0] || 'a').toLowerCase();
  const bg = COLORS[colorKey] || '#0052CC';

  return (
    <div
      className={`avatar avatar-${size} avatar-${colorKey}`}
      style={{ backgroundColor: bg }}
      title={name}
    >
      {initials}
    </div>
  );
}
