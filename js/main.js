(() => {
  const translations = window.translations;
  const buttons = document.querySelectorAll('[data-lang]');
  const metaDescription = document.querySelector('meta[name="description"]');
  const cvDownload = document.querySelector('.cv-download');
  let cvCheck = 0;

  function setLanguage(language) {
    const lang = translations[language] ? language : 'en';
    const copy = translations[lang];
    document.documentElement.lang = lang;
    document.title = copy.title;
    metaDescription.content = copy.description;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = copy[element.dataset.i18n];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      element.setAttribute('aria-label', copy[element.dataset.i18nAria]);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach((element) => {
      element.alt = copy[element.dataset.i18nAlt];
    });
    const cvFile = copy.cvFile;
    const check = ++cvCheck;
    cvDownload.hidden = true;
    cvDownload.href = `assets/cv/${cvFile}`;
    cvDownload.download = cvFile;
    fetch(cvDownload.href, { method: 'HEAD' }).then((response) => {
      if (check === cvCheck && response.ok && (response.headers.get('content-type') || '').toLowerCase().includes('pdf')) {
        cvDownload.hidden = false;
      }
    }).catch(() => {});
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
    try { localStorage.setItem('portfolio-language', lang); } catch (_) { /* Storage may be unavailable. */ }
  }

  let savedLanguage = 'en';
  try { savedLanguage = localStorage.getItem('portfolio-language') || 'en'; } catch (_) { /* Use English. */ }
  setLanguage(savedLanguage);
  buttons.forEach((button) => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
  document.getElementById('year').textContent = new Date().getFullYear();

  const navLinks = [...document.querySelectorAll('.section-nav a[href^="#"]')];
  const sections = navLinks.map((link) => document.querySelector(link.getAttribute('href')));
  const scrollContainer = document.scrollingElement || document.documentElement;

  function setActiveSection(section) {
    navLinks.forEach((link, index) => {
      if (sections[index] === section) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function isAtPageEnd() {
    return scrollContainer.scrollTop + scrollContainer.clientHeight >= scrollContainer.scrollHeight - 4;
  }

  function updateActiveSection() {
    const marker = window.innerHeight * 0.35;
    const active = isAtPageEnd()
      ? sections[sections.length - 1]
      : [...sections].reverse().find((section) => section.getBoundingClientRect().top <= marker) || sections[0];
    setActiveSection(active);
  }

  navLinks.forEach((link, index) => {
    link.addEventListener('click', () => setActiveSection(sections[index]));
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(updateActiveSection, {
      rootMargin: '-20% 0px -55% 0px'
    });
    sections.forEach((section) => observer.observe(section));
    let wasAtPageEnd = isAtPageEnd();
    window.addEventListener('scroll', () => {
      const atPageEnd = isAtPageEnd();
      if (atPageEnd !== wasAtPageEnd) {
        wasAtPageEnd = atPageEnd;
        updateActiveSection();
      }
    }, { passive: true });
  } else {
    window.addEventListener('scroll', updateActiveSection, { passive: true });
  }
  window.addEventListener('resize', updateActiveSection);
  updateActiveSection();

  const profilePhoto = document.querySelector('.profile-photo');
  profilePhoto.addEventListener('load', () => {
    profilePhoto.hidden = false;
    profilePhoto.parentElement.classList.add('has-photo');
    updateActiveSection();
  });
  profilePhoto.src = 'assets/images/profile.webp';
})();
