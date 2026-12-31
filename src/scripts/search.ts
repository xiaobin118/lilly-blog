type Hit = {
  url: string;
  meta: { title: string };
  excerpt: string;
};

interface Pagefind {
  options(config: { baseUrl: string; excerptLength: number }): Promise<void>;
  search(query: string): Promise<{ results: { data(): Promise<Hit> }[] }>;
}

// Pagefind generates the module after Astro builds the static pages.
async function loadIndex(): Promise<Pagefind> {
  const baseUrl = import.meta.env.BASE_URL;
  const src = baseUrl + 'pagefind/pagefind.js';
  const index = await import(/* @vite-ignore */ src);
  await index.options({ baseUrl, excerptLength: 28 });
  return index;
}

let index: Promise<Pagefind> | undefined;

// null indicates unavailable full-text search, distinct from zero matches.
export async function searchPosts(query: string, limit?: number) {
  if (import.meta.env.DEV) return null;
  try {
    const engine = await (index ??= loadIndex());
    const { results } = await engine.search(query);
    return await Promise.all(results.slice(0, limit).map(result => result.data()));
  } catch {
    index = undefined;
    return null;
  }
}
