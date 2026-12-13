/**
 * Main Application Entry
 * - Hydrates personalized content from window.BIRTHDAY_CONFIG
 * - Initializes animations, interactive envelope, cake confetti & music playlist
 */
(function () {
  function resolvePath(obj, dotPath) {
    return dotPath.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function hydrateConfig(config) {
    if (!config) return;

    if (config.name) {
      document.title = `Happy Birthday, ${config.name} — A Little Surprise For You`;
    }

    document.querySelectorAll("[data-config]").forEach((el) => {
      const path = el.getAttribute("data-config");
      const val = resolvePath(config, path);
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    if (Array.isArray(config.photos)) {
      document.querySelectorAll("[data-photo-index]").forEach((img) => {
        const idx = Number(img.getAttribute("data-photo-index"));
        const item = config.photos[idx];
        if (!item) return;
        if (item.src) img.src = item.src;
        if (item.alt) img.alt = item.alt;
        if (item.position) img.style.objectPosition = item.position;
      });

      document.querySelectorAll("[data-photo-caption]").forEach((captionEl) => {
        const idx = Number(captionEl.getAttribute("data-photo-caption"));
        const item = config.photos[idx];
        if (item && typeof item.caption === "string") {
          captionEl.textContent = item.caption;
        }
      });
    }

    const paragraphsWrap = document.getElementById("letter-paragraphs");
    if (paragraphsWrap && Array.isArray(config.magicSection?.letterParagraphs)) {
      paragraphsWrap.innerHTML = "";
      config.magicSection.letterParagraphs.forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        paragraphsWrap.appendChild(p);
      });
    }
  }

  function setupInteractions(config, animations, music) {
    const beginBtn = document.getElementById("begin-surprise-btn");
    if (beginBtn) {
      beginBtn.addEventListener("click", (event) => {
        event.preventDefault();
        music.startOnInteraction();

        if (document.body.classList.contains("is-locked")) {
          document.body.classList.remove("is-locked");
          document.querySelectorAll("[data-photo-index]").forEach((img) => {
            img.loading = "eager";
          });
          // Re-measure canvases after unlocking Sections 2-4
          window.dispatchEvent(new Event("resize"));
        }

        const momentsSection = document.getElementById("moments");
        if (momentsSection) {
          momentsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    const envelopeBtn = document.getElementById("envelope-trigger");
    const secretPanel = document.getElementById("secret-wish-panel");
    const envelopeLabel = document.getElementById("envelope-label");

    if (envelopeBtn && secretPanel) {
      envelopeBtn.addEventListener("click", () => {
        const isOpen = envelopeBtn.getAttribute("aria-expanded") === "true";
        const nextOpen = !isOpen;
        envelopeBtn.setAttribute("aria-expanded", String(nextOpen));
        envelopeBtn.classList.toggle("is-open", nextOpen);
        secretPanel.hidden = !nextOpen;

        if (envelopeLabel && config.magicSection) {
          envelopeLabel.textContent = nextOpen
            ? config.magicSection.envelopeOpenedLabel
            : config.magicSection.envelopeClosedLabel;
        }
      });
    }

    const cakeBtn = document.getElementById("cake-celebrate-btn");
    const cakeHint = document.getElementById("cake-hint");
    const wishBlessing = document.getElementById("wish-blessing");
    const wishMessages = [
      "✦ Wish sent to the stars! May every dream in your heart bloom brightly this year. ✦",
      "✦ Like sakura in spring and floating lanterns at dusk, magic is always finding its way to you. ✦",
      "✦ Wishing you endless laughter, warm mornings, and storybook adventures ahead! ✦",
      "✦ Every little star tonight is cheering for your happiest year yet! ✦"
    ];
    let wishCount = 0;

    if (cakeBtn) {
      cakeBtn.addEventListener("click", () => {
        music.startOnInteraction();

        // Retrigger golden halo & candle flare animation on each tap
        cakeBtn.classList.remove("is-wished");
        void cakeBtn.offsetWidth;
        cakeBtn.classList.add("is-wished");

        // Double celebratory wave of pastel + golden starlight confetti
        animations.launchConfettiBurst(85, 0.36);
        window.setTimeout(() => {
          animations.launchConfettiBurst(55, 0.28);
        }, 280);

        if (wishBlessing) {
          wishBlessing.textContent = wishMessages[wishCount % wishMessages.length];
          wishBlessing.hidden = false;
          // Retrigger unfold animation when cycling wishes
          wishBlessing.style.animation = "none";
          void wishBlessing.offsetWidth;
          wishBlessing.style.animation = "";
        }

        if (cakeHint) {
          cakeHint.textContent = "Tap again for another wish & starlight burst";
        }
        wishCount += 1;
      });
    }
  }

  function boot() {
    const config = window.BIRTHDAY_CONFIG || {};
    hydrateConfig(config);

    const animations = window.BirthdayAnimations.createAnimationsController();
    animations.init();

    const music = window.BirthdayMusic.createMusicController(config.music || {});
    music.init();

    setupInteractions(config, animations, music);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
