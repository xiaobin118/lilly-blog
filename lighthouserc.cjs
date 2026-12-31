const base = 'http://127.0.0.1:4398/lilly-blog/';

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npm run preview -- --host 127.0.0.1 --port 4398',
      startServerReadyPattern: '127\\.0\\.0\\.1:4398',
      url: ['', 'blog/', 'post/rabbitmq/'].map(path => base + path),
      numberOfRuns: 1,
      settings: { onlyCategories: ['performance', 'accessibility', 'seo'] },
    },
    assert: {
      assertions: {
        'http-status-code': 'error',
        'document-title': 'error',
        'categories:performance': ['warn', { minScore: 0.8 }],
        'categories:accessibility': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
      },
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/reports' },
  },
};
