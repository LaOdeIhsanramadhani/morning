function triggerConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#f8e6a9", "#dce8c9", "#a9bd96", "#71866b", "#f4c9bd"];
  const pieces = Array.from({ length: 65 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    r: Math.random() * 6 + 4,
    c: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 2.8,
    vy: Math.random() * 3 + 2.2,
    rot: Math.random() * 360
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += 4;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.4);
      ctx.restore();
    });
    frame++;
    if (frame < 120) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

document.addEventListener("DOMContentLoaded", () => {
  // =========================================================
  // GAME 1: CATCH THE HEARTS
  // =========================================================
  let heartCount = 0;
  let heartInterval = null;
  const field = document.getElementById("heartField");
  const heartScore = document.getElementById("heartScore");
  const heartMsg = document.getElementById("heartMsg");

  document.getElementById("heartStart").addEventListener("click", () => {
    clearInterval(heartInterval);
    heartCount = 0;
    heartScore.textContent = "Skor: 0 / 10";
    heartMsg.textContent = "Ayo tangkap 10 hatinya!";
    field.innerHTML = "";

    heartInterval = setInterval(() => {
      if (heartCount >= 10) return;
      const h = document.createElement("span");
      h.className = "heart";
      h.textContent = ["💗", "💛", "💖"][Math.floor(Math.random() * 3)];
      h.style.left = Math.random() * 82 + "%";

      h.addEventListener("click", () => {
        if (h.dataset.done) return;
        h.dataset.done = "1";
        heartCount++;
        h.remove();
        heartScore.textContent = `Skor: ${heartCount} / 10`;

        if (heartCount >= 10) {
          clearInterval(heartInterval);
          field.innerHTML = "";
          heartMsg.textContent = "Yeay! Kamu berhasil nangkep semuanya! 🎉";
          triggerConfetti();
        }
      });

      field.appendChild(h);
      setTimeout(() => h.remove(), 2650);
    }, 520);
  });

  // =========================================================
  // GAME 2: FIND THE HIDDEN STAR
  // =========================================================
  const starField = document.getElementById("starField");
  const starMsg = document.getElementById("starMsg");
  const misses = [
    "Ups, cuma kelopak bunga! Coba cek yang lain~",
    "Belum ketemu, bintangnya ngumpet di sebelah!",
    "Bukan di sini wkwk, coba sentuh bunga lain!"
  ];

  function makeStars() {
    starField.innerHTML = "";
    starMsg.textContent = "";
    const target = Math.floor(Math.random() * 12);

    for (let i = 0; i < 12; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "flower";
      b.textContent = "🌼";

      b.addEventListener("click", () => {
        if (i === target) {
          b.textContent = "⭐";
          b.style.background = "#f8e6a9";
          starMsg.textContent = "Ketemu! Jeli banget kamu Sin! ✨";
          [...starField.children].forEach((x) => (x.disabled = true));
          triggerConfetti();
        } else {
          b.textContent = "🌸";
          b.disabled = true;
          starMsg.textContent = misses[Math.floor(Math.random() * misses.length)];
        }
      });

      starField.appendChild(b);
    }
  }

  document.getElementById("starReset").addEventListener("click", makeStars);
  makeStars();

  // =========================================================
  // GAME 3: LITTLE PUZZLE (TAP-TO-SWAP GAMBAR BERUANG)
  // =========================================================
  const puzzle = document.getElementById("puzzle");
  const puzzleMsg = document.getElementById("puzzleMsg");
  let tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  let selectedTile = null;
  let solved = false;

  function shufflePuzzle() {
    solved = false;
    selectedTile = null;
    puzzleMsg.textContent = "";
    tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];

    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    if (tiles.every((v, i) => v === i)) [tiles[0], tiles[1]] = [tiles[1], tiles[0]];
    drawPuzzle();
  }

  function drawPuzzle() {
    puzzle.innerHTML = "";
    tiles.forEach((tileIdx, pos) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "piece" + (selectedTile === pos ? " selected" : "");

      const row = Math.floor(tileIdx / 3);
      const col = tileIdx % 3;
      b.style.backgroundImage = "url('assets/mascot/maskot.jpeg')";
      b.style.backgroundPosition = `${col * 50}% ${row * 50}%`;

      b.addEventListener("click", () => {
        if (solved) return;
        if (selectedTile === null) {
          selectedTile = pos;
          drawPuzzle();
        } else if (selectedTile === pos) {
          selectedTile = null;
          drawPuzzle();
        } else {
          [tiles[selectedTile], tiles[pos]] = [tiles[pos], tiles[selectedTile]];
          selectedTile = null;
          drawPuzzle();

          if (tiles.every((v, idx) => v === idx)) {
            solved = true;
            puzzleMsg.textContent = "Berhasil! Pinter juga kamu wkwk 🧩✨";
            triggerConfetti();
          }
        }
      });

      puzzle.appendChild(b);
    });
  }

  document.getElementById("puzzleReset").addEventListener("click", shufflePuzzle);
  shufflePuzzle();
});