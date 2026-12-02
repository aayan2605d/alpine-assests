document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".site-nav");
  const backTop = document.getElementById("backToTop");
  const ticker = document.getElementById("tickerText");
  const visitorEl = document.getElementById("visitorCount");
  document.getElementById("year").textContent = new Date().getFullYear();

  // Simple browser-based visitor counter (per browser/device).
  let visits = Number(localStorage.getItem("alpineAscentsVisits") || 0);
  visits += 1;
  localStorage.setItem("alpineAscentsVisits", visits);
  visitorEl.textContent = visits.toLocaleString();

  // Current date and time ticker.
  function updateClock() {
    const now = new Date();
    const date = now.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "short", day: "numeric" });
    const time = now.toLocaleTimeString();
    const place = window.alpineLocation || "Location unavailable";
    ticker.textContent = `LOCAL DATE: ${date}  •  TIME: ${time}  •  LOCATION: ${place}  •  CLIMB RESPONSIBLY — LEAVE NO TRACE  •  `;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // HTML5 Geolocation: location is requested only with the visitor's permission.
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        window.alpineLocation = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;
        updateClock();
      },
      () => {
        window.alpineLocation = "Permission not granted";
        updateClock();
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  } else {
    window.alpineLocation = "Geolocation not supported";
  }

  // Navbar and back-to-top behaviour.
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 40);
    backTop.classList.toggle("show", window.scrollY > 500);
  });
  backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Update active menu link while navigating the single page.
  const navLinks = [...document.querySelectorAll(".navbar-nav .nav-link")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach(section => observer.observe(section));

  // Close the mobile navigation after a menu item is selected.
  navLinks.forEach(link => link.addEventListener("click", () => {
    const menu = document.getElementById("mainNav");
    if (menu.classList.contains("show") && window.bootstrap) {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  }));
});


document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'alpineAscentsContacts';
  const contactForm = document.getElementById('contactForm');
  const feedbackEl = document.getElementById('formFeedback');
  const savedListEl = document.getElementById('savedMessagesList');
  const savedCountEl = document.getElementById('savedCount');
  const clearBtn = document.getElementById('clearStorageBtn');

  // Retrieve entries from localStorage
  function getSavedContacts() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  // Render saved entries in the UI
  function renderSavedContacts() {
    const entries = getSavedContacts();
    savedCountEl.textContent = entries.length;

    if (entries.length === 0) {
      savedListEl.innerHTML = '<p class="text-muted small fst-italic mb-0">No messages saved yet. Submit the form to test local storage.</p>';
      return;
    }

    savedListEl.innerHTML = entries
      .slice()
      .reverse()
      .map(entry => `
        <div class="saved-item">
          <div class="d-flex justify-content-between align-items-start">
            <strong>${escapeHTML(entry.name)}</strong>
            <span class="badge bg-dark">${escapeHTML(entry.topic)}</span>
          </div>
          <div class="saved-item-meta mb-1">${escapeHTML(entry.email)} • ${escapeHTML(entry.experience)} • ${entry.date}</div>
          <p class="mb-0 text-secondary">${escapeHTML(entry.message)}</p>
        </div>
      `)
      .join('');
  }

  // Prevent XSS when rendering user input
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Handle form submission
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const topic = document.getElementById('contactTopic').value;
      const experience = document.getElementById('contactExperience').value;
      const message = document.getElementById('contactMessage').value.trim();

      if (!name || !email || !message) {
        feedbackEl.textContent = 'Please fill in all required fields.';
        feedbackEl.className = 'small fw-semibold text-danger';
        return;
      }

      const newEntry = {
        id: Date.now(),
        name,
        email,
        topic,
        experience,
        message,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };

      const entries = getSavedContacts();
      entries.push(newEntry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));

      contactForm.reset();
      feedbackEl.textContent = 'Message saved to local storage!';
      feedbackEl.className = 'small fw-semibold text-success';

      renderSavedContacts();

      setTimeout(() => {
        feedbackEl.textContent = '';
      }, 4000);
    });
  }

  // Clear localStorage entries
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      renderSavedContacts();
    });
  }

  // Initial render on page load
  renderSavedContacts();
});