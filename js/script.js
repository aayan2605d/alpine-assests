document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.site-nav');
  const backTop = document.getElementById('backToTop');
  const ticker = document.getElementById('tickerText');
  const visitorEl = document.getElementById('visitorCount');
  const yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  let visits = Number(localStorage.getItem('alpineAscentsVisits') || 0);
  visits += 1;
  localStorage.setItem('alpineAscentsVisits', visits);
  if (visitorEl) {
    visitorEl.textContent = visits.toLocaleString();
  }

  function updateClock() {
    if (!ticker) return;
    const now = new Date();
    const date = now.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    const time = now.toLocaleTimeString();
    const place = window.alpineLocation || 'Location unavailable';
    ticker.textContent = `LOCAL DATE: ${date} • TIME: ${time} • LOCATION: ${place} • CLIMB RESPONSIBLY — LEAVE NO TRACE • `;
  }

  updateClock();
  setInterval(updateClock, 1000);

  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        window.alpineLocation = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;
        updateClock();
      },
      () => {
        window.alpineLocation = 'Permission not granted';
        updateClock();
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  } else {
    window.alpineLocation = 'Geolocation not supported';
  }

  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 40);
    backTop?.classList.toggle('show', window.scrollY > 500);
  });

  backTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const navLinks = [...document.querySelectorAll('.navbar-nav .nav-link')];
  const sections = [...document.querySelectorAll('main section[id]')];

  if (sections.length > 0 && navLinks.length > 0) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            navLinks.forEach(link =>
              link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`)
            );
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach(section => observer.observe(section));
  }

  navLinks.forEach(link =>
    link.addEventListener('click', () => {
      const menu = document.getElementById('mainNav');
      if (menu && menu.classList.contains('show') && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    })
  );
});
