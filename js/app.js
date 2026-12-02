(() => {
  "use strict";

  const slides = Array.from(document.querySelectorAll(".slide"));
  const TOTAL_SLIDES = slides.length;

  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const progressBar = document.getElementById("progressBar");
  const dotsWrap = document.getElementById("dots");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const attackTerminal = document.getElementById("attackTerminal");
  const phishingFeedback = document.getElementById("phishingFeedback");
  const samplePassword = document.getElementById("samplePassword");
  const meterFill = document.getElementById("meterFill");
  const strengthLabel = document.getElementById("strengthLabel");
  const strengthTips = document.getElementById("strengthTips");
  const matrixBg = document.getElementById("matrixBg");

  let current = 0;
  let terminalStarted = false;
  let statsAnimated = false;
  let transitioning = false;

  function initMatrix() {
    if (!matrixBg) return;
    const canvas = document.createElement("canvas");
    matrixBg.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let cols = 0;
    let drops = [];
    const chars = "01<>#$%&*ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@";
    const soft = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const gap = soft ? 22 : 16;
      cols = Math.max(8, Math.floor(w / gap));
      drops = Array.from({ length: cols }, () => Math.random() * -50);
      canvas.dataset.gap = String(gap);
    }

    function draw() {
      const gap = Number(canvas.dataset.gap) || 16;
      ctx.fillStyle = soft ? "rgba(5, 8, 5, 0.12)" : "rgba(5, 8, 5, 0.07)";
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < drops.length; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        const x = i * gap;
        const y = drops[i] * gap;
        const head = Math.random() > 0.92;
        ctx.fillStyle = head ? "#ffffff" : i % 7 === 0 ? "#ff3355" : "#00ff88";
        ctx.globalAlpha = head ? 0.95 : 0.55 + Math.random() * 0.35;
        ctx.font = `${soft ? 12 : 14}px Share Tech Mono, monospace`;
        ctx.fillText(ch, x, y);
        if (y > h && Math.random() > (soft ? 0.96 : 0.975)) drops[i] = 0;
        drops[i] += soft ? 0.65 : 1.05;
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  function fillCodeRain() {
    const el = document.getElementById("codeRain1");
    if (!el) return;
    const lines = [];
    for (let i = 0; i < 16; i++) {
      lines.push(
        Array.from({ length: 20 }, () => (Math.random() > 0.5 ? "1" : "0")).join("")
      );
    }
    el.textContent = lines.join("\n");
  }

  function restartCssAnimation(el) {
    if (!el) return;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  }

  function buildDots() {
    dotsWrap.innerHTML = "";
    for (let i = 0; i < TOTAL_SLIDES; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dot";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-label", `Go to slide ${i + 1}`);
      btn.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(btn);
    }
  }

  function clearSlideState(slide) {
    slide.classList.remove("is-active", "is-enter", "is-leave");
  }

  function goTo(index) {
    if (index < 0 || index >= TOTAL_SLIDES || index === current || transitioning) {
      updateChrome();
      return;
    }

    const prev = slides[current];
    const next = slides[index];
    current = index;
    transitioning = true;

    clearSlideState(prev);
    clearSlideState(next);
    prev.classList.add("is-leave");
    next.classList.add("is-enter");

    // Restart staggered item animations on the incoming slide
    next.querySelectorAll(".anim-item").forEach((item) => restartCssAnimation(item));

    const finish = () => {
      clearSlideState(prev);
      clearSlideState(next);
      next.classList.add("is-active");
      transitioning = false;
      updateChrome();
      onSlideEnter(current);
    };

    window.setTimeout(finish, 520);
    updateChrome();
  }

  function updateChrome() {
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === TOTAL_SLIDES - 1;
    nextBtn.textContent = current === TOTAL_SLIDES - 1 ? "End" : "Next →";
    progressBar.style.width = `${((current + 1) / TOTAL_SLIDES) * 100}%`;
    Array.from(dotsWrap.children).forEach((dot, i) => {
      dot.setAttribute("aria-selected", i === current ? "true" : "false");
    });
  }

  function onSlideEnter(index) {
    if (index === 0) {
      restartCssAnimation(document.querySelector(".credits-hero"));
      restartCssAnimation(document.querySelector(".hacker-svg"));
      fillCodeRain();
    }
    if (index === 1) startTerminal();
    if (index === 4) animateStats();
    if (index === 6) {
      document.querySelectorAll(".closing-name, .thanks, .thanks-sub").forEach(restartCssAnimation);
    }
  }

  prevBtn.addEventListener("click", () => goTo(current - 1));
  nextBtn.addEventListener("click", () => {
    if (current < TOTAL_SLIDES - 1) goTo(current + 1);
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
      case " ":
        e.preventDefault();
        if (current < TOTAL_SLIDES - 1) goTo(current + 1);
        break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault();
        goTo(current - 1);
        break;
      case "Home":
        e.preventDefault();
        goTo(0);
        break;
      case "End":
        e.preventDefault();
        goTo(TOTAL_SLIDES - 1);
        break;
      case "f":
      case "F":
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          toggleFullscreen();
        }
        break;
      case "Escape":
        if (document.fullscreenElement) document.exitFullscreen();
        break;
      default:
        break;
    }
  });

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  fullscreenBtn.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", () => {
    const on = Boolean(document.fullscreenElement);
    document.body.classList.toggle("fullscreen-mode", on);
    fullscreenBtn.textContent = on ? "Exit Full" : "Fullscreen";
    fullscreenBtn.setAttribute("aria-pressed", on ? "true" : "false");
  });

  function startTerminal() {
    if (!attackTerminal) return;
    terminalStarted = true;
    const lines = [
      { t: "> scan_targets --mode stealth", c: "" },
      { t: "> found 3 weak endpoints...", c: "" },
      { t: "> inject phishing_payload.js", c: "err" },
      { t: "> waiting for credentials...", c: "err" },
      { t: "> BLOCKED: user refused the link", c: "" },
      { t: "> tip: strong habits stop attacks", c: "" },
    ];
    let i = 0;
    attackTerminal.innerHTML = "";

    function typeLine() {
      if (i >= lines.length) return;
      const row = document.createElement("div");
      if (lines[i].c) row.className = lines[i].c;
      attackTerminal.appendChild(row);
      let j = 0;
      const text = lines[i].t;
      const tick = setInterval(() => {
        row.textContent = text.slice(0, j + 1);
        j++;
        if (j >= text.length) {
          clearInterval(tick);
          i++;
          setTimeout(typeLine, 220);
        }
      }, 16);
    }
    typeLine();
  }

  function resetPhishingDemo() {
    document.querySelectorAll(".email-card").forEach((c) => {
      c.classList.remove("correct", "wrong", "revealed");
      c.disabled = false;
    });
    if (phishingFeedback) {
      phishingFeedback.className = "demo-feedback";
      phishingFeedback.textContent = "";
    }
  }

  document.querySelectorAll(".email-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".email-card").forEach((c) => {
        c.classList.remove("correct", "wrong");
        c.classList.add("revealed");
        c.disabled = true;
      });
      const safe = card.dataset.safe === "true";
      if (safe) {
        card.classList.add("correct");
        phishingFeedback.className = "demo-feedback ok";
        phishingFeedback.textContent =
          "Correct! Real companies do not ask for your password by email.";
      } else {
        card.classList.add("wrong");
        document.querySelector('.email-card[data-safe="true"]').classList.add("correct");
        phishingFeedback.className = "demo-feedback bad";
        phishingFeedback.textContent =
          "That was phishing! Urgent words + strange link + password request = danger.";
      }
      const retry = document.getElementById("phishingRetry");
      if (retry) retry.hidden = false;
    });
  });

  const phishingRetry = document.getElementById("phishingRetry");
  if (phishingRetry) {
    phishingRetry.addEventListener("click", () => {
      resetPhishingDemo();
      phishingRetry.hidden = true;
    });
  }

  function scorePassword(pw) {
    if (!pw) {
      return { score: 0, label: "Select a sample password", color: "#ff3355", tips: [] };
    }
    let score = 0;
    const tips = [];
    if (pw.length >= 8) score += 20;
    else tips.push("Use at least 8 characters (12+ is better).");
    if (pw.length >= 12) score += 15;
    if (pw.length >= 16) score += 10;
    if (/[a-z]/.test(pw)) score += 10;
    else tips.push("Add lowercase letters.");
    if (/[A-Z]/.test(pw)) score += 10;
    else tips.push("Add uppercase letters.");
    if (/\d/.test(pw)) score += 10;
    else tips.push("Add numbers.");
    if (/[^A-Za-z0-9]/.test(pw)) score += 15;
    else tips.push("Add symbols (!@#$).");
    if (pw.includes("-") && pw.split("-").length >= 3) score += 10;

    const common = ["123456", "password", "qwerty", "111111", "abc123", "admin"];
    if (common.includes(pw.toLowerCase())) {
      score = Math.min(score, 15);
      tips.unshift("This sample is very common — hackers try it first.");
    }

    score = Math.max(0, Math.min(100, score));
    let label;
    let color;
    if (score < 30) {
      label = "Very Weak";
      color = "#ff3355";
    } else if (score < 50) {
      label = "Weak";
      color = "#ff6b35";
    } else if (score < 70) {
      label = "Okay";
      color = "#ffb020";
    } else if (score < 85) {
      label = "Strong";
      color = "#7CFF67";
    } else {
      label = "Excellent";
      color = "#00ff88";
    }
    if (tips.length === 0) tips.push("Great sample! Still never reuse a real password.");
    return { score, label, color, tips };
  }

  function renderStrength(pw) {
    const result = scorePassword(pw);
    meterFill.style.width = `${result.score}%`;
    meterFill.style.background = result.color;
    strengthLabel.textContent = pw ? `${result.label} (${result.score}/100)` : result.label;
    strengthLabel.style.color = result.color;
    strengthTips.innerHTML = result.tips.map((t) => `<li>${t}</li>`).join("");
  }

  document.querySelectorAll("#sampleChips button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#sampleChips button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const sample = btn.dataset.sample;
      samplePassword.value = sample;
      renderStrength(sample);
    });
  });

  samplePassword.addEventListener("input", () => {
    document.querySelectorAll("#sampleChips button").forEach((b) => b.classList.remove("active"));
    renderStrength(samplePassword.value);
  });

  function animateStats() {
    if (statsAnimated) {
      document.querySelectorAll(".stat-num").forEach((el) => {
        el.textContent = String(el.dataset.count || 0);
      });
      return;
    }
    statsAnimated = true;
    document.querySelectorAll(".stat-num").forEach((el) => {
      const target = Number(el.dataset.count) || 0;
      const duration = 1100;
      const start = performance.now();
      function frame(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  let touchX = null;
  document.getElementById("slide-viewport").addEventListener(
    "touchstart",
    (e) => {
      touchX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );
  document.getElementById("slide-viewport").addEventListener(
    "touchend",
    (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].screenX - touchX;
      touchX = null;
      if (Math.abs(dx) < 60) return;
      if (dx < 0) goTo(current + 1);
      else goTo(current - 1);
    },
    { passive: true }
  );

  // Init
  slides.forEach((slide, i) => {
    slide.classList.remove("is-active", "is-enter", "is-leave", "active");
    if (i === 0) slide.classList.add("is-active");
  });
  buildDots();
  updateChrome();
  fillCodeRain();
  initMatrix();
  renderStrength("");
})();
