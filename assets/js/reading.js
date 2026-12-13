/* Progressive navigation: preserve rendered headings and their existing URLs. */
(function () {
  const toc = document.querySelector('.post-toc');
  const headings = Array.from(document.querySelectorAll('.post-content h2[id], .post-content h3[id]'));
  if (!toc || headings.length < 2) return;
  const list = toc.querySelector('ol');
  headings.forEach(function (heading) {
    const item = document.createElement('li');
    if (heading.tagName === 'H3') item.className = 'toc-subheading';
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(heading.id);
    link.textContent = heading.textContent;
    link.addEventListener('click', function () {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    });
    item.append(link);
    list.append(item);
  });
  toc.hidden = false;
})();
