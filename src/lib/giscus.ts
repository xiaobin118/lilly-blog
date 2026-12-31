export const repo = 'xiaobin118/lilly-blog';
export const repoId = 'R_kgDOTwn-bQ';

// Resolve once during the Pages build. A missing integration must not block publishing.
async function resolveCategory(): Promise<string | undefined> {
  if (import.meta.env.PUBLIC_GISCUS_CATEGORY_ID) return import.meta.env.PUBLIC_GISCUS_CATEGORY_ID;
  if (!import.meta.env.GITHUB_ACTIONS) return;
  try {
    const response = await fetch('https://giscus.app/api/discussions/categories?repo=' + repo, {
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    const category = data.categories.find((c: { name: string }) => c.name === 'Announcements');
    if (data.repositoryId !== repoId || !category?.id) throw new Error('Check repository and Announcements category');
    return category.id;
  } catch (error) {
    console.warn('Giscus unavailable, using GitHub Issues instead.', error);
  }
}

export const categoryId = resolveCategory();
