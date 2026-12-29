(() => {
  'use strict';

  const root = document.documentElement;
  const storageKey = 'ck-language-v2';
  const byId = id => document.getElementById(id);
  const buttons = Object.fromEntries(
    ['auto', 'zh', 'en'].map(key => [key, byId(key)]).filter(([, button]) => button)
  );
  const translations = [...document.querySelectorAll('[data-en]')]
    .map(element => ({ element, zh: element.textContent.trim(), en: element.dataset.en }));
  const attributes = [
    ['aria-label', 'ariaEn'],
    ['alt', 'altEn'],
    ['content', 'descriptionEn']
  ].flatMap(([attribute, key]) =>
    [...document.querySelectorAll('[data-' + key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + ']')]
      .map(element => ({ element, attribute, zh: element.getAttribute(attribute), en: element.dataset[key] }))
  );
  const dialog = byId('photo-dialog');
  const large = byId('large-photo');
  const caption = byId('photo-caption');
  const close = byId('close-photo');
  const photos = [...document.querySelectorAll('.photo-button')];

  let mode = 'auto';
  let language = 'zh';
  let selected = -1;
  let trigger = null;

  function browserLanguage() {
    const locales = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const locale of locales) {
      const primary = String(locale || '').toLowerCase().split(/[-_]/)[0];
      if (primary === 'zh') return 'zh';
      if (primary === 'en') return 'en';
    }
    return 'en';
  }

  function savedMode() {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved === 'zh' || saved === 'en' || saved === 'auto' ? saved : 'auto';
    } catch {
      return 'auto';
    }
  }

  function photoLabel(button) {
    return language === 'en' ? button.dataset.captionEn : button.dataset.captionZh;
  }

  function updatePhotoCaption() {
    if (selected < 0) return;
    caption.textContent = photoLabel(photos[selected]);
    large.alt = caption.textContent;
  }

  function applyLanguage(preference, persist = false) {
    mode = preference;
    language = mode === 'auto' ? browserLanguage() : mode;
    const english = language === 'en';
    root.lang = english ? 'en' : 'zh-CN';
    translations.forEach(({ element, zh, en }) => {
      element.textContent = english ? en : zh;
    });
    attributes.forEach(({ element, attribute, zh, en }) => {
      element.setAttribute(attribute, english ? en : zh);
    });
    photos.forEach(button => button.setAttribute('aria-label',
      (english ? 'View photo: ' : '查看照片：') + photoLabel(button)));
    document.title = english ? 'Chuankang Zhang | Academic Website' : '章传康｜个人学术主页';
    Object.entries(buttons).forEach(([key, button]) => {
      button.setAttribute('aria-pressed', String(key === mode));
      button.classList.toggle('current-language', key === language);
    });
    updatePhotoCaption();
    if (persist) {
      try { localStorage.setItem(storageKey, mode); } catch {}
    }
    queueUpdate();
  }

  Object.entries(buttons).forEach(([key, button]) =>
    button.addEventListener('click', () => applyLanguage(key, true)));
  window.addEventListener('languagechange', () => {
    if (mode === 'auto') applyLanguage('auto');
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) applyLanguage(savedMode());
  });

  function showPhoto(index) {
    selected = (index + photos.length) % photos.length;
    large.src = photos[selected].dataset.image;
    updatePhotoCaption();
  }

  function step(direction) {
    if (selected >= 0) showPhoto(selected + direction);
  }

  photos.forEach((button, index) => {
    button.addEventListener('click', () => {
      if (dialog.open) return;
      trigger = button;
      showPhoto(index);
      dialog.showModal();
      root.classList.add('viewer-open');
      close.focus();
    });
  });
  byId('prev-photo').addEventListener('click', () => step(-1));
  byId('next-photo').addEventListener('click', () => step(1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    root.classList.remove('viewer-open');
    large.removeAttribute('src');
    selected = -1;
    if (trigger) trigger.focus({ preventScroll: true });
    trigger = null;
  });

  const sections = [...document.querySelectorAll('.academic-content section')];
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const progress = byId('reading-progress');
  const header = document.querySelector('.site-header');
  let frame = 0;
  let activeId = '';

  function update() {
    frame = 0;
    const distance = root.scrollHeight - innerHeight;
    const fraction = distance > 0 ? Math.max(0, Math.min(1, scrollY / distance)) : 0;
    progress.style.transform = 'scaleX(' + fraction + ')';
    const threshold = header.getBoundingClientRect().bottom + 28;
    let active = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= threshold) active = section;
    }
    if (distance > 0 && scrollY >= distance - 2) active = sections.at(-1);
    if (active.id !== activeId) {
      activeId = active.id;
      links.forEach(link => {
        if (link.hash === '#' + activeId) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', queueUpdate, { passive: true });
  window.addEventListener('load', queueUpdate, { once: true });
  document.fonts?.ready.then(queueUpdate);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(queueUpdate);
    observer.observe(header);
    observer.observe(document.querySelector('.academic-content'));
  }

  applyLanguage(savedMode());
  document.querySelector('.language').hidden = false;

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12 });
    sections.forEach(section => observer.observe(section));
  }
})();
