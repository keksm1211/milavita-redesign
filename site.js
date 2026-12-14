const booking = document.querySelector("[data-booking]");

if (booking && typeof booking.showModal === "function") {
  for (const link of document.querySelectorAll("[data-book]")) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      booking.showModal();
    });
  }

  booking.addEventListener("click", (event) => {
    if (event.target !== booking) return;
    const rect = booking.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right
      || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) booking.close();
  });
}

const menu = document.querySelector(".mobile-menu");
if (menu) {
  menu.querySelectorAll("nav a").forEach((link) => {
    link.addEventListener("click", () => { menu.open = false; });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
}

const gallery = document.querySelector("[data-gallery]");
if (gallery) {
  const tabList = gallery.querySelector("[data-gallery-tabs]");
  const controls = gallery.querySelector("[data-gallery-controls]");
  const tabs = Array.from(tabList.querySelectorAll("button"));
  const frames = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const announcement = document.createElement("span");
  announcement.className = "visually-hidden";
  announcement.setAttribute("role", "status");
  controls.append(announcement);
  let current = 0;

  function selectFrame(index, { focus = false, animate = true, announce = false } = {}) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, position) => {
      const active = position === current;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
      frames[position].hidden = !active;
      frames[position].classList.toggle("is-new", active && animate);
    });
    if (focus) tabs[current].focus();
    if (announce) announcement.textContent = tabs[current].textContent;
  }

  for (const [position, tab] of tabs.entries()) {
    tab.setAttribute("role", "tab");
    frames[position].setAttribute("role", "tabpanel");
    frames[position].setAttribute("aria-labelledby", tab.id);
    frames[position].tabIndex = 0;
    tab.addEventListener("click", () => selectFrame(position));
  }

  tabList.setAttribute("role", "tablist");
  tabList.addEventListener("keydown", (event) => {
    const positions = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    selectFrame(positions[event.key], { focus: true });
  });

  gallery.querySelector("[data-prev]").addEventListener("click", () => selectFrame(current - 1, { announce: true }));
  gallery.querySelector("[data-next]").addEventListener("click", () => selectFrame(current + 1, { announce: true }));
  gallery.classList.add("is-enhanced");
  selectFrame(0, { animate: false });
  tabList.hidden = false;
  controls.hidden = false;
}

const portal = document.querySelector("[data-portal]");
if (portal) {
  const gallerySection = document.getElementById("gallery");
  const galleryHeading = document.getElementById("gallery-title");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  portal.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (portal.classList.contains("is-entering")) return;

    function enterGallery() {
      if (location.hash !== "#gallery") history.pushState(null, "", "#gallery");
      galleryHeading.focus({ preventScroll: true });
      gallerySection.scrollIntoView({ block: "start", behavior: "instant" });
      if (!reducedMotion.matches) {
        gallerySection.classList.add("is-arriving");
        window.setTimeout(() => gallerySection.classList.remove("is-arriving"), 460);
      }
    }

    if (reducedMotion.matches) {
      enterGallery();
      return;
    }

    portal.classList.add("is-entering");
    window.setTimeout(enterGallery, 365);
    window.setTimeout(() => portal.classList.remove("is-entering"), 1020);
  });
}

const priceSearch = document.querySelector("[data-price-search]");
if (priceSearch) {
  const query = priceSearch.querySelector("input");
  const category = priceSearch.querySelector("select");
  const status = document.querySelector("[data-price-count]");
  const empty = document.querySelector("[data-price-empty]");
  const normalize = (text) => text.toLowerCase().replace(/ё/g, "е").replace(/\s+/gu, " ").trim();

  const groups = Array.from(document.querySelectorAll("[data-price-group]"), (element) => {
    const sections = [];
    let section = { heading: null, rows: [] };
    sections.push(section);
    for (const row of element.querySelectorAll("tbody tr")) {
      if (row.classList.contains("price-subhead")) {
        section = { heading: row, rows: [] };
        sections.push(section);
        continue;
      }
      section.rows.push({ row, label: normalize(row.textContent) });
    }
    return { element, sections };
  });

  function filterPrices() {
    const tokens = normalize(query.value).split(" ").filter(Boolean);
    let shown = 0;
    for (const { element, sections } of groups) {
      const categoryMatches = !category.value || element.id === category.value;
      let groupCount = 0;
      for (const { heading, rows } of sections) {
        const headingText = heading ? normalize(heading.textContent) : "";
        let sectionCount = 0;
        for (const { row, label } of rows) {
          const visible = categoryMatches && tokens.every((token) => (label + " " + headingText).includes(token));
          row.hidden = !visible;
          if (visible) sectionCount++;
        }
        if (heading) heading.hidden = sectionCount === 0;
        groupCount += sectionCount;
      }
      element.hidden = groupCount === 0;
      shown += groupCount;
    }
    status.textContent = "Найдено позиций: " + shown;
    empty.hidden = shown > 0;
  }

  priceSearch.addEventListener("submit", (event) => event.preventDefault());
  query.addEventListener("input", filterPrices);
  category.addEventListener("change", filterPrices);
  document.querySelector("[data-price-categories]").addEventListener("click", (event) => {
    if (!event.target.closest("a")) return;
    query.value = "";
    category.value = "";
    filterPrices();
  });
  priceSearch.hidden = false;
  filterPrices();
}
