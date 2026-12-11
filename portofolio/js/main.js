// Keyboard-accessible tabs keep the skill panel compact.
const skillTabs = [...document.querySelectorAll('[role="tab"]')];
function selectSkillTab(tab, moveFocus = false) {
  skillTabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
  if (moveFocus) tab.focus();
}
skillTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectSkillTab(tab));
  tab.addEventListener('keydown', event => {
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % skillTabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + skillTabs.length) % skillTabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = skillTabs.length - 1;
    if (nextIndex !== undefined) {
      event.preventDefault();
      selectSkillTab(skillTabs[nextIndex], true);
    }
  });
});

// A small image response, limited to precise pointers and normal motion settings.
const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.project-card').forEach(card => {
  const resetPreview = () => {
    card.style.setProperty('--preview-x', '0px');
    card.style.setProperty('--preview-y', '0px');
  };
  card.addEventListener('pointermove', event => {
    if (calmMotion.matches || event.pointerType !== 'mouse') return;
    const bounds = card.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - .5) * 10;
    const y = ((event.clientY - bounds.top) / bounds.height - .5) * 8;
    card.style.setProperty('--preview-x', `${x}px`);
    card.style.setProperty('--preview-y', `${y}px`);
  });
  card.addEventListener('pointerleave', resetPreview);
  calmMotion.addEventListener('change', resetPreview);
});

// Show which section is currently being read.
const navLinks = [...document.querySelectorAll('.header-inner nav a')];
if ('IntersectionObserver' in window && navLinks.length) {
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        if (link.getAttribute('href') === `#${entry.target.id}`) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }, { rootMargin: '-20% 0px -40% 0px', threshold: 0 });
  sections.forEach(section => { if (section) observer.observe(section); });
  const home = document.querySelector('#home');
  if (home) {
    new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) navLinks.forEach(link => link.removeAttribute('aria-current'));
    }, { threshold: .5 }).observe(home);
  }
}
