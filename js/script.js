document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.site-nav');
  const backTop = document.getElementById('backToTop');
  const ticker = document.getElementById('tickerText');
  const visitorEl = document.getElementById('visitorCount');
  const yearEl = document.getElementById('year');

  // Provide a Contact Us destination even if the page markup does not yet include it.
  const contactLink = [...document.querySelectorAll('.navbar-nav .nav-link')]
    .find(link => link.textContent.trim().toLowerCase() === 'contact us');
  if (contactLink) contactLink.href = '#contact';

  if (!document.getElementById('contact')) {
    const contactSection = document.createElement('section');
    contactSection.id = 'contact';
    contactSection.className = 'contact-section section-pad';
    contactSection.innerHTML = `
      <div class="container">
        <div class="section-heading">
          <div><p class="section-kicker">GET IN TOUCH</p><h2>Start your next<br><em>adventure.</em></h2></div>
          <p class="section-description">Questions about climbing, preparation or our community? Send the Alpine Ascents team a message.</p>
        </div>
        <form class="contact-form" id="contactForm">
          <div class="row g-4">
            <div class="col-md-6">
              <label for="contactName" class="form-label">Name</label>
              <input class="form-control" id="contactName" name="name" type="text" autocomplete="name" required>
            </div>
            <div class="col-md-6">
              <label for="contactEmail" class="form-label">Gmail / email address</label>
              <input class="form-control" id="contactEmail" name="email" type="email" autocomplete="email" placeholder="you@gmail.com" required>
            </div>
            <div class="col-md-6">
              <label for="contactPhone" class="form-label">Phone number</label>
              <input class="form-control" id="contactPhone" name="phone" type="tel" autocomplete="tel" placeholder="Include country code if needed" required>
            </div>
            <div class="col-12">
              <label for="contactMessage" class="form-label">Message</label>
              <textarea class="form-control" id="contactMessage" name="message" rows="5" required></textarea>
            </div>
            <div class="col-12 d-flex flex-wrap align-items-center gap-3">
              <button class="btn btn-summit" type="submit">Send message <i class="bi bi-arrow-up-right"></i></button>
              <span class="contact-note" id="contactNote" role="status">Your email app will open with your message ready to send.</span>
            </div>
          </div>
        </form>
      </div>`;
    const footer = document.querySelector('.site-footer');
    if (footer) footer.before(contactSection);
    else document.querySelector('main')?.append(contactSection);
  }

  const contactStyle = document.createElement('style');
  contactStyle.textContent = `
    .contact-section { background: #e9eee7; }
    .contact-form { max-width: 820px; margin: 2rem auto 0; padding: clamp(1.25rem, 4vw, 2.5rem); background: #fff; border: 1px solid #dfe3da; border-radius: 12px; box-shadow: 0 16px 40px rgb(23 37 31 / 8%); }
    .contact-form .form-label { color: #17251f; font-weight: 600; }
    .contact-form .form-control { min-height: 48px; border-color: #cbd4ca; border-radius: 6px; }
    .contact-form textarea.form-control { min-height: 140px; }
    .contact-form .form-control:focus { border-color: #78917b; box-shadow: 0 0 0 .2rem rgb(120 145 123 / 20%); }
    .contact-note { color: #69766e; font-size: .9rem; }
  `;
  document.head.append(contactStyle);

  document.getElementById('contactForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const subject = `Alpine Ascents contact from ${formData.get('name')}`;
    const body = [
      `Name: ${formData.get('name')}`,
      `Email: ${formData.get('email')}`,
      `Phone: ${formData.get('phone')}`,
      '',
      'Message:',
      formData.get('message')
    ].join('\n');
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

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
