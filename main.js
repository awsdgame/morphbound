const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 400;

let score = 0;
let gameSpeed = 4;
let gameOver = false;

const player = {
  x: 100,
  y: 300,
  size: 40,
  shape: "cube", // cube | sphere | triangle
  color: "#4df",
  vy: 0,
  onGround: true
};

const gravity = 0.6;
const obstacles = [];

function spawnObstacle() {
  const types = ["wall", "gap", "spike"];
  const type = types[Math.floor(Math.random() * types.length)];
  obstacles.push({
    x: canvas.width,
    y: 300,
    w: type === "gap" ? 100 : 40,
    h: type === "gap" ? 20 : 40,
    type
  });
}

function drawPlayer() {
  ctx.fillStyle = player.color;
  const { x, y, size, shape } = player;
  if (shape === "cube") ctx.fillRect(x, y - size, size, size);
  else if (shape === "sphere") {
    ctx.beginPath();
    ctx.arc(x + size / 2, y - size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === "triangle") {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size / 2, y - size);
    ctx.lineTo(x + size, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawObstacles() {
  ctx.fillStyle = "#fa4";
  for (const o of obstacles) {
    if (o.type === "gap") continue;
    ctx.fillRect(o.x, o.y - o.h, o.w, o.h);
  }
}

function updateObstacles() {
  for (const o of obstacles) o.x -= gameSpeed;
  if (obstacles.length && obstacles[0].x + obstacles[0].w < 0) {
    obstacles.shift();
    score++;
    document.getElementById("score").textContent = score;
  }
  if (Math.random() < 0.015) spawnObstacle();
}

function updatePlayer() {
  player.vy += gravity;
  player.y += player.vy;

  if (player.y >= 300) {
    player.y = 300;
    player.vy = 0;
    player.onGround = true;
  }
}

function jump() {
  if (player.onGround) {
    player.vy = -12;
    player.onGround = false;
  }
}

function detectCollision() {
  for (const o of obstacles) {
    if (o.type === "gap" && player.shape === "sphere") continue; // sphere rolls over
    if (o.type === "spike" && player.shape === "triangle") continue; // triangle passes through
    if (o.type === "wall" && player.shape === "cube") continue; // cube breaks walls

    if (
      player.x < o.x + o.w &&
      player.x + player.size > o.x &&
      player.y > o.y - o.h
    ) {
      gameOver = true;
    }
  }
}

function drawGround() {
  ctx.fillStyle = "#333";
  ctx.fillRect(0, 300, canvas.width, 100);
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGround();
  drawPlayer();
  drawObstacles();

  if (!gameOver) {
    updateObstacles();
    updatePlayer();
    detectCollision();
    requestAnimationFrame(gameLoop);
  } else {
    ctx.fillStyle = "#fff";
    ctx.font = "32px Consolas";
    ctx.fillText("GAME OVER", canvas.width / 2 - 100, 200);
  }
}

document.addEventListener("keydown", (e) => {
  if (e.code === "Space") jump();
  if (e.key === "1") player.shape = "cube";
  if (e.key === "2") player.shape = "sphere";
  if (e.key === "3") player.shape = "triangle";
});

gameLoop();
