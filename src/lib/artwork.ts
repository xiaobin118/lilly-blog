const base = import.meta.env.BASE_URL;

// Original paintings remain available for the full-screen viewer.
export function artSrcset(file: string): string | undefined {
  const key = file.split('/').pop()!.split(/[ ._-]/)[0];
  if (['153', 'woman', '353', '3'].includes(key)) {
    return `${base}preview/${key}-960.webp 960w, ${base}image/${encodeURI(file)} 1600w`;
  }
  if (['350', '352', '普维尔悬崖漫步', '希露菲'].includes(key)) {
    return `${base}preview/${key}-960.webp 960w, ${base}preview/${key}-1600.webp 1600w`;
  }
}
