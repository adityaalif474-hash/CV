const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-icon");
const themeLabel = document.querySelector(".theme-label");
const toast = document.querySelector(".toast");
let toastTimeout;

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
  menuToggle.classList.toggle("is-open", isOpen);
  navLinks.classList.toggle("is-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuOpen(false);
  }
});

function applyTheme(isDark) {
  document.body.classList.toggle("dark-theme", isDark);
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeLabel.textContent = isDark ? "Mode terang" : "Mode gelap";
  themeToggle.setAttribute("aria-label", isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap");
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#111827" : "#f4f7fc";
}

let savedTheme;
try {
  savedTheme = localStorage.getItem("cv-theme");
} catch (error) {
  console.warn("Preferensi tema tidak dapat dibaca dari penyimpanan lokal.", error);
}

applyTheme(savedTheme === "dark");

themeToggle.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark-theme");
  applyTheme(isDark);
  try {
    localStorage.setItem("cv-theme", isDark ? "dark" : "light");
  } catch (error) {
    console.warn("Preferensi tema tidak dapat disimpan di penyimpanan lokal.", error);
  }
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle("is-selected", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });

    document.querySelectorAll(".experience-card").forEach((card) => {
      card.hidden = filter !== "semua" && card.dataset.category !== filter;
    });
  });
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function copyWithFallback(text) {
  const input = document.createElement("textarea");
  input.value = text;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.append(input);
  input.select();
  const copied = document.execCommand("copy");
  input.remove();
  return copied;
}

document.querySelector(".copy-email").addEventListener("click", async (event) => {
  const email = event.currentTarget.dataset.email;
  let copied = false;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(email);
      copied = true;
    } else {
      copied = copyWithFallback(email);
    }
  } catch (error) {
    console.warn("Penyalinan email menggunakan Clipboard API gagal.", error);
    copied = copyWithFallback(email);
  }

  if (copied) {
    showToast("Email berhasil disalin!");
  } else {
    showToast("Email tidak dapat disalin. Silakan salin manual.");
    console.error("Browser tidak mengizinkan penyalinan email.");
  }
});

document.querySelector(".print-button").addEventListener("click", () => window.print());

const revealElements = document.querySelectorAll(".reveal");
const navItems = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll(".section-anchor");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));

  const sectionObserver = new IntersectionObserver((entries) => {
    const visibleSections = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top);
    const activeSection = visibleSections[0];

    if (activeSection) {
      navItems.forEach((link) => {
        const isActive = link.hash === `#${activeSection.target.id}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }
  }, { rootMargin: "-18% 0px -68% 0px" });

  sections.forEach((section) => sectionObserver.observe(section));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}
