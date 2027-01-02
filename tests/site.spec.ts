import { expect, test } from '@playwright/test';

test('Ctrl+K searches Chinese article text and opens a result by keyboard', async ({ page }) => {
  await page.goto('./');
  await page.keyboard.press('Control+k');
  await page.locator('#cmd-input').fill('路由键');
  const results = page.locator('#cmd-results [role=option]');
  await expect(results.first()).toHaveAttribute('href', /\/lilly-blog\/post\/rabbitmq\//);
  await expect(results.first().locator('mark').first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/lilly-blog\/post\/rabbitmq\//);
  await expect(page.locator('article h1')).toContainText(/rabbitmq/i);
  await expect(page.locator('.toc')).toHaveJSProperty('open', true);
});

test('full-text queries survive reload and combine with category filters', async ({ page }) => {
  await page.goto('blog/');
  await page.locator('#blog-search').fill('梯度消失');
  await expect(page.locator('#search-status')).toBeHidden();
  const cnn = page.locator('[data-post] a[href$="/post/cnn/"]');
  await expect(cnn).toBeVisible();
  await page.locator('.categories label:has(input[value=cpp]) span').click();
  await expect(cnn).toBeHidden();
  await page.reload();
  await expect(page.locator('#search-status')).toBeHidden();
  await expect(page.locator('#blog-search')).toHaveValue('梯度消失');
  await expect(page.locator('input[value=cpp]')).toBeChecked();
  await page.locator('button[type=reset]').click();
  await expect(cnn).toBeVisible();
  await expect(page).toHaveURL(/\/lilly-blog\/blog\/$/);
});

test('legacy links, theme, guestbook and narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('tags/rabbitmq/');
  await expect(page.locator('#comments')).toBeAttached();
  await expect(page.locator('.toc')).toHaveJSProperty('open', false);
  await page.locator('.toc summary').click();
  await expect(page.locator('.toc-link').first()).toBeVisible();
  await page.locator('#theme-toggle').click();
  await page.locator('.site-nav a[href$="/about/"]').click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.locator('a[href="#guestbook"]').click();
  await expect(page.locator('#guestbook')).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('metadata search still works when the full-text index is unavailable', async ({ page }) => {
  await page.route('**/pagefind/**', route => route.abort());
  await page.goto('blog/?q=rabbitmq');
  await expect(page.locator('#search-status')).toContainText('全文索引暂不可用');
  await expect(page.locator('[data-post] a[href$="/post/rabbitmq/"]')).toBeVisible();
  await expect(page.locator('[data-post] a[href$="/post/cnn/"]')).toBeHidden();
});

test('motion follows system preferences and does not shift navigation', async ({ page }) => {
  await page.goto('./');
  const nav = page.locator('.nav-link').nth(1);
  const search = page.locator('#cmd-palette');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  await page.keyboard.press('Control+k');
  await expect(search).toHaveCSS('animation-name', 'none');
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const before = await nav.boundingBox();
  await nav.hover();
  await expect.poll(() => nav.locator('span').evaluate(el => getComputedStyle(el).transform))
    .toBe('matrix(1, 0, 0, 1, 0, 0)');
  expect(await nav.boundingBox()).toEqual(before);
  await page.keyboard.press('Control+k');
  await expect(search).toHaveCSS('animation-name', 'arrive');
  await expect(page.locator('#cmd-input')).toBeFocused();
  await page.keyboard.press('Escape');
  await page.locator('#next-art').click();
  await expect(page.locator('#next-art')).toBeEnabled();
  await expect(page.locator('.artwork img')).toHaveCount(1);
  await expect(page.locator('#next-art small')).toHaveText('02 / 03');
});

test('cross-page fades respect motion preferences on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    window.addEventListener('pagereveal', event => {
      const transition = (event as PageRevealEvent).viewTransition;
      if (!transition) {
        document.documentElement.dataset.transition = 'off';
        return;
      }
      transition.ready.then(() => transition.finished).then(() => {
        document.documentElement.dataset.transition = 'finished';
      });
    });
  });
  await page.goto('./');
  await page.locator('.nav-link[href$="/blog/"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-transition', 'off');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const route of ['projects', 'about']) {
    await page.locator(`.nav-link[href$="/${route}/"]`).click();
    await expect(page.locator('html')).toHaveAttribute('data-transition', 'finished');
  }
});

test('Projects navigation, preview and legacy About links', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('navigation').getByText('Projects').click();
  await expect(page.locator('.nav-link[aria-current="page"]')).toHaveText('Projects');
  await expect(page.locator('h1')).toHaveText('Projects.');
  await page.locator('.project-preview').first().click();
  await expect(page.locator('.image-view')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.goto('about/#projects');
  await expect(page).toHaveURL(/\/projects\/$/);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('about/#Teacher');
  await expect(page).toHaveURL(/\/projects\/#Teacher$/);
  await expect(page.locator('#Teacher')).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
