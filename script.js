// ==== Screens ====
const menuScreen = document.getElementById("menuScreen")
const gameScreen = document.getElementById("gameScreen")
const gameOverScreen = document.getElementById("gameOverScreen")
const playBtn = document.getElementById("playBtn")
const restartBtn = document.getElementById("restartBtn")
const finalScore = document.getElementById("finalScore")
const scoreDisplay = document.getElementById("scoreDisplay")
const hitSound = document.getElementById("hitSound")

// ==== Canvas ====
const canvas = document.getElementById("gameCanvas")
const ctx = canvas.getContext("2d")
const WIDTH = canvas.width
const HEIGHT = canvas.height

// ==== Game Variables ====
let player, coin, enemies, score, keys, particles, gameLoopId

function initGame() {
    player = {x:200, y:320, width:35, height:35, speed:5, color:"#ff5555"}
    coin = {x: Math.random()*360, y: Math.random()*360, width:18, height:18, color:"yellow"}
    
    // ===== ENEMIES: 2 & SPEED BALANCED =====
    enemies = []
    for(let i=0;i<2;i++){
        enemies.push({x:Math.random()*360, y:-Math.random()*400, width:32, height:32, speed:1.5 + Math.random(), color:"orange"})
    }

    particles = []
    score = 0
    keys = {}
}

// ==== Controls ====
document.addEventListener("keydown", e=>keys[e.key]=true)
document.addEventListener("keyup", e=>keys[e.key]=false)

// ==== Collision ====
function checkCollision(a,b){
    return a.x < b.x + b.width && a.x + a.width > b.x &&
           a.y < b.y + b.height && a.y + a.height > b.y
}

// ==== Particle Trail ====
function addTrail(x,y,color){
    particles.push({x,y,radius:5,life:20,color})
}

function updateParticles(){
    for(let i=particles.length-1;i>=0;i--){
        let p = particles[i]
        p.life--
        p.radius *=0.95
        if(p.life<=0) particles.splice(i,1)
    }
}

function drawParticles(){
    particles.forEach(p=>{
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.life/20
        ctx.beginPath()
        ctx.arc(p.x,p.y,p.radius,0,Math.PI*2)
        ctx.fill()
        ctx.globalAlpha = 1
    })
}

// ==== Game Functions ====
function movePlayer(){
    if(keys["ArrowUp"]) player.y -= player.speed
    if(keys["ArrowDown"]) player.y += player.speed
    if(keys["ArrowLeft"]) player.x -= player.speed
    if(keys["ArrowRight"]) player.x += player.speed

    // Boundaries
    if(player.x<0) player.x=0
    if(player.y<0) player.y=0
    if(player.x+player.width>WIDTH) player.x=WIDTH-player.width
    if(player.y+player.height>HEIGHT) player.y=HEIGHT-player.height

    // Trail
    addTrail(player.x+player.width/2, player.y+player.height/2, player.color)
}

function drawPlayer(){
    ctx.fillStyle = player.color
    ctx.fillRect(player.x, player.y, player.width, player.height)
}

function drawCoin(){
    ctx.fillStyle = coin.color
    ctx.beginPath()
    ctx.arc(coin.x + coin.width/2, coin.y + coin.height/2, 10, 0, Math.PI*2)
    ctx.fill()
}

function updateCoin(){
    if(checkCollision(player,coin)){
        score += 100
        hitSound.currentTime = 0
        hitSound.play()
        coin.x = Math.random()*(WIDTH-coin.width)
        coin.y = Math.random()*(HEIGHT-coin.height)
        addTrail(coin.x+coin.width/2, coin.y+coin.height/2, "yellow")
    }
}

function moveEnemies(){
    enemies.forEach(enemy=>{
        enemy.y += enemy.speed
        if(enemy.y>HEIGHT){
            enemy.y=-40
            enemy.x=Math.random()*(WIDTH-enemy.width)
        }
    })
}

function drawEnemies(){
    enemies.forEach(enemy=>{
        ctx.fillStyle = enemy.color
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height)
    })
}

function checkEnemyCollision(){
    enemies.forEach(enemy=>{
        if(checkCollision(player,enemy)){
            endGame()
        }
    })
}

function drawScore(){
    scoreDisplay.textContent = "Score: " + score
}

// ==== Game Loop ====
function gameLoop(){
    ctx.clearRect(0,0,WIDTH,HEIGHT)

    // Background Particles
    ctx.fillStyle = "rgba(0,0,0,0.2)"
    ctx.fillRect(0,0,WIDTH,HEIGHT)

    updateParticles()
    drawParticles()

    movePlayer()
    drawPlayer()

    drawCoin()
    updateCoin()

    moveEnemies()
    drawEnemies()

    checkEnemyCollision()
    drawScore()

    gameLoopId = requestAnimationFrame(gameLoop)
}

// ==== Menu / Game Over ====
playBtn.addEventListener("click", ()=>{
    menuScreen.classList.remove("active")
    gameScreen.classList.add("active")
    initGame()
    gameLoop()
})

restartBtn.addEventListener("click", ()=>{
    gameOverScreen.classList.remove("active")
    gameScreen.classList.add("active")
    initGame()
    gameLoop()
})

function endGame(){
    cancelAnimationFrame(gameLoopId)
    gameScreen.classList.remove("active")
    gameOverScreen.classList.add("active")
    finalScore.textContent = "Score: " + score
}
