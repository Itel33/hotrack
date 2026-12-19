const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-nav");

menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }
});

document.querySelectorAll(".event-carousel").forEach((carousel) => {
  const track = carousel.querySelector(".event-grid");
  const cards = [...carousel.querySelectorAll(".event-card")];
  const previous = carousel.querySelector(".carousel-prev");
  const next = carousel.querySelector(".carousel-next");
  const status = carousel.querySelector(".carousel-status");
  let requestedPageIndex = 0;
  let scrollTimeout;

  const getLayout = () => {
    const cardWidth = cards[0]?.getBoundingClientRect().width || 0;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const cardStep = cardWidth + gap;
    const hasLayout = track.clientWidth > 0 && cardWidth > 0;
    const cardsPerPage = hasLayout
      ? Math.max(1, Math.floor((track.clientWidth + gap) / cardStep + 0.01))
      : 3;
    return {
      pageWidth: cardStep * cardsPerPage,
      pageCount: Math.max(1, Math.ceil(cards.length / cardsPerPage))
    };
  };

  const getCurrentPageIndex = ({ pageWidth, pageCount }) => {
    const isAtEnd = track.clientWidth > 0
      && track.scrollWidth > track.clientWidth
      && track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    return isAtEnd
      ? pageCount - 1
      : Math.min(pageCount - 1, Math.round(track.scrollLeft / (pageWidth || 1)));
  };

  const updateStatus = () => {
    const layout = getLayout();
    const pageIndex = getCurrentPageIndex(layout);
    status.textContent = `${String(pageIndex + 1).padStart(2, "0")} / ${String(layout.pageCount).padStart(2, "0")}`;
  };

  const goToPage = (direction) => {
    const layout = getLayout();
    requestedPageIndex = Math.max(
      0,
      Math.min(layout.pageCount - 1, requestedPageIndex + direction)
    );
    track.scrollTo({ left: layout.pageWidth * requestedPageIndex, behavior: "smooth" });
  };

  previous.addEventListener("click", () => goToPage(-1));
  next.addEventListener("click", () => goToPage(1));
  track.addEventListener("scroll", () => {
    updateStatus();
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      requestedPageIndex = getCurrentPageIndex(getLayout());
    }, 200);
  }, { passive: true });
  window.addEventListener("resize", () => {
    requestedPageIndex = getCurrentPageIndex(getLayout());
    updateStatus();
  });
  updateStatus();
});

const archiveTabs = [...document.querySelectorAll(".archive-tab")];

archiveTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    archiveTabs.forEach((item) => {
      const isCurrent = item === tab;
      item.classList.toggle("is-active", isCurrent);
      item.setAttribute("aria-selected", String(isCurrent));
    });

    document.querySelectorAll(".archive-panel").forEach((panel) => {
      const isCurrent = panel.id === `${tab.dataset.tab}-panel`;
      panel.hidden = !isCurrent;
      panel.classList.toggle("is-active", isCurrent);
    });
  });
});
