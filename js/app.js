(() => {
  "use strict";

  const TOTAL_SLIDES = 7;

  const slides = Array.from(document.querySelectorAll(".slide"));
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const progressBar = document.getElementById("progressBar");
  const dotsWrap = document.getElementById("dots");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const langToggle = document.getElementById("langToggle");
  const notesToggle = document.getElementById("notesToggle");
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

  /* ---------- Matrix rain background ---------- */
  function initMatrix() {
    if (!matrixBg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.createElement("canvas");
    matrixBg.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    let w;
    let h;
    let cols;
    let drops;
    const chars = "01アイウエオカキクケコサシスセソ<>#$%&*ABCDEF";

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      cols = Math.floor(w / 16);
      drops = Array.from({ length: cols }, () => Math.random() * -40);
    }

    function draw() {
      ctx.fillStyle = "rgba(5, 8, 5, 0.08)";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#00ff88";
      ctx.font = "13px Share Tech Mono, monospace";
      for (let i = 0; i < drops.length; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(ch, i * 16, drops[i] * 16);
        if (drops[i] * 16 > h && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  /* ---------- Code rain snippet near hacker ---------- */
  function fillCodeRain() {
    const el = document.getElementById("codeRain1");
    if (!el) return;
    const lines = [];
    for (let i = 0; i < 14; i++) {
      lines.push(
        Array.from({ length: 18 }, () => (Math.random() > 0.5 ? "1" : "0")).join("")
      );
    }
    el.textContent = lines.join("\n");
  }

  /* ---------- Dots ---------- */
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

  /* ---------- Navigation (smooth crossfade) ---------- */
  let transitioning = false;

  function goTo(index) {
    if (index < 0 || index >= TOTAL_SLIDES || index === current || transitioning) {
      updateChrome();
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const prev = slides[current];
    const next = slides[index];
    current = index;

    if (reduceMotion) {
      prev.classList.remove("active", "is-leaving");
      prev.hidden = true;
      next.hidden = false;
      next.classList.add("active");
      updateChrome();
      onSlideEnter(current);
      return;
    }

    transitioning = true;
    next.hidden = false;
    // force reflow so transition runs from rest state
    void next.offsetWidth;
    prev.classList.add("is-leaving");
    prev.classList.remove("active");
    next.classList.add("active");

    const done = () => {
      prev.classList.remove("is-leaving");
      prev.hidden = true;
      transitioning = false;
      updateChrome();
      onSlideEnter(current);
    };

    const onEnd = (e) => {
      if (e.target !== prev || e.propertyName !== "opacity") return;
      prev.removeEventListener("transitionend", onEnd);
      done();
    };
    prev.addEventListener("transitionend", onEnd);
    setTimeout(() => {
      if (transitioning) {
        prev.removeEventListener("transitionend", onEnd);
        done();
      }
    }, 900);

    updateChrome();
  }

  function updateChrome() {
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === TOTAL_SLIDES - 1;
    nextBtn.textContent = current === TOTAL_SLIDES - 1 ? "End" : "Next →";

    const pct = ((current + 1) / TOTAL_SLIDES) * 100;
    progressBar.style.width = `${pct}%`;

    Array.from(dotsWrap.children).forEach((dot, i) => {
      dot.setAttribute("aria-selected", i === current ? "true" : "false");
    });
  }

  function onSlideEnter(index) {
    if (index === 1) startTerminal();
    if (index === 4) animateStats();
  }

  prevBtn.addEventListener("click", () => goTo(current - 1));
  nextBtn.addEventListener("click", () => {
    if (current < TOTAL_SLIDES - 1) goTo(current + 1);
  });

  /* ---------- Keyboard ---------- */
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
      case "n":
      case "N":
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          toggleNotes();
        }
        break;
      case "l":
      case "L":
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          toggleLang();
        }
        break;
      case "Escape":
        if (document.fullscreenElement) document.exitFullscreen();
        break;
      default:
        break;
    }
  });

  /* ---------- Fullscreen ---------- */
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

  /* ---------- Language & notes ---------- */
  function toggleLang() {
    const on = document.body.classList.toggle("show-ar");
    langToggle.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function toggleNotes() {
    const on = document.body.classList.toggle("show-notes");
    notesToggle.setAttribute("aria-pressed", on ? "true" : "false");
  }

  langToggle.addEventListener("click", toggleLang);
  notesToggle.addEventListener("click", toggleNotes);

  /* ---------- Attack terminal animation ---------- */
  function startTerminal() {
    if (terminalStarted || !attackTerminal) return;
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
          setTimeout(typeLine, 280);
        }
      }, 18);
    }
    typeLine();
  }

  /* ---------- Phishing demo ---------- */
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

  /* ---------- Password strength (samples only) ---------- */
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

  /* ---------- Stats counter ---------- */
  function animateStats() {
    if (statsAnimated) return;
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

  /* ---------- Quiz ---------- */
  const quizData = [
    {
      q: "What is phishing?",
      qAr: "ما هو التصيّد الاحتيالي؟",
      options: [
        "A strong password tool",
        "A fake message that steals your info",
        "A type of antivirus",
        "A school Wi-Fi network",
      ],
      answer: 1,
      explain: "Phishing pretends to be trusted so you give away secrets.",
      explainAr: "التصيّد يتظاهر بأنه جهة موثوقة ليسرق معلوماتك.",
    },
    {
      q: "Which password is strongest?",
      qAr: "أي كلمة مرور الأقوى؟",
      options: ["123456", "password", "Summer2024", "correct-horse-battery-staple"],
      answer: 3,
      explain: "Long passphrases are harder to guess than short common words.",
      explainAr: "العبارات الطويلة أصعب من الكلمات القصيرة الشائعة.",
    },
    {
      q: "Should you share your real password in a quiz or chat?",
      qAr: "هل تشارك كلمة مرورك الحقيقية في اختبار أو دردشة؟",
      options: ["Yes, if a friend asks", "Only by email", "Never", "Only on social media"],
      answer: 2,
      explain: "Never share real passwords — use samples for demos only.",
      explainAr: "لا تشارك كلمات المرور الحقيقية أبداً — استخدم أمثلة فقط.",
    },
    {
      q: "What does 2FA / MFA do?",
      qAr: "ماذا يفعل التحقق بخطوتين؟",
      options: [
        "Deletes your account",
        "Adds a second check after the password",
        "Makes Wi-Fi faster",
        "Hides your photos",
      ],
      answer: 1,
      explain: "Even if a password leaks, the second step can stop the hacker.",
      explainAr: "حتى لو سُرقت كلمة المرور، الخطوة الثانية قد توقف الهاكر.",
    },
    {
      q: "A bank email says: “Enter your password now or lose money!” What do you do?",
      qAr: "رسالة بنك تقول: أدخل كلمة مرورك الآن أو ستخسر مالك! ماذا تفعل؟",
      options: [
        "Click the link quickly",
        "Reply with your password",
        "Ignore it and open the official app/site yourself",
        "Forward it to everyone",
      ],
      answer: 2,
      explain: "Urgent password requests are a classic phishing trick.",
      explainAr: "طلب كلمة المرور بأسلوب مستعجل حيلة تصيّد كلاسيكية.",
    },
  ];

  let quizIndex = 0;
  let quizScore = 0;
  let answered = false;

  const quizQuestion = document.getElementById("quizQuestion");
  const quizQuestionAr = document.getElementById("quizQuestionAr");
  const quizOptions = document.getElementById("quizOptions");
  const quizExplain = document.getElementById("quizExplain");
  const quizCounter = document.getElementById("quizCounter");
  const quizScoreEl = document.getElementById("quizScore");
  const quizPrev = document.getElementById("quizPrev");
  const quizNext = document.getElementById("quizNext");
  const quizRestart = document.getElementById("quizRestart");
  const quizResult = document.getElementById("quizResult");
  const quizCard = document.getElementById("quizCard");
  const quizResultTitle = document.getElementById("quizResultTitle");
  const quizResultText = document.getElementById("quizResultText");
  const quizResultAr = document.getElementById("quizResultAr");

  const answersGiven = Array(quizData.length).fill(null);

  function renderQuiz() {
    const item = quizData[quizIndex];
    answered = answersGiven[quizIndex] !== null;
    quizCounter.textContent = `Question ${quizIndex + 1} / ${quizData.length}`;
    quizScoreEl.textContent = `Score: ${quizScore}`;
    quizQuestion.textContent = item.q;
    quizQuestionAr.textContent = item.qAr;
    quizExplain.textContent = "";
    quizOptions.innerHTML = "";
    quizResult.hidden = true;
    quizCard.hidden = false;
    quizRestart.hidden = true;
    quizNext.hidden = false;
    quizPrev.disabled = quizIndex === 0;
    quizNext.textContent = quizIndex === quizData.length - 1 ? "See results" : "Next question";

    item.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option";
      btn.textContent = opt;
      if (answersGiven[quizIndex] !== null) {
        btn.disabled = true;
        if (i === item.answer) btn.classList.add("correct");
        if (i === answersGiven[quizIndex] && i !== item.answer) btn.classList.add("wrong");
        quizExplain.textContent = document.body.classList.contains("show-ar")
          ? `${item.explain} — ${item.explainAr}`
          : item.explain;
      }
      btn.addEventListener("click", () => selectAnswer(i));
      quizOptions.appendChild(btn);
    });
  }

  function selectAnswer(i) {
    if (answersGiven[quizIndex] !== null) return;
    const item = quizData[quizIndex];
    answersGiven[quizIndex] = i;
    answered = true;
    if (i === item.answer) quizScore += 1;
    quizScoreEl.textContent = `Score: ${quizScore}`;
    Array.from(quizOptions.children).forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === item.answer) btn.classList.add("correct");
      if (idx === i && i !== item.answer) btn.classList.add("wrong");
    });
    quizExplain.textContent = document.body.classList.contains("show-ar")
      ? `${item.explain} — ${item.explainAr}`
      : item.explain;
  }

  function showResults() {
    quizCard.hidden = true;
    quizNext.hidden = true;
    quizRestart.hidden = false;
    quizResult.hidden = false;
    const total = quizData.length;
    quizResultTitle.textContent = `You scored ${quizScore} / ${total}`;
    let msg;
    let msgAr;
    if (quizScore === total) {
      msg = "Perfect! You are cyber-smart.";
      msgAr = "ممتاز! أنت واعٍ بالأمن السيبراني.";
    } else if (quizScore >= 3) {
      msg = "Good job! Review the phishing tips once more.";
      msgAr = "أحسنت! راجع نصائح التصيّد مرة أخرى.";
    } else {
      msg = "Keep learning — practice makes you safer.";
      msgAr = "استمر في التعلّم — التمرين يجعلك أكثر أماناً.";
    }
    quizResultText.textContent = msg;
    quizResultAr.textContent = msgAr;
  }

  quizPrev.addEventListener("click", () => {
    if (quizIndex > 0) {
      quizIndex -= 1;
      renderQuiz();
    }
  });

  quizNext.addEventListener("click", () => {
    if (answersGiven[quizIndex] === null) {
      quizExplain.textContent = "Please choose an answer first.";
      return;
    }
    if (quizIndex < quizData.length - 1) {
      quizIndex += 1;
      renderQuiz();
    } else {
      showResults();
    }
  });

  quizRestart.addEventListener("click", () => {
    quizIndex = 0;
    quizScore = 0;
    for (let i = 0; i < answersGiven.length; i++) answersGiven[i] = null;
    renderQuiz();
  });

  /* ---------- Touch swipe (mobile) ---------- */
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

  /* ---------- Init ---------- */
  buildDots();
  updateChrome();
  fillCodeRain();
  initMatrix();
  renderStrength("");
  renderQuiz();
  slides.forEach((s, i) => {
    if (i !== 0) s.hidden = true;
  });
})();
