(() => {
  const links = [...document.querySelectorAll('.cs-nav a[data-spy]')];
  const sections = links.map(link => document.querySelector(link.hash));
  function updateSection() {
    const probe = window.scrollY + window.innerHeight * .3;
    let active = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top + window.scrollY <= probe) active = section;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) active = sections.at(-1);
    for (const link of links) {
      const selected = link.hash === '#' + active.id;
      link.classList.toggle('active', selected);
      if (selected) {
        if (!link.hasAttribute('aria-current')) {
          const nav = link.parentElement;
          const rect = link.getBoundingClientRect();
          const bounds = nav.getBoundingClientRect();
          if (rect.left < bounds.left || rect.right > bounds.right) {
            nav.scrollLeft += rect.left - bounds.left - (bounds.width - rect.width) / 2;
          }
        }
        link.setAttribute('aria-current', 'location');
      }
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', updateSection, { passive:true });
  window.addEventListener('resize', updateSection);
  updateSection();
})();

// Lift the fixed navigation as the contact footer enters the viewport.
(() => {
  const footer = document.querySelector('.portfolio-footer--project');
  const rail = document.querySelector('.cs-side');
  if (!footer || !rail) return;
  const updateFooter = () => {
    const reveal = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
    rail.style.setProperty('--footer-reveal', `${reveal}px`);
  };
  window.addEventListener('scroll', updateFooter, { passive:true });
  window.addEventListener('resize', updateFooter);
  new ResizeObserver(updateFooter).observe(document.body);
  updateFooter();
})();
