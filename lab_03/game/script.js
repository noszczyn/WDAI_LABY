const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const gameOverBox = document.getElementById("gameover");
const currentScoreEl = document.getElementById("current-score");
const bestScoreEl = document.getElementById("best-score");
const prevScoreEl = document.getElementById("prev-score");
const top5El = document.getElementById("top5");
const restartBtn = document.getElementById("restart");

const GROUND_Y = 400;

// Obrazki
const bgImg = new Image();
bgImg.src = "assets/Flappy Bird/background-day.png";

const baseImg = new Image();
baseImg.src = "assets/Flappy Bird/base.png";

const pipeImg = new Image();
pipeImg.src = "assets/Flappy Bird/pipe-green.png";

const msgImg = new Image();
msgImg.src = "assets/UI/message.png";

const birdImgs = [new Image(), new Image(), new Image()];
birdImgs[0].src = "assets/Flappy Bird/yellowbird-upflap.png";
birdImgs[1].src = "assets/Flappy Bird/yellowbird-midflap.png";
birdImgs[2].src = "assets/Flappy Bird/yellowbird-downflap.png";

const digitImgs = [];
for (let i = 0; i <= 9; i++) {
  const img = new Image();
  img.src = "assets/UI/Numbers/" + i + ".png";
  digitImgs.push(img);
}

// Dźwięki
const wingSound = new Audio("assets/Sound Efects/wing.wav");
const pointSound = new Audio("assets/Sound Efects/point.wav");
const hitSound = new Audio("assets/Sound Efects/hit.wav");
const dieSound = new Audio("assets/Sound Efects/die.wav");
const bgMusic = new Audio("assets/Sound Efects/music.mp3");
bgMusic.loop = true;

// Stan gry
let state = "start"; // start, play, fall, over
let score = 0;
let frames = 0;

let birdX = 70;
let birdY = 200;
let birdVy = 0;
let birdAngle = 0;
let birdFrame = 0;

let pipes = [];

function onKeyDown(e) {
  if (e.code !== "Space") return;
  e.preventDefault();

  if (state === "start") {
    state = "play";
    bgMusic.play().catch(() => {});
  }

  if (state === "play") {
    birdVy = -6;
    wingSound.currentTime = 0;
    wingSound.play().catch(() => {});
  }
}

document.addEventListener("keydown", onKeyDown);

function endGame() {
  state = "over";
  document.removeEventListener("keydown", onKeyDown);
  bgMusic.pause();

  const prevScore = localStorage.getItem("flappy_prev");
  prevScoreEl.textContent = prevScore !== null ? prevScore : "-";
  localStorage.setItem("flappy_prev", score);

  let scores = JSON.parse(localStorage.getItem("flappy_top5")) || [];
  scores.push(score);
  scores.sort((a, b) => b - a);
  scores = scores.slice(0, 5);
  localStorage.setItem("flappy_top5", JSON.stringify(scores));

  currentScoreEl.textContent = score;
  bestScoreEl.textContent = scores[0];

  top5El.innerHTML = "";
  scores.forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    top5El.appendChild(li);
  });

  gameOverBox.style.display = "block";
}

function restartGame() {
  gameOverBox.style.display = "none";
  state = "start";
  score = 0;
  frames = 0;
  birdY = 200;
  birdVy = 0;
  birdAngle = 0;
  pipes = [];
  bgMusic.currentTime = 0;

  document.addEventListener("keydown", onKeyDown);
}

restartBtn.addEventListener("click", restartGame);

function update() {
  frames++;

  if (state === "start" || state === "play") {
    if (frames % 8 === 0) {
      birdFrame = (birdFrame + 1) % 3;
    }
  }

  if (state === "play") {
    birdVy += 0.35;
    birdY += birdVy;

    if (birdVy < 0) {
      birdAngle = -0.4;
    } else {
      birdAngle = Math.min(1.4, birdVy * 0.14);
    }

    if (birdY < 0) birdY = 0;

    if (birdY + 12 >= GROUND_Y) {
      birdY = GROUND_Y - 12;
      hitSound.play().catch(() => {});
      endGame();
      return;
    }

    if (frames % 95 === 0) {
      const gap = 95 + Math.random() * 35;
      const top = 50 + Math.random() * (GROUND_Y - gap - 100);
      pipes.push({ x: 290, top: top, gap: gap, passed: false });
    }

    for (let i = 0; i < pipes.length; i++) {
      const p = pipes[i];
      p.x -= 2;

      if (!p.passed && p.x + 52 < birdX) {
        p.passed = true;
        score++;
        pointSound.currentTime = 0;
        pointSound.play().catch(() => {});
      }

      const hitX = birdX + 17 > p.x && birdX - 17 < p.x + 52;
      const hitY = birdY - 12 < p.top || birdY + 12 > p.top + p.gap;

      if (hitX && hitY) {
        state = "fall";
        document.removeEventListener("keydown", onKeyDown);
        bgMusic.pause();
        hitSound.play().catch(() => {});
        dieSound.play().catch(() => {});
        return;
      }
    }
  } else if (state === "fall") {
    birdVy += 0.4;
    birdY += birdVy;
    birdAngle = 1.5;

    if (birdY + 12 >= GROUND_Y) {
      birdY = GROUND_Y - 12;
      endGame();
    }
  }
}

function draw() {
  ctx.drawImage(bgImg, 0, 0, 288, 512);

  for (let i = 0; i < pipes.length; i++) {
    const p = pipes[i];

    ctx.save();
    ctx.translate(p.x, p.top);
    ctx.scale(1, -1);
    ctx.drawImage(pipeImg, 0, 0, 52, 320);
    ctx.restore();

    ctx.drawImage(pipeImg, p.x, p.top + p.gap, 52, 320);
  }

  ctx.drawImage(baseImg, 0, GROUND_Y, 288, 112);

  if (state === "start") {
    ctx.drawImage(msgImg, 52, 90, 184, 267);
  }

  ctx.save();
  ctx.translate(birdX, birdY);
  ctx.rotate(birdAngle);
  ctx.drawImage(birdImgs[birdFrame], -17, -12, 34, 24);
  ctx.restore();

  // Wynik w prawym górnym rogu
  const str = String(score);
  let x = 278 - str.length * 24;
  for (let i = 0; i < str.length; i++) {
    ctx.drawImage(digitImgs[Number(str[i])], x, 10, 22, 32);
    x += 24;
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);