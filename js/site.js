(() => {
  "use strict";
  const data = siteContent;
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  if (!reduced) {
    root.classList.add("motion-ready");
    const targets = $$(
      ".section-heading,.method-copy,.method-photo,.bio-photo,.bio-copy>h2,.contact-top,.hero-copy",
    );
    targets.forEach((e) => (e.dataset.reveal = ""));
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    targets.forEach((e) => io.observe(e));
  }
  const menu = $(".menu-toggle"),
    menuPanel = $("#mobile-menu");
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Chiudi menu" : "Apri menu");
    menuPanel.hidden = !open;
  });
  $$("a", menuPanel).forEach((a) =>
    a.addEventListener("click", () => {
      menuPanel.hidden = true;
      menu.setAttribute("aria-label", "Apri menu");
      menu.setAttribute("aria-expanded", "false");
    }),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menuPanel.hidden) {
      menu.focus();
      menuPanel.hidden = true;
      menu.setAttribute("aria-label", "Apri menu");
      menu.setAttribute("aria-expanded", "false");
    }
  });
  const qRoot = $("#domande"),
    qImage = $("#faq-image"),
    qCaption = $("#faq-caption");
  const captions = {
    pasta: "Un’alimentazione equilibrata si costruisce nel suo insieme.",
    cena: "Anche la cena trova posto nel percorso alimentare.",
    tennis: "Allenamento e alimentazione vanno considerati insieme.",
    consultazione: "Il punto di partenza è una valutazione personale.",
    biografia: "Prima di un piano, c’è una persona da conoscere.",
  };
  const imageAlts = {
    pasta: "Pasta al pomodoro, fotografia illustrativa",
    cena: "Cena con pane, omelette e verdure, fotografia illustrativa",
    tennis: "Racchetta da tennis e palline su un campo in terra battuta",
    consultazione: "Scena illustrativa di consulenza nutrizionale con tablet",
    biografia: "Ritratto di proposta della Dott.ssa Alessia Rao",
  };
  let photoTimer;
  function updatePhoto(id) {
    const q = data.questions.find((x) => x.id === id);
    if (!q) return;
    clearTimeout(photoTimer);
    const apply = () => {
      const width = q.image === "biografia" ? 1122 : 1536;
      qImage.srcset = [480, 800, width]
        .map((size) => `assets/img/${q.image}-${size}.webp ${size}w`)
        .join(", ");
      qImage.src = `assets/img/${q.image}-${width}.webp`;
      qImage.dataset.photo = q.image;
      qImage.alt = imageAlts[q.image];
      qCaption.textContent = captions[q.image];
      qImage.style.opacity = "1";
    };
    if (reduced) apply();
    else {
      qImage.style.opacity = ".25";
      photoTimer = setTimeout(apply, 140);
    }
  }
  $$(".faq-item").forEach((d) =>
    d.addEventListener("toggle", () => {
      if (d.open) {
        $$(".faq-item").forEach((other) => {
          if (other !== d) other.open = false;
        });
        updatePhoto(d.dataset.question);
      }
    }),
  );
  $$("[data-filter]").forEach((b) =>
    b.addEventListener("click", () => {
      const f = b.dataset.filter;
      qRoot.classList.toggle("is-filtered", f !== "all");
      $$("[data-filter]").forEach((x) => {
        x.classList.toggle("active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      const shown = [];
      $$(".faq-item").forEach((d, i) => {
        const show = f === "all" ? i < 4 : d.dataset.category === f;
        d.hidden = !show;
        d.open = false;
        if (show) shown.push(d);
      });
      if (shown[0]) {
        shown[0].open = true;
        updatePhoto(shown[0].dataset.question);
      }
    }),
  );
  const sd = $("#service-dialog"),
    fd = $("#formation-dialog");
  let lastFocus;
  function openDialog(d) {
    lastFocus = document.activeElement;
    d.showModal();
    document.body.classList.add("dialog-open");
    $(".dialog-close", d).focus();
  }
  function closeDialog(d) {
    d.close();
    document.body.classList.remove("dialog-open");
    if (lastFocus) lastFocus.focus();
  }
  $$(".content-dialog").forEach((d) => {
    $(".dialog-close", d).addEventListener("click", () => closeDialog(d));
    d.addEventListener("click", (e) => {
      if (e.target === d) closeDialog(d);
    });
    d.addEventListener("close", () =>
      document.body.classList.remove("dialog-open"),
    );
  });
  $$("[data-service]").forEach((b) =>
    b.addEventListener("click", () => {
      const c = data.cards.find((x) => x.id === b.dataset.service);
      $("#service-title").textContent = c.title;
      $("#service-description").textContent = c.detail;
      $("#service-services").replaceChildren(
        ...c.services.map((x) => {
          const li = document.createElement("li");
          li.textContent = x;
          return li;
        }),
      );
      sd.setAttribute("aria-labelledby", "service-title");
      openDialog(sd);
    }),
  );
  $$("[data-open-formation]").forEach((b) =>
    b.addEventListener("click", () => openDialog(fd)),
  );
  $(".dialog-book").addEventListener("click", () => {
    closeDialog(sd);
  });
  const carousel = $(".path-grid"),
    status = $(".carousel-status");
  const cs = $$(".path-card");
  function currentCard() {
    const center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
    let n = 0,
      v = Infinity;
    cs.forEach((c, i) => {
      const r = c.getBoundingClientRect(),
        d = Math.abs(r.left + r.width / 2 - center);
      if (d < v) {
        v = d;
        n = i;
      }
    });
    return n;
  }
  $$("[data-carousel]").forEach((b) =>
    b.addEventListener("click", () => {
      const n = Math.max(
        0,
        Math.min(cs.length - 1, currentCard() + Number(b.dataset.carousel)),
      );
      carousel.scrollTo({
        left: cs[n].offsetLeft - (carousel.clientWidth - cs[n].clientWidth) / 2,
        behavior: reduced ? "instant" : "smooth",
      });
    }),
  );
  let carouselRAF;
  carousel.addEventListener(
    "scroll",
    () => {
      cancelAnimationFrame(carouselRAF);
      carouselRAF = requestAnimationFrame(
        () => (status.textContent = `0${currentCard() + 1} / 04`),
      );
    },
    { passive: true },
  );
  let city = "Rende";
  const place = $(".booking-place");
  function studioText() {
    return data.locations
      .filter((l) => l.city === city)
      .map((l) => `${l.name.replace("Dott.ssa Alessia Rao", "")} · ${l.address}`)
      .join("\n");
  }
  $$("[data-city]").forEach((b) =>
    b.addEventListener("click", () => {
      city = b.dataset.city;
      $$("[data-city]").forEach((x) => {
        x.classList.toggle("active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      place.innerText = studioText();
    }),
  );
  $$("[data-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      const online = b.dataset.mode === "online";
      $$("[data-mode]").forEach((x) => {
        x.classList.toggle("active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      $(".city-choices").hidden = online;
      place.innerText = online
        ? "Consulenza online\nModalità e disponibilità nel profilo professionale."
        : studioText();
    }),
  );
})();
