const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [{ x: 10, y: 10 }];
let food = { x: 15, y: 15 };
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoop = null;
let gameStarted = false;
let gamePaused = false;

highScoreElement.textContent = highScore;

function drawGame() {
    if (gamePaused) return;

    if (dx !== 0 || dy !== 0) {
        moveSnake();

        if (checkCollision()) {
            gameOver();
            return;
        }

        if (checkFoodCollision()) {
            score++;
            scoreElement.textContent = score;
            if (score > highScore) {
                highScore = score;
                highScoreElement.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            generateFood();
        } else {
            snake.pop();
        }
    }

    draw();
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f0';
    snake.forEach(segment => {
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
    });

    ctx.fillStyle = '#f00';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);
}

function checkCollision() {
    const head = snake[0];

    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        return true;
    }

    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }

    return false;
}

function checkFoodCollision() {
    return snake[0].x === food.x && snake[0].y === food.y;
}

function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };

    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            break;
        }
    }
}

function gameOver() {
    clearInterval(gameLoop);
    gameLoop = null;
    gameStarted = false;
    startBtn.textContent = 'Start Game';
    alert(`Game Over! Score: ${score}`);
    resetGame();
}

function resetGame() {
    snake = [{ x: 10, y: 10 }];
    dx = 1;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    generateFood();
    draw();
}

function startGame() {
    if (!gameStarted) {
        gameStarted = true;
        gamePaused = false;
        resetGame();
        gameLoop = setInterval(drawGame, 100);
        startBtn.textContent = 'Pause';
    } else if (!gamePaused) {
        gamePaused = true;
        clearInterval(gameLoop);
        gameLoop = null;
        startBtn.textContent = 'Resume';
    } else {
        gamePaused = false;
        gameLoop = setInterval(drawGame, 100);
        startBtn.textContent = 'Pause';
    }
}

document.addEventListener('keydown', (e) => {
    if (!gameStarted || gamePaused) return;

    switch (e.key) {
        case 'ArrowUp':
            if (dy === 0) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
            if (dy === 0) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
            if (dx === 0) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
            if (dx === 0) { dx = 1; dy = 0; }
            break;
        case ' ':
            e.preventDefault();
            if (gameStarted) {
                gamePaused = !gamePaused;
                if (gamePaused) {
                    clearInterval(gameLoop);
                    gameLoop = null;
                    startBtn.textContent = 'Resume';
                } else {
                    gameLoop = setInterval(drawGame, 100);
                    startBtn.textContent = 'Pause';
                }
            }
            break;
    }
});

startBtn.addEventListener('click', startGame);

draw();
