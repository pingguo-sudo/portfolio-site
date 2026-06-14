const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const sections = Array.from(document.querySelectorAll(".portfolio-section"));
const backToTop = document.querySelector(".back-to-top");

function getHeaderOffset() {
  const header = document.querySelector(".site-header");
  return header ? header.offsetHeight + 18 : 0;
}

function scrollToTarget(target, behavior = "smooth") {
  const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
  window.scrollTo({ top: Math.max(top, 0), behavior });
}

function setActiveSection(id) {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  });
}

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (visible) {
      setActiveSection(visible.target.id);
    }
  },
  {
    rootMargin: "-28% 0px -56% 0px",
    threshold: [0.08, 0.2, 0.36, 0.5],
  }
);

sections.forEach((section) => sectionObserver.observe(section));

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;

    event.preventDefault();
    scrollToTarget(target);
    history.replaceState(null, "", link.getAttribute("href"));
    setActiveSection(target.id);
  });
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  history.replaceState(null, "", window.location.pathname);
});

window.addEventListener("scroll", () => {
  backToTop.classList.toggle("visible", window.scrollY > 700);
});

function syncHashPosition() {
  if (!window.location.hash) return;
  const target = document.querySelector(window.location.hash);
  if (!target) return;

  scrollToTarget(target, "auto");
  setActiveSection(target.id);
}

window.addEventListener("load", syncHashPosition);
window.addEventListener("hashchange", syncHashPosition);

function formatCountdown(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

document.querySelectorAll(".live-countdown").forEach((countdown) => {
  const duration = Number(countdown.dataset.duration) || 9912;
  const time = countdown.querySelector(".countdown-time");
  if (!time) return;

  const startedAt = Date.now();

  function updateCountdown() {
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    const remaining = duration - (elapsed % (duration + 1));
    time.textContent = formatCountdown(remaining);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);
});

document.querySelectorAll("img").forEach((image) => {
  if (image.complete) return;
  image.addEventListener("load", () => {
    if (window.location.hash) syncHashPosition();
  }, { once: true });
});

document.querySelectorAll("[data-audit-demo]").forEach((demo) => {
  const tabs = Array.from(demo.querySelectorAll("[data-audit-tab]"));
  const panels = Array.from(demo.querySelectorAll("[data-audit-panel]"));

  function activateAuditTab(index) {
    tabs.forEach((tab) => {
      const active = tab.dataset.auditTab === String(index);
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    panels.forEach((panel) => {
      panel.classList.toggle("active", panel.dataset.auditPanel === String(index));
    });
  }

  tabs.forEach((tab) => {
    const index = tab.dataset.auditTab;
    tab.addEventListener("mouseenter", () => activateAuditTab(index));
    tab.addEventListener("focus", () => activateAuditTab(index));
    tab.addEventListener("click", () => activateAuditTab(index));
  });
});
