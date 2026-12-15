document.addEventListener("DOMContentLoaded", () => {
  // =========================================================
  // 1. ANIMASI SCROLL REVEAL & MASKOT INTERAKTIF
  // =========================================================
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  const heroBear = document.getElementById("heroBear");
  heroBear.addEventListener("click", () => {
    heroBear.classList.add("bounce");
    setTimeout(() => heroBear.classList.remove("bounce"), 300);
  });

  // =========================================================
  // 2. PEMUTAR MUSIK (PLAY/PAUSE, MUTE, VOLUME, AUTO-UNLOCK)
  // =========================================================
  const music = document.getElementById("bgMusic");
  const musicBtn = document.getElementById("musicBtn");
  const muteBtn = document.getElementById("muteBtn");
  const volSlider = document.getElementById("volSlider");

  music.volume = parseFloat(volSlider.value);

  function syncMusicButtons() {
    musicBtn.textContent = music.paused ? "♫ Play" : "❚❚ Pause";
    muteBtn.textContent = music.muted || music.volume === 0 ? "🔇" : "🔊";
  }

  async function tryPlayMusic() {
    if (!music.paused) return;
    try {
      music.muted = false;
      await music.play();
      ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) =>
        document.removeEventListener(evt, tryPlayMusic)
      );
    } catch (e) {
      // Menunggu sentuhan pertama di layar jika diblokir browser
    }
    syncMusicButtons();
  }

  tryPlayMusic();
  ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) =>
    document.addEventListener(evt, tryPlayMusic, { once: true })
  );

  document.getElementById("startDayBtn").addEventListener("click", () => {
    tryPlayMusic();
    document.querySelector("#checkin").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("backToMorningBtn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (music.paused) {
      tryPlayMusic();
    } else {
      music.pause();
      syncMusicButtons();
    }
  });

  muteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    music.muted = !music.muted;
    syncMusicButtons();
  });

  volSlider.addEventListener("input", () => {
    music.volume = parseFloat(volSlider.value);
    if (music.volume > 0 && music.muted) music.muted = false;
    syncMusicButtons();
  });

  // =========================================================
  // 3. MORNING CHECK-IN INTERAKTIF
  // =========================================================
  const questions = [
    {
      id: "sleep",
      cat: "Morning Routine",
      q: "Semalam tidurnya nyenyak ngga?",
      a: ["Nyenyak banget 😴", "Lumayan kok 🌙", "Agak kebangun-bangun 🥲", "Kurang tidur dikit"]
    },
    {
      id: "dream",
      cat: "Morning Routine",
      q: "Tadi malam mimpi apa? Ada yang menarik ngga? Wkwk.",
      a: ["Ngga mimpi apa-apa", "Mimpi random banget wkwk", "Mimpi seru sih", "Lupa pas baru bangun"]
    },
    {
      id: "wake",
      cat: "Morning Routine",
      q: "Sekarang udah bangun atau masih betah rebahan?",
      a: ["Udah bangun dong ☀️", "Masih mode rebahan wkwk", "Melek tapi masih selimutan", "Baru aja ngulet"]
    },
    {
      id: "bath_eat",
      cat: "Morning Routine",
      q: "Udah mandi dan sarapan belum?",
      a: ["Udah dua-duanya dong! 🍞", "Baru mandi doang hehe", "Baru sarapan doang", "Belum, bentar lagi"]
    },
    {
      id: "today_plan",
      cat: "How's Your Day?",
      q: "Hari ini mau ngapain aja Sin?",
      a: ["Santai di rumah aja", "Jalan keluar bentar", "Nonton atau me-time", "Belum ada rencana pasti"]
    },
    {
      id: "yesterday",
      cat: "How's Your Day?",
      q: "Kemarin gimana? Menyenangkan atau malah melelahkan?",
      a: ["Menyenangkan banget 🌼", "Santai dan aman", "Agak cape sih kemarin", "Biasa aja tapi oke"]
    },
    {
      id: "body_health",
      cat: "How Are You Feeling?",
      q: "Hari ini kondisi badan kamu gimana?",
      a: [
        "Udah sehat seperti biasa.",
        "Udah jauh lebih baik.",
        "Masih sedikit sakit.",
        "Masih belum enak badan."
      ],
      triggers: ["Masih sedikit sakit.", "Masih belum enak badan."],
      empathy: "Yah, semoga lekas pulih ya. Jangan terlalu dipaksain dulu, istirahat yang cukup, jangan lupa makan juga."
    },
    {
      id: "mood",
      cat: "How Are You Feeling?",
      q: "Mood pagi ini gimana?",
      a: ["Happy dan adem! 😊", "Tenang & santai 🌼", "Masih ngantuk-ngantuk lucu", "Agak flat tapi gapapa"]
    },
    {
      id: "ngaji",
      cat: "Little Spiritual Reminder",
      q: "Hari ini udah sempat ngaji belum?",
      a: ["Udah sempat tadi 🌿", "Bentar lagi mau sempatin", "Belum sempat pagi ini"],
      triggers: ["Bentar lagi mau sempatin", "Belum sempat pagi ini"],
      empathy: "Ngga apa-apa, pelan-pelan aja. Semoga hari ini selalu ada waktu buat hal-hal baik, ya."
    },
    {
      id: "prayer",
      cat: "Little Spiritual Reminder",
      q: "Udah menyempatkan waktu buat ibadah dan berdoa?",
      a: ["Udah dong 🤲", "Sebentar lagi ya", "Belum sempat"],
      triggers: ["Sebentar lagi ya", "Belum sempat"],
      empathy: "Ngga apa-apa, pelan-pelan aja. Semoga hari ini selalu ada waktu buat hal-hal baik, ya."
    }
  ];

  let step = 0;
  const responses = {};
  const catBadge = document.getElementById("catBadge");
  const stepLabel = document.getElementById("stepLabel");
  const progress = document.getElementById("progress");
  const qEl = document.getElementById("question");
  const aEl = document.getElementById("answers");
  const empathyBanner = document.getElementById("empathyBanner");
  const stepNote = document.getElementById("stepNote");
  const prevBtn = document.getElementById("prevBtn");
  const questionStage = document.getElementById("questionStage");
  const summaryStage = document.getElementById("summaryStage");
  const summaryBox = document.getElementById("summaryBox");

  function saveNoteForStep() {
    const item = questions[step];
    if (!responses[item.id]) {
      responses[item.id] = { id: item.id, category: item.cat, question: item.q, answer: "Dilewati", note: "" };
    }
    responses[item.id].note = stepNote.value.trim();
  }

  function renderQuestion() {
    const item = questions[step];
    const saved = responses[item.id];

    catBadge.textContent = item.cat;
    stepLabel.textContent = `Pertanyaan ${step + 1} dari ${questions.length}`;
    progress.style.width = `${((step + 1) / questions.length) * 100}%`;
    qEl.textContent = item.q;
    prevBtn.disabled = step === 0;
    stepNote.value = saved?.note || "";
    empathyBanner.classList.add("hidden");
    aEl.innerHTML = "";

    item.a.forEach((answerText) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer" + (saved?.answer === answerText ? " selected" : "");
      btn.textContent = answerText;

      btn.addEventListener("click", () => {
        responses[item.id] = {
          id: item.id,
          category: item.cat,
          question: item.q,
          answer: answerText,
          note: stepNote.value.trim()
        };

        aEl.querySelectorAll(".answer").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");

        if (item.triggers && item.triggers.includes(answerText) && item.empathy) {
          empathyBanner.textContent = item.empathy;
          empathyBanner.classList.remove("hidden");
        } else {
          empathyBanner.classList.add("hidden");
        }
      });

      aEl.appendChild(btn);
    });

    document.getElementById("nextBtn").textContent =
      step === questions.length - 1 ? "Lihat Rangkuman ♡" : "Lanjut →";
  }

  function showSummary() {
    questionStage.classList.add("hidden");
    summaryStage.classList.remove("hidden");
    summaryBox.innerHTML = "";

    questions.forEach((item) => {
      const data = responses[item.id];
      const row = document.createElement("div");
      row.className = "summary-row";
      const noteHtml = data?.note ? `<br><em>Catatan: ${escapeHtml(data.note)}</em>` : "";
      row.innerHTML = `<strong>${escapeHtml(item.q)}</strong><span>${escapeHtml(data?.answer || "Dilewati")}${noteHtml}</span>`;
      summaryBox.appendChild(row);
    });
  }

  prevBtn.addEventListener("click", () => {
    saveNoteForStep();
    if (step > 0) {
      step--;
      renderQuestion();
    }
  });

  document.getElementById("skipBtn").addEventListener("click", () => {
    saveNoteForStep();
    if (step < questions.length - 1) {
      step++;
      renderQuestion();
    } else {
      showSummary();
    }
  });

  document.getElementById("nextBtn").addEventListener("click", () => {
    saveNoteForStep();
    if (step < questions.length - 1) {
      step++;
      renderQuestion();
    } else {
      showSummary();
    }
  });

  document.getElementById("editBtn").addEventListener("click", () => {
    summaryStage.classList.add("hidden");
    questionStage.classList.remove("hidden");
    step = 0;
    renderQuestion();
  });

  const sendMorningBtn = document.getElementById("sendMorningBtn");
  sendMorningBtn.addEventListener("click", async () => {
    const status = document.getElementById("checkStatus");
    sendMorningBtn.disabled = true;
    sendMorningBtn.textContent = "Mengirim...";

    const payload = {
      responses: questions.map((item) => ({
        id: item.id,
        category: item.cat,
        question: item.q,
        answer: responses[item.id]?.answer || "Dilewati",
        note: (responses[item.id]?.note || "").slice(0, 200)
      })),
      extraStory: document.getElementById("extraStory").value.trim().slice(0, 800),
      submittedAt: new Date().toISOString(),
      readableDate: new Date().toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" })
    };

    try {
      if (window.MorningFirebase) {
        await window.MorningFirebase.saveMorningCheckin(payload);
      }
      status.textContent = "Makasih udah cerita tentang pagi kamu Sin. Semoga harimu menyenangkan! 🌻";
      sendMorningBtn.textContent = "Terkirim ✓";
      if (typeof triggerConfetti === "function") triggerConfetti();
    } catch (e) {
      status.textContent = "Belum berhasil menyimpan. Cek koneksi atau konfigurasi Firebase ya.";
      sendMorningBtn.disabled = false;
      sendMorningBtn.textContent = "Send My Morning ☀️";
    }
  });

  renderQuestion();

  // =========================================================
  // 4. KARTU HARAPAN & AMPLOP SURAT
  // =========================================================
  document.querySelectorAll(".hope-card").forEach((card) => {
    card.addEventListener("click", () => card.classList.toggle("open"));
  });

  const envelopeBox = document.getElementById("envelopeBox");
  const letterPaper = document.getElementById("letterPaper");

  document.getElementById("openLetterBtn").addEventListener("click", () => {
    envelopeBox.classList.add("hidden");
    letterPaper.classList.remove("hidden");
  });

  document.getElementById("closeLetterBtn").addEventListener("click", () => {
    letterPaper.classList.add("hidden");
    envelopeBox.classList.remove("hidden");
  });

  // =========================================================
  // 5. SINTA'S LITTLE WISH
  // =========================================================
  const wishText = document.getElementById("wishText");
  wishText.addEventListener("input", () => {
    document.getElementById("charCount").textContent = `${wishText.value.length} / 1000`;
  });

  document.getElementById("saveWish").addEventListener("click", async () => {
    const value = wishText.value.trim();
    const status = document.getElementById("wishStatus");
    if (!value) {
      status.textContent = "Tulis harapan kecil kamu dulu ya 🌷";
      return;
    }

    const btn = document.getElementById("saveWish");
    btn.disabled = true;
    btn.textContent = "Menyimpan...";

    try {
      if (window.MorningFirebase) {
        await window.MorningFirebase.saveLittleWish({
          wish: value.slice(0, 1000),
          submittedAt: new Date().toISOString(),
          readableDate: new Date().toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" })
        });
      }
      status.textContent = "Makasih ya udah nulis harapan kamu 🌷 Semoga satu per satu bisa terwujud!";
      wishText.value = "";
      document.getElementById("charCount").textContent = "0 / 1000";
      if (typeof triggerConfetti === "function") triggerConfetti();
    } catch (e) {
      status.textContent = "Yah, belum berhasil disimpan. Coba lagi sebentar ya.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Save My Wish ♡";
    }
  });
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
