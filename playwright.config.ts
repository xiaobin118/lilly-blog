import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4397/lilly-blog/';
export default defineConfig({
  testDir: './tests',
  use: { baseURL, channel: process.env.PW_CHANNEL, reducedMotion: 'reduce' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4397',
    url: baseURL,
    reuseExistingServer: false,
  },
});
