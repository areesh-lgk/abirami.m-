(() => {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isReducedMotion = () => reducedMotionQuery.matches;

  /* ------------------------------------------------------------------------
     1. Preloader & Initial Page Entrance
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById("preloader");

  function finishLoading() {
    document.body.classList.add("is-loaded");
    if (preloader) {
      preloader.classList.add("is-hidden");
    }
  }

  if (document.readyState === "complete") {
    requestAnimationFrame(finishLoading);
  } else {
    window.addEventListener("load", () => setTimeout(finishLoading, 220), { once: true });
    setTimeout(finishLoading, 1800);
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function closeNavMenu() {
    if (!navToggle || !navMenu) return;
    navToggle.classList.remove("is-open");
    navMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.forEach((link) => link.addEventListener("click", closeNavMenu));

    document.addEventListener("click", (event) => {
      if (!navMenu.classList.contains("is-open")) return;
      if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
        closeNavMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNavMenu();
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Progress Bar, Header State & Parallax Orbs/Shapes
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById("site-header");
  const scrollBar = document.getElementById("scroll-progress-bar");
  const parallaxNodes = Array.from(document.querySelectorAll("[data-parallax]"));

  let scrollTicking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollY > 24);
    }

    if (scrollBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (!isReducedMotion()) {
      parallaxNodes.forEach((node) => {
        const speed = parseFloat(node.dataset.parallax || "0");
        const offset = scrollY * speed;
        node.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }

    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );
  updateOnScroll();

  /* ------------------------------------------------------------------------
     4. Scroll-Triggered Reveal & Active Nav Link Highlighting
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && !isReducedMotion()) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.dataset.section === id);
          });
        });
      },
      { rootMargin: "-38% 0px -50% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     5. 3D Tilt & Specular Spotlight Cards (Pointer Devices Only)
     ------------------------------------------------------------------------ */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const tiltCards = Array.from(document.querySelectorAll("[data-tilt]"));

  if (finePointer && !isReducedMotion()) {
    tiltCards.forEach((card) => {
      let frameId = null;

      card.addEventListener("pointermove", (event) => {
        if (frameId) cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          const px = x / rect.width;
          const py = y / rect.height;

          const maxTilt = card.classList.contains("project-card") ? 4 : 6.5;
          const rotateY = (px - 0.5) * maxTilt * 2;
          const rotateX = (0.5 - py) * maxTilt * 2;

          card.style.setProperty("--mouse-x", `${(px * 100).toFixed(1)}%`);
          card.style.setProperty("--mouse-y", `${(py * 100).toFixed(1)}%`);
          card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
        });
      });

      card.addEventListener("pointerleave", () => {
        if (frameId) cancelAnimationFrame(frameId);
        card.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Interactive Lightbox for Project Prototypes & Certificates
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCloseTargets = Array.from(document.querySelectorAll("[data-lightbox-close]"));
  let lastFocusedEl = null;

  function openLightbox(src, title, caption) {
    if (!lightbox || !lightboxImg) return;
    lastFocusedEl = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = title || "Hardware prototype preview";
    if (lightboxTitle) lightboxTitle.textContent = title || "";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    const closeBtn = lightbox.querySelector(".lightbox__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxImg) lightboxImg.src = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openLightbox(
        trigger.dataset.lightboxSrc,
        trigger.dataset.lightboxTitle,
        trigger.dataset.lightboxCaption
      );
    });
  });

  lightboxCloseTargets.forEach((el) => el.addEventListener("click", closeLightbox));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });

  /* ------------------------------------------------------------------------
     7. Certificate Image Fallback & Local Preview Support
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".cert-card").forEach((card) => {
    const img = card.querySelector("[data-cert-img]");
    const placeholder = card.querySelector("[data-cert-placeholder]");
    const fileInput = card.querySelector("[data-cert-input]");
    const titleEl = card.querySelector(".cert-info h3");

    if (!img || !placeholder) return;

    const showPlaceholder = () => {
      img.classList.add("is-missing");
      placeholder.classList.add("is-visible");
    };

    const showImage = () => {
      img.classList.remove("is-missing");
      placeholder.classList.remove("is-visible");
    };

    img.addEventListener("error", showPlaceholder);
    img.addEventListener("load", showImage);

    if (img.complete && img.naturalWidth === 0) {
      showPlaceholder();
    }

    img.addEventListener("click", () => {
      if (!img.classList.contains("is-missing") && img.src) {
        openLightbox(img.src, titleEl ? titleEl.textContent : "Certificate", "Original Certificate Image");
      }
    });

    if (fileInput) {
      fileInput.addEventListener("change", (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          img.src = String(e.target?.result || "");
          showImage();
        };
        reader.readAsDataURL(file);
      });
    }
  });

  /* ------------------------------------------------------------------------
     8. Lightweight Glowing IoT Particle Constellation Canvas
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("particle-canvas");
  if (canvas && !isReducedMotion()) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    const pointer = { x: null, y: null, radius: 135 };
    const palette = ["rgba(56, 189, 248, 0.7)", "rgba(34, 211, 238, 0.65)", "rgba(168, 85, 247, 0.65)"];

    function initParticles() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 28 : 54;
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        r: Math.random() * 1.8 + 1,
        color: palette[idx % palette.length],
      }));
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        if (pointer.x !== null && pointer.y !== null) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < pointer.radius) {
            p.x -= (dx / dist) * 0.45;
            p.y -= (dy / dist) * 0.45;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.16;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    function startCanvas() {
      if (rafId) cancelAnimationFrame(rafId);
      drawFrame();
    }

    function stopCanvas() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    initParticles();
    startCanvas();

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initParticles, 180);
    });

    if (finePointer) {
      window.addEventListener(
        "pointermove",
        (e) => {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
        },
        { passive: true }
      );
      window.addEventListener("pointerleave", () => {
        pointer.x = null;
        pointer.y = null;
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopCanvas();
      } else if (!isReducedMotion()) {
        startCanvas();
      }
    });
  }
})();
