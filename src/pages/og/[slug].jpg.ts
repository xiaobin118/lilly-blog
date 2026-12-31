import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { categoryNames, getPosts } from '../../lib/content';

const paintings: Record<string, string> = {
  'machine-learning': 'notes/普维尔悬崖漫步.webp',
  ai: 'home/woman_with_a_parasol_-_madame_monet_and_her_son_1983.1.29.webp',
  engineering: 'projects/3-莫奈-日出印象.webp',
  cpp: 'home/153-莫奈- Bend in the Epte River near Giverny.webp',
};

export async function getStaticPaths() {
  return (await getPosts()).map(({ slug, data, category }) => ({
    params: { slug },
    props: { title: data.title, date: data.date.toISOString().slice(0, 10), category },
  }));
}

// Pango wraps CJK and Latin text using local fonts. Never interpret titles as markup.
function label(value: string, font: string, width = 720) {
  const escaped = value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const text = `<span foreground="#15382f">${escaped}</span>`;
  return sharp({ text: { text, font, width, rgba: true, wrap: 'word-char', spacing: 10 } }).png().toBuffer();
}

const wash = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <linearGradient id="wash" x2="100%" y2="15%">
    <stop stop-color="#fffaf1" stop-opacity=".99"/>
    <stop offset=".56" stop-color="#fffaf1" stop-opacity=".89"/>
    <stop offset=".88" stop-color="#fffaf1" stop-opacity="0"/>
  </linearGradient>
  <rect width="1200" height="630" fill="url(#wash)"/>
  <path d="M72 486H640" stroke="#15382f" stroke-opacity=".55"/>
</svg>`);

export const GET: APIRoute = async ({ props }) => {
  const { title, date, category } = props;
  const font = 'Noto Sans CJK SC, Microsoft YaHei, PingFang SC, sans-serif';
  const headline = await label(title, font + ' Bold 60');
  const { data, info } = await sharp(headline)
    .resize(720, 240, { fit: 'inside', withoutEnlargement: true })
    .png().toBuffer({ resolveWithObject: true });
  const image = await sharp('public/image/' + (paintings[category] ?? paintings.cpp))
    .resize(1200, 630, { position: category === 'ai' ? 'north' : 'center' })
    .composite([
      { input: wash },
      { input: await label('Lilly.', 'serif Italic 74'), top: 60, left: 72 },
      { input: data, left: 72, top: 315 - Math.floor(info.height / 2) },
      { input: await label(`${categoryNames[category] ?? category}   ·   ${date}`, font + ' 28'), top: 526, left: 72 },
    ])
    .jpeg({ quality: 86 }).toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
