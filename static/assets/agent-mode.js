(() => {
  const dialog = document.querySelector('.agent-view');
  const open = document.querySelector('[data-open-agent]');
  const copy = dialog.querySelector('.agent-copy');
  const markdown = dialog.querySelector('pre');
  let resetCopyLabel;

  document.querySelector('[data-human-switch]').hidden = false;
  open.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('[data-close-agent]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => open.focus({ preventScroll: true }));

  copy.addEventListener('click', async () => {
    clearTimeout(resetCopyLabel);
    try {
      await navigator.clipboard.writeText(markdown.textContent);
      copy.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(markdown);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Selected · copy manually';
    }
    resetCopyLabel = setTimeout(() => { copy.textContent = 'Copy Markdown'; }, 1800);
  });
})();
