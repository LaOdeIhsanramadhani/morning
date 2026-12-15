if (!firebase.apps.length) {
  firebase.initializeApp(window.FIREBASE_CONFIG);
}

const auth = firebase.auth();
const db = firebase.database();

const loginBox = document.getElementById("loginBox");
const dashboard = document.getElementById("dashboard");
const loginMsg = document.getElementById("loginMsg");

// Peta penerjemah kode jawaban ke teks utuh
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
  if (!ts) return "-";
  return new Date(ts).toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" });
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
      let html = `<div class="item-time">🕒 ${formatTime(item.createdAt || item.timestamp)}</div>`;

      const answers = item.answers || {};
      const notes = item.notes || {};
      Object.keys(answers).forEach((k) => {
        const label = QUESTION_MAP[k] || k;
        const ansText = typeof answers[k] === "object" ? (answers[k].label || answers[k].answer || JSON.stringify(answers[k])) : answers[k];
        const noteText = notes[k] || (typeof answers[k] === "object" ? answers[k].note : "");
        html += `<div class="qa-row"><strong>${label}</strong><br>→ ${ansText}${noteText ? `<br><span class="note-tag">Catatan: ${noteText}</span>` : ""}</div>`;
      });

      if (item.extraStory) {
        html += `<div class="qa-row" style="margin-top:8px"><strong>Cerita tambahan:</strong><br>${item.extraStory}</div>`;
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
      div.innerHTML = `
        <div class="item-time">🕒 ${formatTime(item.createdAt || item.timestamp)}</div>
        <div class="qa-row">${item.wish || item.text || "-"}</div>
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