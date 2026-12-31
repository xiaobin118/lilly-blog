import { getCollection, type CollectionEntry } from 'astro:content';

export const categoryNames: Record<string, string> = {
  'machine-learning': 'Machine Learning',
  cpp: 'C++',
  engineering: 'Engineering',
  ai: 'AI',
};

export type Post = CollectionEntry<'posts'> & { category: string; slug: string };

export async function getPosts(): Promise<Post[]> {
  const seen = new Set<string>();
  const posts = await getCollection('posts');
  return posts.map((post) => {
    const [category, slug] = post.id.split('/');
    if (seen.has(slug)) throw new Error('Duplicate post URL: /post/' + slug);
    seen.add(slug);
    return { ...post, category, slug };
  }).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
