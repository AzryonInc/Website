(() => {
  // Old bookmarks load the same file. Show its canonical path without reloading.
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && /^https?:$/.test(location.protocol) && location.pathname.endsWith('.html')) {
    const path = new URL(canonical.href).pathname;
    const legacyPath = path.endsWith('/') ? path + 'index.html' : path + '.html';
    if (location.pathname === legacyPath) {
      history.replaceState(history.state, '', path + location.search + location.hash);
    }
  }

  const siteHeader = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-button');
  const navigation = document.querySelector('.nav-links');

  if (!siteHeader || !menuButton || !navigation) return;

  const mobileLayout = window.matchMedia('(max-width: 840px), (hover: none) and (pointer: coarse)');
  const groups = [...navigation.querySelectorAll('.nav-group')];
  const si = navigation.querySelector('.nav-si');
  const toggle = si.querySelector('.si-toggle');
  const siLink = si.querySelector('.si-site');
  let leaveTimer;

  function setOpen(group, open) {
    if (group === si) {
      si.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    } else {
      group.open = open;
    }
  }

  function closeDropdowns(except) {
    clearTimeout(leaveTimer);
    for (const group of groups) {
      if (group !== except) setOpen(group, false);
    }
  }

  function expand(group) {
    closeDropdowns(group);
    setOpen(group, true);
  }

  function isHover(event) {
    return event.pointerType === 'mouse' && !mobileLayout.matches;
  }

  for (const group of groups) {
    const label = group.querySelector('.nav-label');
    const panel = group.querySelector('.nav-panel');

    group.addEventListener('pointerenter', event => {
      clearTimeout(leaveTimer);
      if (group !== si && isHover(event)) expand(group);
    });
    group.addEventListener('pointerleave', event => {
      if (isHover(event) && !panel.querySelector(':focus-visible')) {
        leaveTimer = setTimeout(() => setOpen(group, false), 150);
      }
    });

    if (group !== si) {
      label.addEventListener('click', event => {
        closeDropdowns(group);
        if (group.open && isHover(event)) event.preventDefault();
      });
    }

    group.addEventListener('keydown', event => {
      if (event.key === 'Escape' && group.matches('[open],.is-open')) {
        event.preventDefault();
        event.stopPropagation();
        (group === si && mobileLayout.matches ? toggle : label).focus();
        closeDropdowns();
      } else if (event.key === 'ArrowDown' && (event.target === label || event.target === toggle)) {
        event.preventDefault();
        expand(group);
        panel.querySelector('a').focus();
      }
    });
  }

  // The label links directly to SI. The adjacent button opens its platform links on touch.
  siLink.addEventListener('pointerenter', event => {
    if (isHover(event)) expand(si);
  });
  siLink.addEventListener('focus', () => {
    if (!mobileLayout.matches && siLink.matches(':focus-visible')) expand(si);
  });
  toggle.addEventListener('click', () => {
    closeDropdowns(si);
    setOpen(si, !si.classList.contains('is-open'));
  });

  for (const link of navigation.querySelectorAll(':scope > a')) {
    link.addEventListener('pointerenter', event => {
      if (isHover(event)) closeDropdowns();
    });
  }

  document.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) closeDropdowns(event.target.closest('.nav-group'));
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.nav-group')) closeDropdowns();
  });
  window.addEventListener('pageshow', () => closeDropdowns());

  const closeMobileMenu = () => {
    closeDropdowns();
    navigation.classList.remove('is-open');
    navigation.scrollTop = 0;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  };

  menuButton.addEventListener('click', () => {
    if (navigation.classList.contains('is-open')) return closeMobileMenu();
    navigation.classList.add('is-open');
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Close navigation');
  });

  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMobileMenu();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
      closeMobileMenu();
      menuButton.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!siteHeader.contains(event.target)) closeMobileMenu();
  });
  siteHeader.addEventListener('focusin', () => siteHeader.classList.remove('is-hidden'));

  mobileLayout.addEventListener?.('change', closeMobileMenu);
  siteHeader.addEventListener('focusout', event => {
    if (event.relatedTarget && !siteHeader.contains(event.relatedTarget)) closeMobileMenu();
  });

  // Match the homepage: hide the transparent header while scrolling down,
  // then reveal it smoothly as soon as the visitor scrolls upward.
  let previousScrollY = window.scrollY;
  let scrollUpdatePending = false;

  window.addEventListener('scroll', () => {
    if (scrollUpdatePending) return;
    scrollUpdatePending = true;

    window.requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - previousScrollY;

      if (currentScrollY <= 8) {
        siteHeader.classList.remove('is-hidden');
      } else if (scrollDelta > 0) {
        siteHeader.classList.add('is-hidden');
        closeMobileMenu();
      } else if (scrollDelta < 0) {
        siteHeader.classList.remove('is-hidden');
      }

      previousScrollY = currentScrollY;
      scrollUpdatePending = false;
    });
  }, { passive: true });

  const yearElement = document.getElementById('year');
  if (yearElement) yearElement.textContent = new Date().getFullYear();
})();
