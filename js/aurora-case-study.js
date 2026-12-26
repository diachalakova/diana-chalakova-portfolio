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
      if (selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', updateSection, { passive:true });
  window.addEventListener('resize', updateSection);
  updateSection();
})();

// Once a preview is fully visible, route vertical scrolling through its content.
// Pause at entry and exit before handing scrolling between the page and preview.
(() => {
  const previews = [...document.querySelectorAll('.phone-scroll, .reflection-scroll')]
    .map(content => ({ content, frame:content.closest('.phone-preview, .reflection-screen') || content }));
  const control = target => target instanceof Element && target.closest('input, textarea, select, button, a, [contenteditable="true"], #au-graph');

  const transitionPause = 450;
  let session = null;

  const viewportTop = () => document.querySelector('.aurora-header').getBoundingClientRect().bottom;
  const viewportBottom = () => Math.min(window.innerHeight, document.querySelector('.cs-side').getBoundingClientRect().top);

  function bounds(preview) {
    const rect = preview.frame.getBoundingClientRect();
    const gallery = preview.frame.closest('.reflection-frames');
    if (gallery) {
      const clip = gallery.getBoundingClientRect();
      if (rect.left < clip.left - 2 || rect.right > clip.right + 2) return null;
    }
    // Leave normal scrolling available when a screen cannot fit in the viewport.
    if (!rect.width || rect.height > viewportBottom() - viewportTop() - 16 || rect.left < -2 || rect.right > window.innerWidth + 2) return null;
    return rect;
  }

  function route(delta) {
    if (!delta) return false;
    const direction = Math.sign(delta);
    const now = performance.now();
    if (session) {
      const rect = bounds(session.preview);
      if (!rect || rect.top < viewportTop() + 6 || rect.bottom > viewportBottom() - 6 || session.direction !== direction) {
        session = null;
      } else if (now < session.resumeAt) {
        return true;
      } else if (session.stage === 'exit') {
        session = null;
        return false;
      }
    }
    const candidates = [];
    for (const preview of previews) {
      const max = preview.content.scrollHeight - preview.content.clientHeight;
      const remaining = delta > 0 ? max - preview.content.scrollTop : preview.content.scrollTop;
      if (max <= 1 || remaining <= 1) continue;
      const rect = bounds(preview);
      if (!rect) continue;
      let approach = 0;
      if (rect.top >= viewportTop() + 8 && rect.bottom <= viewportBottom() - 8) {
        approach = 0;
      } else if (delta > 0 && rect.bottom > viewportBottom() - 8) {
        approach = rect.bottom - (viewportBottom() - 8);
        if (rect.top - approach < viewportTop() + 8 || approach > delta) continue;
      } else if (delta < 0 && rect.top < viewportTop() + 8) {
        approach = rect.top - (viewportTop() + 8);
        if (rect.bottom - approach > viewportBottom() - 8 || approach < delta) continue;
      } else continue;
      candidates.push({ ...preview, approach, remaining });
    }
    candidates.sort((a,b) => Math.abs(a.approach) - Math.abs(b.approach));
    const active = candidates[0];
    if (!active) {
      session = null;
      return false;
    }
    if (!session || session.preview.content !== active.content) {
      if (active.approach) window.scrollBy({ top:active.approach, behavior:'instant' });
      session = { preview:active, direction, stage:'entry', resumeAt:now + transitionPause };
      return true;
    }
    session.stage = 'scroll';
    const movement = delta - active.approach;
    const consumed = Math.sign(movement) * Math.min(Math.abs(movement), active.remaining);
    active.content.scrollTop += consumed;
    if (Math.abs(consumed) >= active.remaining - 1) {
      session.stage = 'exit';
      session.resumeAt = now + transitionPause;
    }
    return true;
  }

  window.addEventListener('wheel', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || control(event.target)) return;
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    if (route(event.deltaY * scale)) event.preventDefault();
  }, { passive:false });

  let touch = null;
  window.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 && !control(event.target)
      ? { x:event.touches[0].clientX, y:event.touches[0].clientY } : null;
  }, { passive:true });
  window.addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1 || event.defaultPrevented) return;
    const point = event.touches[0];
    const dy = touch.y - point.clientY;
    const dx = touch.x - point.clientX;
    touch = { x:point.clientX, y:point.clientY };
    if (Math.abs(dy) >= Math.abs(dx) && route(dy) && event.cancelable) event.preventDefault();
  }, { passive:false });
  window.addEventListener('touchend', () => { touch = null; }, { passive:true });
  window.addEventListener('touchcancel', () => { touch = null; }, { passive:true });

  window.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || control(event.target)) return;
    const steps = { ArrowDown:40, ArrowUp:-40, PageDown:window.innerHeight * .8, PageUp:-window.innerHeight * .8, ' ':window.innerHeight * .8 * (event.shiftKey ? -1 : 1) };
    if (steps[event.key] && route(steps[event.key])) event.preventDefault();
  });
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
