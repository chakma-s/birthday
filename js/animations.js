/**
 * Pastel Ambient Particles, Scroll-Activated Sakura Snowfall, Scroll Reveals & Finale Confetti
 */
window.BirthdayAnimations = (function () {
  const PASTEL_PALETTE = [
    "rgba(253, 230, 138, 0.95)",
    "rgba(251, 207, 232, 0.92)",
    "rgba(233, 213, 255, 0.92)",
    "rgba(191, 219, 254, 0.92)",
    "rgba(255, 241, 214, 0.96)",
    "rgba(255, 255, 255, 0.96)"
  ];

  const SAKURA_COLORS = [
    "rgba(252, 231, 243, 0.92)",
    "rgba(251, 207, 232, 0.90)",
    "rgba(249, 168, 212, 0.80)",
    "rgba(255, 255, 255, 0.88)"
  ];

  function createAnimationsController() {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;

    const ambientCanvas = document.getElementById("ambient-particles");
    const ambientCtx = ambientCanvas ? ambientCanvas.getContext("2d") : null;
    let ambientParticles = [];
    let ambientRaf = null;
    let lastSeedWidth = 0;
    let lastSeedHeight = 0;

    const snowfallWrap = document.getElementById("snowfall-sky");
    const snowfallCanvas = document.getElementById("scroll-snowfall");
    const snowfallCtx = snowfallCanvas ? snowfallCanvas.getContext("2d") : null;
    let snowParticles = [];
    let snowfallRaf = null;
    let snowfallActive = false;

    const confettiCanvas = document.getElementById("finale-confetti");
    const confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
    let confettiPieces = [];
    let confettiRaf = null;
    let finaleBurstDone = false;

    function resizeCanvas(canvas, ctx) {
      if (!canvas || !ctx) return { width: 0, height: 0 };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width, height };
    }

    function seedAmbientParticles(width, height) {
      const targetCount = width < 640 ? 12 : 24;
      ambientParticles = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 2 + Math.random() * 4.5,
        vy: -(0.14 + Math.random() * 0.28),
        vx: (Math.random() - 0.5) * 0.18,
        alpha: 0.28 + Math.random() * 0.5,
        color: PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)],
        twinklePhase: Math.random() * Math.PI * 2,
        kind: Math.random() > 0.72 ? "star" : "orb"
      }));
    }

    function seedSnowParticles(width, height) {
      const flakeCount = width < 640 ? 28 : 56;
      snowParticles = Array.from({ length: flakeCount }, (_, idx) => {
        const isSakura = idx % 3 === 0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: isSakura ? 4.2 + Math.random() * 4.2 : 1.8 + Math.random() * 3.4,
          vy: isSakura ? 0.55 + Math.random() * 0.65 : 0.7 + Math.random() * 0.95,
          vx: isSakura ? 0.25 + Math.random() * 0.35 : (Math.random() - 0.5) * 0.25,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.015 + Math.random() * 0.02,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.028,
          alpha: isSakura ? 0.72 + Math.random() * 0.24 : 0.58 + Math.random() * 0.36,
          isSakura,
          isCrystal: !isSakura && Math.random() > 0.76,
          color: isSakura
            ? SAKURA_COLORS[Math.floor(Math.random() * SAKURA_COLORS.length)]
            : "rgba(255, 255, 255, 0.95)"
        };
      });
    }

    function drawFourPointStar(ctx, x, y, r) {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        const outerX = x + Math.cos(angle) * r * 1.6;
        const outerY = y + Math.sin(angle) * r * 1.6;
        const innerAngle = angle + Math.PI / 4;
        const innerX = x + Math.cos(innerAngle) * r * 0.45;
        const innerY = y + Math.sin(innerAngle) * r * 0.45;
        if (i === 0) ctx.moveTo(outerX, outerY);
        else ctx.lineTo(outerX, outerY);
        ctx.lineTo(innerX, innerY);
      }
      ctx.closePath();
      ctx.fill();
    }

    function drawSnowCrystal(ctx, x, y, r) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSakuraPetal(ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.radius);
      ctx.bezierCurveTo(
        p.radius * 0.85,
        -p.radius * 0.75,
        p.radius * 0.85,
        p.radius * 0.55,
        0,
        p.radius
      );
      ctx.bezierCurveTo(
        -p.radius * 0.75,
        p.radius * 0.55,
        -p.radius * 0.75,
        -p.radius * 0.75,
        0,
        -p.radius
      );
      ctx.fill();
      ctx.restore();
    }

    function tickAmbient() {
      if (!ambientCanvas || !ambientCtx || reduceMotion || document.hidden) {
        ambientRaf = null;
        return;
      }

      const width = ambientCanvas.clientWidth;
      const height = ambientCanvas.clientHeight;
      ambientCtx.clearRect(0, 0, width, height);

      for (const p of ambientParticles) {
        p.x += p.vx;
        p.y += p.vy;
        p.twinklePhase += 0.025;

        if (p.y < -16) {
          p.y = height + 16;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        const alpha = p.alpha * (0.65 + 0.35 * Math.sin(p.twinklePhase));
        ambientCtx.save();
        ambientCtx.globalAlpha = alpha;
        ambientCtx.fillStyle = p.color;

        if (p.kind === "star") {
          drawFourPointStar(ambientCtx, p.x, p.y, p.radius);
        } else {
          ambientCtx.beginPath();
          ambientCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ambientCtx.fill();
        }
        ambientCtx.restore();
      }

      ambientRaf = window.requestAnimationFrame(tickAmbient);
    }

    function tickSnowfall() {
      if (!snowfallCanvas || !snowfallCtx || reduceMotion || document.hidden || !snowfallActive) {
        snowfallRaf = null;
        return;
      }

      const width = snowfallCanvas.clientWidth;
      const height = snowfallCanvas.clientHeight;
      snowfallCtx.clearRect(0, 0, width, height);

      for (const p of snowParticles) {
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * (p.isSakura ? 0.55 : 0.32);
        p.y += p.vy;
        p.rotation += p.vr;

        if (p.y > height + 18) {
          p.y = -18;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        snowfallCtx.save();
        snowfallCtx.globalAlpha = p.alpha;
        if (p.isSakura) {
          drawSakuraPetal(snowfallCtx, p);
        } else if (p.isCrystal) {
          drawSnowCrystal(snowfallCtx, p.x, p.y, p.radius * 1.35);
        } else {
          snowfallCtx.fillStyle = p.color;
          snowfallCtx.beginPath();
          snowfallCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          snowfallCtx.fill();
        }
        snowfallCtx.restore();
      }

      snowfallRaf = window.requestAnimationFrame(tickSnowfall);
    }

    function syncSnowfallScroll() {
      if (!snowfallWrap || reduceMotion) return;
      const threshold = window.innerHeight * 0.42;
      const shouldShow = window.scrollY >= threshold;
      snowfallWrap.style.opacity = shouldShow ? "1" : "0";

      if (shouldShow && !snowfallActive) {
        snowfallActive = true;
        if (!snowfallRaf) tickSnowfall();
      } else if (!shouldShow && snowfallActive) {
        snowfallActive = false;
      }
    }

    function launchConfettiBurst(count = 46, originYRatio = 0.42) {
      if (!confettiCanvas || !confettiCtx || reduceMotion) return;
      const { width, height } = resizeCanvas(confettiCanvas, confettiCtx);
      const originX = width * 0.5;
      const originY = height * originYRatio;

      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.35;
        const speed = 2.6 + Math.random() * 5.6;
        const shapeRoll = Math.random();
        confettiPieces.push({
          x: originX + (Math.random() - 0.5) * 110,
          y: originY + (Math.random() - 0.5) * 34,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.4,
          gravity: 0.075 + Math.random() * 0.05,
          size: 5 + Math.random() * 6.5,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.14,
          alpha: 1,
          color: PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)],
          isStar: shapeRoll > 0.72,
          isCircle: shapeRoll <= 0.72 && shapeRoll > 0.48
        });
      }

      if (!confettiRaf) {
        confettiRaf = window.requestAnimationFrame(tickConfetti);
      }
    }

    function tickConfetti() {
      if (!confettiCanvas || !confettiCtx || reduceMotion) {
        confettiRaf = null;
        return;
      }

      const width = confettiCanvas.clientWidth;
      const height = confettiCanvas.clientHeight;
      confettiCtx.clearRect(0, 0, width, height);

      confettiPieces = confettiPieces.filter((c) => c.alpha > 0.04 && c.y < height + 30);

      for (const c of confettiPieces) {
        c.vx *= 0.992;
        c.vy += c.gravity;
        c.x += c.vx;
        c.y += c.vy;
        c.rotation += c.vr;
        if (c.y > height * 0.72) {
          c.alpha -= 0.016;
        }

        confettiCtx.save();
        confettiCtx.globalAlpha = Math.max(0, c.alpha);
        confettiCtx.translate(c.x, c.y);
        confettiCtx.rotate(c.rotation);
        confettiCtx.fillStyle = c.color;

        if (c.isStar) {
          drawFourPointStar(confettiCtx, 0, 0, c.size * 0.55);
        } else if (c.isCircle) {
          confettiCtx.beginPath();
          confettiCtx.arc(0, 0, c.size * 0.45, 0, Math.PI * 2);
          confettiCtx.fill();
        } else {
          confettiCtx.fillRect(-c.size * 0.5, -c.size * 0.28, c.size, c.size * 0.56);
        }
        confettiCtx.restore();
      }

      if (confettiPieces.length > 0) {
        confettiRaf = window.requestAnimationFrame(tickConfetti);
      } else {
        confettiCtx.clearRect(0, 0, width, height);
        confettiRaf = null;
      }
    }

    function setupScrollReveals() {
      const revealItems = document.querySelectorAll(".reveal-item");
      if (!revealItems.length) return;

      if (reduceMotion || typeof IntersectionObserver === "undefined") {
        revealItems.forEach((el) => el.classList.add("is-visible"));
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const delay = Number(entry.target.getAttribute("data-reveal-delay") || 0);
            entry.target.style.transitionDelay = `${delay}ms`;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.16, rootMargin: "0px 0px -30px 0px" }
      );

      revealItems.forEach((el) => observer.observe(el));

      const finaleSection = document.getElementById("finale");
      if (finaleSection) {
        const finaleObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting && !finaleBurstDone) {
                finaleBurstDone = true;
                launchConfettiBurst(52, 0.38);
                finaleObserver.disconnect();
              }
            });
          },
          { threshold: 0.38 }
        );
        finaleObserver.observe(finaleSection);
      }
    }

    function handleResize() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const significantResize =
        !lastSeedWidth ||
        Math.abs(vw - lastSeedWidth) > 20 ||
        Math.abs(vh - lastSeedHeight) > 140;

      if (ambientCanvas && ambientCtx && !reduceMotion) {
        const { width, height } = resizeCanvas(ambientCanvas, ambientCtx);
        if (significantResize) seedAmbientParticles(width, height);
      }
      if (snowfallCanvas && snowfallCtx && !reduceMotion) {
        const { width, height } = resizeCanvas(snowfallCanvas, snowfallCtx);
        if (significantResize) seedSnowParticles(width, height);
      }
      if (confettiCanvas && confettiCtx) {
        resizeCanvas(confettiCanvas, confettiCtx);
      }

      if (significantResize) {
        lastSeedWidth = vw;
        lastSeedHeight = vh;
      }
    }

    function handleMotionChange() {
      reduceMotion = motionQuery.matches;
      if (reduceMotion) {
        if (ambientRaf) window.cancelAnimationFrame(ambientRaf);
        if (snowfallRaf) window.cancelAnimationFrame(snowfallRaf);
        if (confettiRaf) window.cancelAnimationFrame(confettiRaf);
        ambientRaf = null;
        snowfallRaf = null;
        confettiRaf = null;
        snowfallActive = false;
        if (ambientCanvas && ambientCtx) {
          ambientCtx.clearRect(0, 0, ambientCanvas.clientWidth, ambientCanvas.clientHeight);
        }
        if (snowfallCanvas && snowfallCtx) {
          snowfallCtx.clearRect(0, 0, snowfallCanvas.clientWidth, snowfallCanvas.clientHeight);
        }
        if (confettiCanvas && confettiCtx) {
          confettiCtx.clearRect(0, 0, confettiCanvas.clientWidth, confettiCanvas.clientHeight);
        }
        document.querySelectorAll(".reveal-item").forEach((el) => el.classList.add("is-visible"));
      } else {
        handleResize();
        if (!ambientRaf) tickAmbient();
        syncSnowfallScroll();
      }
    }

    function init() {
      setupScrollReveals();
      handleResize();

      if (!reduceMotion && ambientCanvas && ambientCtx) {
        tickAmbient();
      }

      syncSnowfallScroll();
      window.addEventListener("scroll", syncSnowfallScroll, { passive: true });
      window.addEventListener("resize", handleResize);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && !reduceMotion) {
          if (!ambientRaf && ambientCanvas) tickAmbient();
          if (snowfallActive && !snowfallRaf && snowfallCanvas) tickSnowfall();
        }
      });

      if (typeof motionQuery.addEventListener === "function") {
        motionQuery.addEventListener("change", handleMotionChange);
      }
    }

    return {
      init,
      launchConfettiBurst
    };
  }

  return { createAnimationsController };
})();
