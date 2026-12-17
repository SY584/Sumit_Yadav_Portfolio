document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const themeToggle = document.querySelector(".theme-toggle");
  const themeIcon = document.querySelector(".theme-icon");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const getSavedTheme = () => {
    try {
      return localStorage.getItem("portfolio-theme");
    } catch {
      return null;
    }
  };

  const saveTheme = theme => {
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // The site still works when storage is unavailable.
    }
  };

  const applyTheme = theme => {
    const isDark = theme === "dark";
    root.dataset.theme = theme;
    themeIcon.textContent = isDark ? "☀" : "☾";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    themeToggle.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
    themeColor.setAttribute("content", isDark ? "#0c1219" : "#f4f1ea");
  };

  const savedTheme = getSavedTheme();
  const preferredTheme = ["dark", "light"].includes(savedTheme)
    ? savedTheme
    : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(preferredTheme);

  themeToggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    saveTheme(nextTheme);
  });

  const closeNavigation = () => {
    navLinks.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.querySelector(".sr-only").textContent = "Open navigation";
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.querySelector(".sr-only").textContent = isOpen ? "Open navigation" : "Close navigation";
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeNavigation);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
      closeNavigation();
      navToggle.focus();
    }
  });

  document.addEventListener("click", event => {
    if (!navLinks.contains(event.target) && !navToggle.contains(event.target)) {
      closeNavigation();
    }
  });

  document.querySelector(".nav-shell").addEventListener("focusout", event => {
    if (!event.currentTarget.contains(event.relatedTarget)) closeNavigation();
  });

  root.dataset.navigationReady = "true";

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) {
      closeNavigation();
    }
  });

  const revealElements = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach(element => element.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01 });

    revealElements.forEach(element => revealObserver.observe(element));
  }

  const sections = document.querySelectorAll("main section[id]");
  const navigationLinks = Array.from(navLinks.querySelectorAll('a[href^="#"]'));

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navigationLinks.forEach(link => {
          const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
          if (isCurrent) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });

    sections.forEach(section => sectionObserver.observe(section));
  }

  const contactForm = document.getElementById("contact-form");
  contactForm.addEventListener("submit", event => {
    event.preventDefault();
    const nameField = document.getElementById("contact-name");
    const emailField = document.getElementById("contact-email");
    const messageField = document.getElementById("contact-message");
    [nameField, emailField, messageField].forEach(field => {
      field.value = field.value.trim();
    });
    if (!contactForm.reportValidity()) return;

    const subject = `Portfolio inquiry from ${nameField.value}`;
    const body = `Name: ${nameField.value}\nEmail: ${emailField.value}\n\n${messageField.value}`;
    const emailUrl = `mailto:syadav1@caldwell.edu?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    document.getElementById("contact-status").textContent =
      "Your message is ready in your email app. It has not been sent yet. If no app opened, email syadav1@caldwell.edu directly; your text is still here.";
    window.location.href = emailUrl;
  });

  document.getElementById("current-year").textContent = new Date().getFullYear();
});
