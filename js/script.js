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