let gameOver = false;
let score = 0;
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;
const bgMusic = new Audio('soundtrack.mp3');
bgMusic.loop = true;
bgMusic.volume = 1;
bgMusic.play().catch(() => {
	window.addEventListener('keydown', () => bgMusic.play(), {once: true});
});
const playerImage = new Image();
playerImage.src = 'player.png';
const collectibleImage = new Image();
collectibleImage.src = 'collectible.png';
const powerupImage = new Image();
powerupImage.src ='powerup2.png';
const enemyImage = new Image();
const slowPowerupImage = new Image();
slowPowerupImage.src = 'powerup.png';
enemyImage.src = 'enemy.png';
const player = {
	x: canvas.width / 2,
	y: canvas.height / 2,
	size: 40,
	color: 'crimson',
	speed: 5
};
const powerup = {
	x: Math.random() * (canvas.width - 20),
	y: Math.random() * (canvas.height - 20),
	size: 40,
	type: 'speed',
	active: true
};
const slowPowerup = {
	x: Math.random() * (canvas.width - 20),
	y: Math.random() * (canvas.height - 20),
	size: 40,
	color: 'purple',
	type: 'slow',
	active: true
};

function restartGame(){
	gameOver = false;
	score = 0;
	player.x = canvas.width / 2;
	player.y = canvas.height / 2;
	collectible.x = Math.random() * (canvas.width - collectible.size);
	collectible.y = Math.random() * (canvas.height - collectible.size);
	enemy.x = Math.random() * (canvas.width - enemy.size);
	enemy.y = Math.random() * (canvas.height - enemy.size);
}

const keys = {};
window.addEventListener('keydown', (e) => keys[e.key] = true);
window.addEventListener('keyup', (e) => keys[e.key] = false);
window.addEventListener('keydown', e => console.log(e.key));
window.addEventListener('keydown', (e) => {
	if (gameOver && e.key === 'Enter'){
		restartGame();
	}
});
const collectible = {
	x: Math.random() * (canvas.width - 20),
	y: Math.random() * (canvas.height - 20),
	size: 20,
	color: 'gold',
	vx: (Math.random() - 0.5) * 2,
	vy: (Math.random() - 0.5) * 2
};

const enemy = {
    x: Math.random() * (canvas.width - 40),
    y: Math.random() * (canvas.height - 40),
    size: 75,
    color: 'red',
    speed: 2,
    originalSpeed: 2  // store original speed
};

let slowTimeout; // for slow powerup timing

function gameLoop() {
	update();
	draw();
	requestAnimationFrame(gameLoop);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameOver) {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = '48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('You got deathswiped!', canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = '32px Arial';
    ctx.fillText('Solo Buttons Pressed: ' + score, canvas.width / 2, canvas.height / 2 + 40);
    ctx.font = '24px Arial';
    ctx.fillText('Press Enter to Retry', canvas.width / 2, canvas.height / 2 + 80);
    return;
  }

  ctx.textAlign = 'left'; 
  ctx.fillStyle = 'white';
  ctx.font = '24px Arial';
  ctx.fillText('Solo Buttons: ' + score, 20, 30);

  ctx.fillStyle = player.color;
  ctx.drawImage(playerImage, player.x, player.y, player.size, player.size);

  ctx.fillStyle = collectible.color;
  ctx.drawImage(collectibleImage, collectible.x, collectible.y, collectible.size, collectible.size);

  ctx.fillStyle = enemy.color;
  ctx.drawImage(enemyImage, enemy.x, enemy.y, enemy.size, enemy.size);
  
  if (powerup.active) {
	  ctx.fillStyle = 'cyan';
	  ctx.drawImage(powerupImage, powerup.x, powerup.y, powerup.size, powerup.size);
  }
  if (powerup.active &&
	player.x < powerup.x + powerup.size &&
	player.x + player.size > powerup.x &&
	player.y < powerup.y + powerup.size &&
	player.y + player.size > powerup.y){
		activatePowerup(powerup.type);
		powerup.active = false;
	}
	
	if (slowPowerup.active) {
		ctx.fillStyle = slowPowerup.color;
		ctx.drawImage(slowPowerupImage, slowPowerup.x, slowPowerup.y, slowPowerup.size, slowPowerup.size);
	}
	if (slowPowerup.active &&
	player.x < slowPowerup.x + slowPowerup.size &&
	player.x + player.size > slowPowerup.x &&
	player.y < slowPowerup.y + slowPowerup.size &&
	player.y + player.size > slowPowerup.y) {
		activatePowerup(slowPowerup.type);
		slowPowerup.active = false;
	}
}

function activatePowerup(type) {
    if (type === 'speed') {
        player.speed *= 1.5;
        setTimeout(() => player.speed /= 1.5, 7500);
    }

    if (type === 'slow'){
        enemy.speed = enemy.originalSpeed * 0.5; // slow enemy
        if (slowTimeout) clearTimeout(slowTimeout); // reset timer if needed
        slowTimeout = setTimeout(() => {
            enemy.speed = enemy.originalSpeed; // restore original speed
        }, 7500);
    }
}

setInterval (() => {
	if (!powerup.active) {
		powerup.x = Math.random() * (canvas.width - powerup.size);
		powerup.y = Math.random() * (canvas.height - powerup.size);
		powerup.active = true;
	}

	if (!slowPowerup.active) {
		slowPowerup.x = Math.random() * (canvas.width - slowPowerup.size);
		slowPowerup.y = Math.random() * (canvas.height - slowPowerup.size);
		slowPowerup.active = true;
	}
}, 10000);

function update() {
  if (keys['ArrowUp'] || keys['w']) player.y -= player.speed;
  if (keys['ArrowDown'] || keys['s']) player.y += player.speed;
  if (keys['ArrowLeft'] || keys['a']) player.x -= player.speed;
  if (keys['ArrowRight'] || keys['d']) player.x += player.speed;

  player.x = Math.max(0, Math.min(canvas.width - player.size, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
  
  let dx = player.x - enemy.x;
  let dy = player.y - enemy.y;
  let distance = Math.sqrt(dx * dx + dy * dy);

  if (distance > 0) {
    let vx = (dx / distance) * enemy.speed;
    let vy = (dy / distance) * enemy.speed;
    enemy.x += vx;
    enemy.y += vy;
  }
  
  if (
    player.x < collectible.x + collectible.size &&
    player.x + player.size > collectible.x &&
    player.y < collectible.y + collectible.size &&
    player.y + player.size > collectible.y
  ) {
    collectible.x = Math.random() * (canvas.width - collectible.size);
    collectible.y = Math.random() * (canvas.height - collectible.size);

    collectible.vx = (Math.random() - 0.5) * 4;
    collectible.vy = (Math.random() - 0.5) * 4;
	score += 1;
  }

  collectible.x += collectible.vx;
  collectible.y += collectible.vy;

  if (collectible.x < 0 || collectible.x + collectible.size > canvas.width) {
    collectible.vx = (Math.random() - 0.5) * 4;
    collectible.vy = (Math.random() - 0.5) * 4;
    collectible.x = Math.max(0, Math.min(canvas.width - collectible.size, collectible.x));
  }

  if (collectible.y < 0 || collectible.y + collectible.size > canvas.height) {
    collectible.vx = (Math.random() - 0.5) * 4;
    collectible.vy = (Math.random() - 0.5) * 4;
    collectible.y = Math.max(0, Math.min(canvas.height - collectible.size, collectible.y));
  }
  
  if (
  player.x < enemy.x + enemy.size &&
  player.x + player.size > enemy.x &&
  player.y < enemy.y + enemy.size &&
  player.y + player.size > enemy.y
  ){
	gameOver = true;
  }
}

gameLoop();
