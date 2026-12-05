(() => {
  "use strict";

  const LOGIN_HREF = "/ski-forum/login.php";

  function searchUrl(query) {
    const params = new URLSearchParams({ q: `site:snowheads.com ${query}`.trim() });
    return `https://www.google.com/search?${params}`;
  }

  function topLevel(element) {
    let node = element;
    while (node && node.parentElement !== document.body) node = node.parentElement;
    return node;
  }

  function anchor(href, label) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    return link;
  }

  function homeLogo() {
    const link = anchor("https://snowheads.com/", "");
    link.className = "snowmobile-header-logo";
    link.setAttribute("aria-label", "Snowheads home");
    link.title = "Snowheads home";

    const image = document.createElement("img");
    image.src = "/ski-forum/designLab/s_for_snowHeads_dotcom.png";
    image.alt = "";
    link.append(image);
    return link;
  }

  function enhanceHeader() {
    if (document.querySelector(".snowmobile-toolbar")) return;

    const corner = document.querySelector("#topCorner");
    if (corner && !corner.querySelector(".snowmobile-header-logo")) {
      corner.append(homeLogo());
    }
    const legacy = corner
      ? null
      : topLevel(document.querySelector("img[src*='ski-club']") || document.querySelector("input[name='username']"));

    const toolbar = document.createElement("div");
    toolbar.className = "snowmobile-toolbar";

    const menuButton = document.createElement("button");
    menuButton.className = "snowmobile-icon-control snowmobile-menu-toggle";
    menuButton.type = "button";
    menuButton.textContent = "Menu";
    menuButton.setAttribute("aria-label", "Open menu");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-controls", "snowmobile-menu");

    const menu = document.createElement("nav");
    menu.className = "snowmobile-menu";
    menu.id = "snowmobile-menu";
    menu.setAttribute("aria-label", "Site menu");
    menu.hidden = true;

    const themeToggle = document.createElement("button");
    themeToggle.className = "snowmobile-theme-toggle";
    themeToggle.type = "button";
    themeToggle.setAttribute("role", "switch");
    const themeLabel = document.createElement("span");
    themeLabel.className = "snowmobile-theme-label";
    themeLabel.textContent = "Dark mode";
    const themeTrack = document.createElement("span");
    themeTrack.className = "snowmobile-theme-track";
    themeTrack.setAttribute("aria-hidden", "true");
    themeToggle.append(themeLabel, themeTrack);
    menu.append(themeToggle);
    themeToggle.addEventListener("click", () => window.SnowmobileTheme?.toggle());

    const addMenuSection = (label, links) => {
      if (!links.length) return;
      const heading = document.createElement("div");
      heading.className = "snowmobile-menu-heading";
      heading.textContent = label;
      menu.append(heading, ...links);
    };

    const accountLink = document.querySelector("#menu_container a[href*='payments.php'], #topCorner a[href*='payments.php']");
    const loggedIn = Boolean(accountLink);

    const searchLink = anchor(searchUrl(""), "Search");
    searchLink.classList.add("snowmobile-icon-control", "snowmobile-search-control");
    searchLink.setAttribute("aria-label", "Search Snowheads with Google");
    searchLink.title = "Search Snowheads with Google";
    searchLink.setAttribute("aria-controls", "snowmobile-search");
    searchLink.setAttribute("aria-expanded", "false");

    const searchField = document.createElement("div");
    searchField.className = "snowmobile-search";
    searchField.id = "snowmobile-search";
    searchField.setAttribute("role", "search");
    searchField.hidden = true;
    const searchInput = document.createElement("input");
    searchInput.className = "snowmobile-search-input";
    searchInput.type = "search";
    searchInput.enterKeyHint = "search";
    searchInput.autocomplete = "off";
    searchInput.placeholder = "Search Snowheads";
    searchInput.setAttribute("aria-label", "Search Snowheads with Google");
    const searchGo = document.createElement("button");
    searchGo.className = "snowmobile-search-go";
    searchGo.type = "button";
    searchGo.setAttribute("aria-label", "Search");
    searchGo.title = "Search";
    const searchClose = document.createElement("button");
    searchClose.className = "snowmobile-search-close";
    searchClose.type = "button";
    searchClose.setAttribute("aria-label", "Close search");
    searchClose.title = "Close search";
    searchField.append(searchInput, searchGo, searchClose);

    const openSearch = () => {
      searchField.hidden = false;
      searchLink.setAttribute("aria-expanded", "true");
      toolbar.classList.add("snowmobile-searching");
      searchInput.focus();
    };
    const closeSearch = () => {
      searchField.hidden = true;
      searchLink.setAttribute("aria-expanded", "false");
      toolbar.classList.remove("snowmobile-searching");
      searchInput.value = "";
    };

    const submitSearch = () => {
      const query = searchInput.value.trim();
      if (!query) {
        searchInput.focus();
        return;
      }
      window.location.assign(searchUrl(query));
    };

    searchLink.addEventListener("click", (event) => {
      event.preventDefault();
      openSearch();
    });
    searchGo.addEventListener("click", submitSearch);
    searchClose.addEventListener("click", closeSearch);
    searchInput.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      submitSearch();
    });

    if (loggedIn) {
      const linksIn = (id) => [...(document.querySelector(`#${id}`)?.querySelectorAll("a[href]") || [])];
      addMenuSection("User Facilities", linksIn("UFmenushell"));
      addMenuSection("snowBase", linksIn("SBmenushell"));

      const logoutLink = document.querySelector("#menu_container a[href*='logout=true']");
      if (logoutLink) {
        logoutLink.textContent = "Log out";
        addMenuSection("Account", [logoutLink]);
      }

      const messagesLink = document.querySelector("#menu_container a[href*='privmsg.php']");
      if (messagesLink) {
        messagesLink.classList.add("snowmobile-icon-control", "snowmobile-messages-control");
        messagesLink.setAttribute("aria-label", "Messages");
        messagesLink.title = "Send and read messages";
        toolbar.append(messagesLink);
      }

      accountLink.classList.add("snowmobile-icon-control", "snowmobile-account-control");
      accountLink.setAttribute("aria-label", "snowAccount");
      accountLink.title = "snowAccount";
      accountLink.replaceChildren();
      const label = document.createElement("span");
      label.className = "snowmobile-visually-hidden";
      label.textContent = "snowAccount";
      accountLink.append(label);
      toolbar.append(accountLink);
    } else {
      addMenuSection("snowHeads", [
        anchor("/ski-forum/snow_reports.php", "Snow Reports"),
        anchor("/ski-forum/faq.php", "FAQ"),
        anchor("/ski-forum/profile.php?mode=register", "Register"),
        anchor(LOGIN_HREF, "Log in"),
      ]);

      const loginLink = anchor(LOGIN_HREF, "");
      loginLink.className = "snowmobile-icon-control snowmobile-account-control";
      loginLink.setAttribute("aria-label", "Log in");
      loginLink.title = "Log in";
      toolbar.append(loginLink);
    }

    toolbar.prepend(searchLink);
    toolbar.insertBefore(menuButton, toolbar.firstChild);
    toolbar.append(menu);
    document.body.append(searchField);

    menuButton.addEventListener("click", () => {
      const opening = menu.hidden;
      menu.hidden = !opening;
      menuButton.setAttribute("aria-expanded", String(opening));
      menuButton.setAttribute("aria-label", opening ? "Close menu" : "Open menu");
    });
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("pointerdown", (event) => {
      if (!toolbar.contains(event.target) && !menu.hidden) closeMenu();
      if (!searchField.contains(event.target) && event.target !== searchLink && !searchField.hidden) {
        closeSearch();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (!menu.hidden) {
          closeMenu();
          menuButton.focus();
        }
        if (!searchField.hidden) {
          closeSearch();
          searchLink.focus();
        }
      }
    });

    function closeMenu() {
      menu.hidden = true;
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open menu");
    }

    if (corner) {
      corner.append(toolbar);
      window.SnowmobileTheme?.get();
      enhanceQuickNavigation();
      return;
    }

    const bar = document.createElement("div");
    bar.className = "snowmobile-bar";
    bar.append(homeLogo(), toolbar);

    if (legacy) {
      legacy.classList.add("snowmobile-legacy-header");
      legacy.before(bar);
    } else {
      document.body.prepend(bar);
    }
    window.SnowmobileTheme?.get();
    enhanceQuickNavigation();
  }

  function enhanceQuickNavigation() {
    const label = [...document.querySelectorAll("#pagebody .gensmall")]
      .find((element) => /^last visit\s*:/i.test(element.textContent.trim()));
    const row = label?.closest("tr");
    if (!label || !row) return;

    const links = [...row.querySelectorAll("a.gensmall[href]")].filter((link) =>
      /^(?:new posts|your posts|unanswered posts)$/i.test(link.textContent.trim()),
    );
    const navigation = row.closest("table");
    const labelCell = label.closest("td");
    const linksCell = links[0]?.closest("td");
    if (links.length !== 3 || !navigation || !labelCell || !linksCell) return;

    const quickLinks = document.createElement("div");
    quickLinks.className = "snowmobile-quick-links";
    links.forEach((link) => {
      link.classList.add("snowmobile-quick-link");
      quickLinks.append(link);
    });

    navigation.classList.add("snowmobile-quick-navigation");
    label.classList.add("snowmobile-last-visit");
    labelCell.replaceChildren(label);
    linksCell.replaceChildren(quickLinks);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enhanceHeader, { once: true });
  } else {
    enhanceHeader();
  }
})();
