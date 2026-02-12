(function () {
  // 1) Godina u footeru
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2) Tema (light/dark) + localStorage
  const themeBtn = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const savedTheme = localStorage.getItem("theme") || "light";

  document.documentElement.setAttribute("data-theme", savedTheme);
  if (themeLabel) themeLabel.textContent = savedTheme === "light" ? "Light" : "Dark";

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      if (themeLabel) themeLabel.textContent = next === "light" ? "Light" : "Dark";
    });
  }

  // 3) Mobilni meni toggle
  const menuBtn = document.getElementById("menuBtn");
  const navMenu = document.getElementById("navMenu");
  if (menuBtn && navMenu) {
    menuBtn.addEventListener("click", function () {
      const isOpen = navMenu.classList.contains("show");
      navMenu.classList.toggle("show");
      menuBtn.setAttribute("aria-expanded", String(!isOpen));
    });
  }

  // 4) Projekti filter
  const filterButtons = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll(".project-card");

  if (filterButtons.length && projectCards.length) {
    const setActiveBtn = (activeBtn) => {
      filterButtons.forEach((b) => {
        b.classList.remove("btn-primary");
        b.classList.add("btn-outline-primary");
      });
      activeBtn.classList.add("btn-primary");
      activeBtn.classList.remove("btn-outline-primary");
    };

    const applyFilter = (filter) => {
      projectCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        const show = filter === "all" || filter === cat;
        card.style.display = show ? "" : "none";
      });
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter") || "all";
        setActiveBtn(btn);
        applyFilter(filter);
      });
    });

    // opcionalno: kad uđeš na projects.html, neka "Sve" bude aktivno
    const allBtn = document.querySelector('[data-filter="all"]');
    if (allBtn && allBtn.classList.contains("btn-primary")) {
      applyFilter("all");
    } else if (allBtn) {
      setActiveBtn(allBtn);
      applyFilter("all");
    }
  }

  // 5) Kontakt forma validacija (sigurno - ne puca ako fali neki element)
  const form = document.getElementById("contactForm");
  if (form) {
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const messageInput = document.getElementById("message");
    const success = document.getElementById("formSuccess");

    // Ako neki element fali, samo preskoči validaciju (da ne ruši stranicu)
    if (!nameInput || !emailInput || !messageInput) return;

    const isEmailValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      let ok = true;

      if (!nameInput.value || nameInput.value.trim().length < 2) {
        nameInput.classList.add("is-invalid");
        ok = false;
      } else {
        nameInput.classList.remove("is-invalid");
        nameInput.classList.add("is-valid");
      }

      if (!emailInput.value || !isEmailValid(emailInput.value.trim())) {
        emailInput.classList.add("is-invalid");
        ok = false;
      } else {
        emailInput.classList.remove("is-invalid");
        emailInput.classList.add("is-valid");
      }

      if (!messageInput.value || messageInput.value.trim().length < 10) {
        messageInput.classList.add("is-invalid");
        ok = false;
      } else {
        messageInput.classList.remove("is-invalid");
        messageInput.classList.add("is-valid");
      }

      if (ok) {
        if (success) success.classList.remove("d-none");
        form.reset();
        [nameInput, emailInput, messageInput].forEach((i) => i.classList.remove("is-valid"));
      }
    });
  }

  // ===== Home extras: rotate text, tips, counters, scroll progress, back to top, copy email =====

  // Rotirajući tekst u hero delu
  (function rotateWords() {
    const el = document.querySelector(".home-rotate");
    if (!el) return;

    let words;
    try {
      words = JSON.parse(el.getAttribute("data-rotate") || "[]");
    } catch {
      words = [];
    }

    const period = parseInt(el.getAttribute("data-period") || "1600", 10);
    if (!words.length) return;

    let i = 0;
    setInterval(() => {
      i = (i + 1) % words.length;
      el.textContent = words[i];
    }, period);
  })();

  // Random mini savet (button)
  (function tips() {
    const btn = document.getElementById("randomTipBtn");
    const card = document.getElementById("tipCard");
    const text = document.getElementById("tipText");
    const close = document.getElementById("closeTip");

    if (!btn || !card || !text) return;

    const tipsArr = [
      "Koristi WebP slike – brže učitavanje i manji fajlovi.",
      "Semantički HTML (header/nav/main/footer) olakšava ocenjivanje i SEO.",
      "Najbitnije: kontrast teksta u dark modu – uvek testiraj!",
      "CSS: manje je više. Uredi spacing (margin/padding) i sve izgleda profi.",
      "JS funkcije neka imaju smisao (tema, validacija, filter), ne efekti bez potrebe."
    ];

    btn.addEventListener("click", () => {
      const pick = tipsArr[Math.floor(Math.random() * tipsArr.length)];
      text.textContent = pick;
      card.classList.remove("d-none");
    });

    if (close) close.addEventListener("click", () => card.classList.add("d-none"));
  })();

  // Animacija brojki (count-up) kada se stats pojave na ekranu
  (function counters() {
    const counters = document.querySelectorAll(".count");
    if (!counters.length) return;

    const animate = (el) => {
      const target = parseInt(el.getAttribute("data-count") || "0", 10);
      let current = 0;
      const step = Math.max(1, Math.round(target / 40));
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          el.textContent = target;
          clearInterval(timer);
        } else {
          el.textContent = current;
        }
      }, 18);
    };

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          counters.forEach((c) => {
            if (c.dataset.done) return;
            c.dataset.done = "1";
            animate(c);
          });
          obs.disconnect();
        }
      });
    }, { threshold: 0.3 });

    const stats = document.getElementById("stats");
    if (stats) obs.observe(stats);
  })();

  // Scroll progress bar + back to top
  (function scrollUI() {
    const bar = document.getElementById("scrollProgress");
    const topBtn = document.getElementById("backToTop");

    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const height = doc.scrollHeight - doc.clientHeight;
      const pct = height > 0 ? (scrollTop / height) * 100 : 0;

      if (bar) bar.style.width = pct + "%";

      if (topBtn) {
        if (scrollTop > 450) topBtn.classList.add("show");
        else topBtn.classList.remove("show");
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (topBtn) {
      topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }
  })();

  // Copy email funkcija
  (function copyEmail() {
    const btn = document.getElementById("copyEmail");
    const status = document.getElementById("copyStatus");
    if (!btn) return;

    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-email") || "";
      try {
        await navigator.clipboard.writeText(email);
        if (status) status.textContent = "Email je kopiran ✅";
      } catch (e) {
        if (status) status.textContent = "Ne mogu da kopiram automatski. Email: " + email;
      }
    });
  })();
})();