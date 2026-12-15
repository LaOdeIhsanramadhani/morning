if (!firebase.apps.length) {
  firebase.initializeApp(window.FIREBASE_CONFIG);
}

const auth = firebase.auth();
const db = firebase.database();

const loginBox = document.getElementById("loginBox");
const dashboard = document.getElementById("dashboard");
const loginMsg = document.getElementById("loginMsg");

const QUESTION_MAP = {
  q1: "1. Semalam tidurnya nyenyak ngga?",
  q2: "2. Bangun tidur badan rasanya gimana?",
  q3: "3. Udah sarapan atau minum air putih belum?",
  q4: "4. Udah sholat subuh / ibadah pagi belum?",
  q5: "5. Mood kamu pagi ini kayak gimana?",
  q6: "6. Hari ini kegiatannya padet atau santai?",
  q7: "7. Lagi ada yang bikin kepikiran ngga?",
  q8: "8. Semalam mimpinya indah ngga?",
  q9: "9. Udah senyum belum pagi ini?",
  q10: "10. Kira-kira hari ini butuh semangat ekstra ngga?"
};

auth.onAuthStateChanged((user) => {
  if (user) {
    loginBox.classList.add("hidden");
    dashboard.classList.remove("hidden");
    loadData();
  } else {
    loginBox.classList.remove("hidden");
    dashboard.classList.add("hidden");
  }
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  loginMsg.textContent = "Mencoba masuk...";
  const email = document.getElementById("adminEmail").value.trim();
  const pass = document.getElementById("adminPass").value;
  try {
    await auth.signInWithEmailAndPassword(email, pass);
    loginMsg.textContent = "";
  } catch (err) {
    loginMsg.textContent = "Login gagal: " + err.message;
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => auth.signOut());

function formatTime(ts) {
  if (!ts) return "Baru saja";
  const dateObj = new Date(ts);
  if (isNaN(dateObj.getTime())) return String(ts);
  return dateObj.toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" });
}

function loadData() {
  // Load Morning Check-ins
  db.ref("morning_checkins").on("value", (snap) => {
    const box = document.getElementById("checkinsList");
    const val = snap.val();
    if (!val) {
      box.innerHTML = "<p class='muted'>Belum ada check-in masuk.</p>";
      return;
    }
    box.innerHTML = "";
    Object.entries(val).reverse().forEach(([id, item]) => {
      const div = document.createElement("div");
      div.className = "item";

      const rawTime = item.createdAt || item.timestamp || item.submittedAt || item.date || item.time;
      let html = `<div class="item-time">🕒 ${formatTime(rawTime)}</div>`;

      const listData = item.responses || item.entries || item.items || item.answers || item.data;

      if (Array.isArray(listData)) {
        listData.forEach((row, idx) => {
          const qText = row.question || row.title || QUESTION_MAP[row.id] || `Pertanyaan ${idx + 1}`;
          const aText = row.answer || row.label || row.value || "Dilewati";
          const nText = row.note || row.catatan || row.stepNote || row.comment || row.detail || "";
          html += `<div class="qa-row"><strong>${qText}</strong><br>→ ${aText}${nText ? `<br><span class="note-tag">Catatan: ${nText}</span>` : ""}</div>`;
        });
      } else if (listData && typeof listData === "object") {
        const notes = item.notes || item.stepNotes || item.catatan || {};
        Object.keys(listData).forEach((k) => {
          const label = QUESTION_MAP[k] || k;
          const entry = listData[k];
          const ansText = typeof entry === "object" && entry !== null ? (entry.answer || entry.label || entry.value || JSON.stringify(entry)) : entry;
          const noteText = notes[k] || (typeof entry === "object" && entry !== null ? (entry.note || entry.catatan || entry.stepNote || entry.comment) : "");
          html += `<div class="qa-row"><strong>${label}</strong><br>→ ${ansText}${noteText ? `<br><span class="note-tag">Catatan: ${noteText}</span>` : ""}</div>`;
        });
      } else {
        Object.entries(item).forEach(([k, v]) => {
          if (["createdAt", "timestamp", "submittedAt", "date", "time", "extraStory", "story", "cerita"].includes(k)) return;
          html += `<div class="qa-row"><strong>${QUESTION_MAP[k] || k}:</strong> ${typeof v === "object" ? JSON.stringify(v) : v}</div>`;
        });
      }

      const story = item.extraStory || item.story || item.cerita || item.additionalNote;
      if (story) {
        html += `<div class="qa-row" style="margin-top:10px"><strong>Cerita tambahan:</strong><br>${story}</div>`;
      }

      html += `<button class="btn del" onclick="deleteItem('morning_checkins','${id}')">Hapus</button>`;
      div.innerHTML = html;
      box.appendChild(div);
    });
  });

  // Load Wishes
  db.ref("wishes").on("value", (snap) => {
    const box = document.getElementById("wishesList");
    const val = snap.val();
    if (!val) {
      box.innerHTML = "<p class='muted'>Belum ada harapan yang dikirim.</p>";
      return;
    }
    box.innerHTML = "";
    Object.entries(val).reverse().forEach(([id, item]) => {
      const div = document.createElement("div");
      div.className = "item";
      const rawTime = item.createdAt || item.timestamp || item.submittedAt || item.date;
      const wishText = typeof item === "string" ? item : (item.wish || item.text || item.message || item.content || JSON.stringify(item));
      div.innerHTML = `
        <div class="item-time">🕒 ${formatTime(rawTime)}</div>
        <div class="qa-row">${wishText}</div>
        <button class="btn del" onclick="deleteItem('wishes','${id}')">Hapus</button>
      `;
      box.appendChild(div);
    });
  });
}

window.deleteItem = (path, id) => {
  if (confirm("Yakin hapus data ini?")) {
    db.ref(`${path}/${id}`).remove();
  }
};
