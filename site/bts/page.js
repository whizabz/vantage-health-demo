/* Draws each screenshot's circles and arrows from the positions in shots/marks.js. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const make = (tag, cls, parent) => {
    const el = tag === "svg" || tag === "path" ? document.createElementNS(NS, tag) : document.createElement(tag);
    if (cls) el.setAttribute("class", cls);
    parent.appendChild(el);
    return el;
  };

  // The contents list marks the section being read: the last one to pass the upper part of the window.
  const links = [...document.querySelectorAll(".toc a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
  const markSection = () => {
    const line = innerHeight * 0.3;
    let current = sections.reduce((found, s, i) => (s.getBoundingClientRect().top <= line ? i : found), 0);
    // The last sections can be too short to reach that line, so at the end of the page the one
    // asked for stays marked if it's in view, and otherwise the last.
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      const asked = links.findIndex((a) => a.getAttribute("href") === location.hash);
      current = asked >= 0 && sections[asked].getBoundingClientRect().top >= 0 ? asked : sections.length - 1;
    }
    links.forEach((a, i) => (i === current ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
  };
  addEventListener("scroll", markSection, { passive: true });
  addEventListener("resize", markSection);
  addEventListener("load", markSection);
  addEventListener("hashchange", markSection);

  // Cue cards turn over to show the pass mark and the fallback. Only the side facing up is read out.
  const cards = [...document.querySelectorAll(".cue")];
  const flipAll = document.querySelector(".flip-all");
  const status = document.getElementById("card-status");
  const turn = (card, flipped) => {
    card.classList.toggle("is-flipped", flipped);
    card.querySelector(".cue-front").setAttribute("aria-hidden", String(flipped));
    card.querySelector(".cue-back").setAttribute("aria-hidden", String(!flipped));
  };
  const nameFlipAll = () => {
    flipAll.querySelector("span").textContent = cards.every((c) => c.classList.contains("is-flipped")) ? "Show all tasks" : "Flip all cards";
  };
  cards.forEach((card) => card.addEventListener("click", () => {
    const flipped = !card.classList.contains("is-flipped");
    turn(card, flipped);
    nameFlipAll();
    const face = card.querySelector(flipped ? ".cue-back" : ".cue-front");
    status.textContent = [...face.children].filter((el) => !el.matches(".cue-hint, i")).map((el) => el.textContent.trim()).join(" ");
  }));
  flipAll?.addEventListener("click", () => {
    const flipped = !cards.every((c) => c.classList.contains("is-flipped"));
    cards.forEach((card) => turn(card, flipped));
    nameFlipAll();
    status.textContent = flipped ? "All cards show pass marks and fallbacks." : "All cards show their tasks.";
  });

  // Screenshots enlarge over the page, so closing one leaves the reader where they were.
  const box = make("dialog", "lightbox", document.body);
  box.setAttribute("aria-labelledby", "lightbox-caption");
  const bar = make("div", "lightbox-bar", box);
  const caption = make("p", "", bar);
  caption.id = "lightbox-caption";
  const close = make("button", "lightbox-close", bar);
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  make("i", "ph ph-x", close).setAttribute("aria-hidden", "true");
  const stage = make("div", "lightbox-stage", box);
  const zoom = make("button", "lightbox-zoom", stage); // switches between fitted and actual size
  zoom.type = "button";
  const large = make("img", "", zoom);

  const setFull = (full) => {
    zoom.classList.toggle("is-full", full);
    zoom.setAttribute("aria-pressed", String(full));
    stage.scrollTo(0, 0);
  };
  // Actual size is offered only when the window is too small to show it already.
  const fit = () => {
    setFull(false);
    zoom.disabled = zoom.offsetWidth >= Number(large.dataset.width) - 2;
  };
  const enlarge = (img, title) => {
    const { width, height } = window.SHOTS?.[img.closest(".shot").dataset.shot] || { width: img.naturalWidth / 2, height: img.naturalHeight / 2 };
    large.src = img.getAttribute("src");
    large.alt = img.alt;
    large.dataset.width = width;
    zoom.style.setProperty("--width", `${width}px`);
    zoom.style.setProperty("--ratio", width / height);
    zoom.setAttribute("aria-label", `Actual size: ${title}`);
    caption.textContent = title;
    box.showModal();
    fit();
  };
  zoom.addEventListener("click", () => setFull(!zoom.classList.contains("is-full")));
  close.addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box || e.target === stage || e.target === bar) box.close(); });
  addEventListener("resize", () => { if (box.open) fit(); });

  document.querySelectorAll(".shot[data-shot]").forEach((figure) => {
    const img = figure.querySelector("img");
    const link = make("a", "", img.parentElement);
    link.href = img.getAttribute("src");
    const title = figure.querySelector("figcaption").textContent;
    link.setAttribute("aria-label", `Enlarge: ${title}`);
    link.setAttribute("aria-haspopup", "dialog");
    link.appendChild(img);
    link.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // still opens in a new tab when asked
      e.preventDefault();
      enlarge(img, title);
    });

    const shot = window.SHOTS?.[figure.dataset.shot];
    if (!shot) return;
    // Reserve each image's space, so the section links land in the right place.
    img.width = shot.width;
    img.height = shot.height;
    const overlay = make("div", "overlay", figure.querySelector(".frame"));
    overlay.setAttribute("aria-hidden", "true"); // the numbered notes say the same in words

    shot.marks.forEach((m) => {
      const ring = make("div", `ring${m.round ? " is-round" : ""}`, overlay);
      Object.assign(ring.style, { left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.h}%` });
      ring.dataset.n = m.n;
      ring.dataset.corner = m.corner;
      make("span", "badge", ring).textContent = m.n;
    });

    if (shot.arrows.length) {
      const svg = make("svg", "", overlay);
      svg.setAttribute("viewBox", `0 0 ${shot.width} ${shot.height}`);
      shot.arrows.forEach(({ x1, y1, x2, y2 }) => {
        // A gentle curve that arrives level, with its head pointing the way it travels.
        const bend = (x2 - x1) / 2;
        const d = `M ${x1} ${y1} C ${x1 + bend * 0.4} ${y1 - 70}, ${x2 - bend} ${y2}, ${x2 - 10} ${y2}`;
        ["arrow-halo", "arrow"].forEach((cls) => make("path", cls, svg).setAttribute("d", d));
        make("path", "arrow-head", svg).setAttribute("d", `M ${x2} ${y2} l -16 -8 v 16 z`);
      });
    }

    // Pointing at a note picks out its circle.
    figure.closest(".decision").querySelectorAll(".notes li").forEach((note) => {
      const ring = overlay.querySelector(`.ring[data-n="${note.dataset.n}"]`);
      const set = (on) => {
        note.classList.toggle("is-on", on);
        ring?.classList.toggle("is-on", on);
        overlay.classList.toggle("has-focus", on && Boolean(ring));
      };
      note.addEventListener("mouseenter", () => set(true));
      note.addEventListener("mouseleave", () => set(false));
    });
  });

  markSection();
})();
