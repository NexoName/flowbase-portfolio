/* ==========================================================================
   Flowbase — Shared interactions
   Announcement bar, header, mobile navigation, scroll reveal, workflow tabs,
   pricing billing toggle, feature scroll-spy and footer year.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var $ = function (selector, context) {
    return (context || document).querySelector(selector);
  };
  var $$ = function (selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  };

  /* Footer year ----------------------------------------------------------- */
  $$("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* Announcement bar ------------------------------------------------------ */
  var announcement = $("[data-announcement]");
  var announcementClose = $("[data-dismiss-announcement]");
  var announcementKey = "flowbase-announcement-dismissed";

  if (announcement && announcementClose) {
    var announcementHidden = false;
    try {
      announcementHidden = window.sessionStorage.getItem(announcementKey) === "1";
    } catch (error) {
      announcementHidden = false;
    }

    if (announcementHidden) {
      announcement.hidden = true;
    }

    announcementClose.addEventListener("click", function () {
      announcement.hidden = true;
      try {
        window.sessionStorage.setItem(announcementKey, "1");
      } catch (error) {
        /* Storage can be unavailable in private modes; the bar still closes. */
      }
    });
  }

  /* Header state ---------------------------------------------------------- */
  var header = $("[data-header]");

  if (header) {
    var updateHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* Mobile navigation ----------------------------------------------------- */
  var navToggle = $("[data-nav-toggle]");
  var primaryNav = $("#primary-nav");

  if (header && navToggle && primaryNav) {
    var setNavOpen = function (open, restoreFocus) {
      header.classList.toggle("nav-open", open);
      document.body.classList.toggle("nav-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");

      if (open) {
        var firstLink = $("a", primaryNav);
        if (firstLink) {
          firstLink.focus({ preventScroll: true });
        }
      } else if (restoreFocus) {
        navToggle.focus();
      }
    };

    navToggle.addEventListener("click", function () {
      var isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen, isOpen);
    });

    primaryNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setNavOpen(false, false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setNavOpen(false, true);
      }
    });

    document.addEventListener("click", function (event) {
      if (
        navToggle.getAttribute("aria-expanded") === "true" &&
        !header.contains(event.target)
      ) {
        setNavOpen(false, false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && header.classList.contains("nav-open")) {
        setNavOpen(false, false);
      }
    });
  }

  /* Scroll reveal --------------------------------------------------------- */
  var revealItems = $$(".reveal");

  if (revealItems.length) {
    var prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
      );

      revealItems.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  }

  /* Accessible tabs (workflow on the home page) --------------------------- */
  $$("[data-tabs]").forEach(function (tabs) {
    var tablist = $('[role="tablist"]', tabs);
    var tabButtons = $$('[role="tab"]', tabs);
    var panels = $$('[role="tabpanel"]', tabs);

    if (!tablist || !tabButtons.length) {
      return;
    }

    var activateTab = function (tab, moveFocus) {
      tabButtons.forEach(function (button) {
        var selected = button === tab;
        var panel = document.getElementById(button.getAttribute("aria-controls"));

        button.setAttribute("aria-selected", String(selected));
        button.tabIndex = selected ? 0 : -1;

        if (panel) {
          panel.hidden = !selected;
        }
      });

      if (moveFocus) {
        tab.focus();
      }
    };

    var initialTab =
      tabButtons.filter(function (button) {
        return button.getAttribute("aria-selected") === "true";
      })[0] || tabButtons[0];

    activateTab(initialTab, false);

    tabButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        activateTab(button, false);
      });
    });

    tablist.addEventListener("keydown", function (event) {
      var currentIndex = tabButtons.indexOf(document.activeElement);
      var lastIndex = tabButtons.length - 1;
      var nextIndex = null;

      if (currentIndex < 0) {
        return;
      }

      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1;
          break;
        case "ArrowLeft":
        case "ArrowUp":
          nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1;
          break;
        case "Home":
          nextIndex = 0;
          break;
        case "End":
          nextIndex = lastIndex;
          break;
        default:
          return;
      }

      event.preventDefault();
      activateTab(tabButtons[nextIndex], true);
    });

    /* Safety: make sure no extra panel stays visible. */
    panels.forEach(function (panel, index) {
      if (tabButtons[index]) {
        panel.hidden =
          tabButtons[index].getAttribute("aria-selected") !== "true";
      }
    });
  });

  /* Pricing billing toggle ------------------------------------------------ */
  $$("[data-billing-root]").forEach(function (billingRoot) {
    var options = $$("[data-billing-option]", billingRoot);

    if (!options.length) {
      return;
    }

    var applyBilling = function (mode) {
      var isAnnual = mode === "annual";
      billingRoot.dataset.billing = isAnnual ? "annual" : "monthly";

      options.forEach(function (option) {
        var active = option.dataset.billingOption === mode;
        option.setAttribute("aria-pressed", String(active));
      });

      $$("[data-price]", billingRoot).forEach(function (price) {
        var nextValue = isAnnual ? price.dataset.annual : price.dataset.monthly;
        if (typeof nextValue === "string") {
          price.textContent = nextValue;
        }
      });

      $$("[data-billing-note]", billingRoot).forEach(function (note) {
        var nextNote = isAnnual ? note.dataset.annualNote : note.dataset.monthlyNote;
        if (typeof nextNote === "string") {
          note.textContent = nextNote;
        }
      });
    };

    options.forEach(function (option) {
      option.addEventListener("click", function () {
        applyBilling(option.dataset.billingOption);
      });
    });

    applyBilling(billingRoot.dataset.billing === "annual" ? "annual" : "monthly");
  });

  /* Feature page scroll-spy ----------------------------------------------- */
  var spyNav = $("[data-spy]");

  if (spyNav && "IntersectionObserver" in window) {
    var spyLinks = $$("a[href^='#']", spyNav);
    var spySections = spyLinks
      .map(function (link) {
        return document.getElementById(link.getAttribute("href").slice(1));
      })
      .filter(Boolean);

    if (spySections.length) {
      var setActiveLink = function (id) {
        spyLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
        });
      };

      var spyObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveLink(entry.target.id);
            }
          });
        },
        { rootMargin: "-38% 0px -55% 0px", threshold: 0 }
      );

      spySections.forEach(function (section) {
        spyObserver.observe(section);
      });
    }
  }

  /* Keep the page class useful for CSS feature checks. */
  root.classList.add("js-ready");
})();
