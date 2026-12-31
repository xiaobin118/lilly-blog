import { readFileSync, writeFileSync } from 'node:fs';

const site = new URL('https://xiaobin118.github.io/lilly-blog/');

// Use both sides of a rename (git diff --no-renames), including deleted files.
function changedUrls(files) {
  const paths = new Set();
  for (const file of files.split(/\r?\n/)) {
    const post = file.match(/^src\/content\/posts\/[a-z0-9-]+\/([a-z0-9-]+)(\.md|\/.+)$/);
    if (post) {
      paths.add(`post/${post[1]}/`);
      if (post[2] === '.md') paths.add('').add('blog/');
    }
    if (file === 'src/pages/index.astro') paths.add('');
    if (file === 'src/pages/blog.astro') paths.add('blog/');
    if (file === 'src/pages/about.astro') paths.add('about/');
    if (file === 'src/pages/projects.astro') paths.add('projects/');
    if (file === 'src/projects.json') paths.add('').add('projects/').add('about/');
  }
  return Array.from(paths, path => new URL(path, site).href);
}

export async function indexNow(key, files, request = fetch) {
  if (!key) return;
  if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) throw new Error('Invalid INDEXNOW_KEY');
  if (files === null) {
    writeFileSync(`dist/${key}.txt`, key);
    return;
  }
  const urlList = changedUrls(files);
  if (!urlList.length) return;

  // A key in this project's subdirectory only covers URLs under /lilly-blog/.
  const keyLocation = new URL(key + '.txt', site).href;
  const options = { redirect: 'error', signal: AbortSignal.timeout(15000) };
  const proof = await request(keyLocation, options);
  if (!proof.ok || (await proof.text()).trim() !== key) {
    throw new Error('IndexNow key is not available on the published site');
  }
  const response = await request('https://api.indexnow.org/indexnow', {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ host: site.host, key, keyLocation, urlList }),
  });
  if (![200, 202].includes(response.status)) throw new Error(`IndexNow HTTP ${response.status}`);
  return { count: urlList.length, status: response.status };
}

if (import.meta.main && process.env.INDEXNOW_KEY) {
  const files = process.argv[2] === '--prepare' ? null : readFileSync(0, 'utf8');
  const result = await indexNow(process.env.INDEXNOW_KEY, files);
  if (result) console.log(`IndexNow received ${result.count} URLs (HTTP ${result.status}).`);
}
