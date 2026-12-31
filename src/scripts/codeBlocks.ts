async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      if (!document.execCommand('copy')) throw new Error('Copy failed');
    } finally {
      ta.remove();
    }
  }
}

// Keep the label and copy button outside the horizontally scrolling pre.
export function initCodeBlocks() {
  document.querySelectorAll<HTMLElement>('pre.astro-code').forEach((pre) => {
    pre.classList.add('code-enhanced');

    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    pre.replaceWith(wrapper);
    wrapper.appendChild(pre);

    const code = pre.querySelector('code');
    const lang = pre.getAttribute('data-language');
    if (lang) {
      const label = document.createElement('span');
      label.className = 'code-lang';
      label.textContent = lang;
      wrapper.appendChild(label);
    }
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-copy';
    copyBtn.setAttribute('aria-label', 'Copy code');
    copyBtn.textContent = 'Copy';
    copyBtn.addEventListener('click', async () => {
      const lines = code
        ? [...code.querySelectorAll('.line')].map((l) => l.textContent).join('\n')
        : '';
      if (!lines) return;
      try {
        await copyText(lines);
        copyBtn.textContent = 'Copied';
      } catch {
        copyBtn.textContent = 'Copy failed';
      }
      setTimeout(() => (copyBtn.textContent = 'Copy'), 1500);
    });
    wrapper.appendChild(copyBtn);
  });
}
