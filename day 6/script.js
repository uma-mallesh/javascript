const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
]

const WIN_LINES = [
    { x1: 10, y1: 50, x2: 290, y2: 50 },
    { x1: 10, y1: 150, x2: 290, y2: 150 },
    { x1: 10, y1: 250, x2: 290, y2: 250 },
    { x1: 50, y1: 10, x2: 50, y2: 290 },
    { x1: 150, y1: 10, x2: 150, y2: 290 },
    { x1: 250, y1: 10, x2: 250, y2: 290 },
    { x1: 18, y1: 18, x2: 282, y2: 282 },
    { x1: 282, y1: 18, x2: 18, y2: 282 }
]

const gameShell = document.getElementById("game-shell")
const boardElement = document.getElementById("board")
const cells = [...document.querySelectorAll(".cell")]
const gameStatus = document.getElementById("game-status")
const turnIndicator = document.getElementById("turn-indicator")
const modeSwitch = document.getElementById("mode-switch")
const difficultyControl = document.getElementById("difficulty-control")
const difficultySelect = document.getElementById("ai-difficulty")
const playAgainButton = document.getElementById("play-again")
const winLine = document.getElementById("win-line")
const winStrike = document.getElementById("win-strike")
const soundToggle = document.getElementById("sound-toggle")
const confettiCanvas = document.getElementById("confetti-canvas")
const confettiContext = confettiCanvas.getContext("2d")

let board = Array(9).fill(null)
let currentPlayer = "X"
let mode = "local"
let difficulty = "easy"
let gameActive = true
let resetTimer
let aiTimer
let soundEnabled = false
let audioContext
let confettiFrame = 0
let confettiParticles = []
const scores = { X: 0, O: 0, draw: 0 }
const scoreFrames = new Map()

const announce = (message) => {
    gameStatus.textContent = message
}

const updateTurn = () => {
    turnIndicator.dataset.turn = currentPlayer
    gameShell.dataset.turn = currentPlayer
    turnIndicator.setAttribute("aria-label", `Player ${currentPlayer}'s turn`)
    if (mode === "ai" && currentPlayer === "O") {
        announce("AI is thinking...")
    } else if (mode === "ai") {
        announce("Your turn. You are X.")
    } else {
        announce(`Player ${currentPlayer}'s turn.`)
    }
}

const animateScore = (player, nextValue) => {
    const element = document.getElementById(`score-${player === "draw" ? "draw" : player.toLowerCase()}`)
    const previousFrame = scoreFrames.get(element.id)
    if (previousFrame) cancelAnimationFrame(previousFrame)

    const startValue = Number(element.textContent)
    const startTime = performance.now()
    const duration = 420

    element.classList.remove("is-counting")
    void element.offsetWidth
    element.classList.add("is-counting")

    const tick = (now) => {
        const progress = Math.min((now - startTime) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        element.textContent = String(Math.round(startValue + (nextValue - startValue) * eased))
        if (progress < 1) {
            scoreFrames.set(element.id, requestAnimationFrame(tick))
        } else {
            scoreFrames.delete(element.id)
        }
    }

    scoreFrames.set(element.id, requestAnimationFrame(tick))
}

const addScore = (player) => {
    scores[player] += 1
    animateScore(player, scores[player])
}

const winnerFor = (state) => {
    for (const combination of WINNING_COMBINATIONS) {
        const [first, second, third] = combination
        if (state[first] && state[first] === state[second] && state[first] === state[third]) {
            return { player: state[first], combination }
        }
    }
    return null
}

const markSvg = (player) => {
    if (player === "X") {
        return `<svg class="mark-svg mark-x" viewBox="0 0 100 100" aria-hidden="true">
            <path class="draw-mark" pathLength="100" d="M28 28 72 72" />
            <path class="draw-mark" pathLength="100" d="M72 28 28 72" />
        </svg>`
    }
    return `<svg class="mark-svg mark-o" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="draw-mark" pathLength="100" cx="50" cy="50" r="34" />
    </svg>`
}

const playTone = (frequency, startOffset = 0, duration = 0.12, volume = 0.035) => {
    if (!soundEnabled) return
    const AudioContextType = window.AudioContext || window.webkitAudioContext
    if (!AudioContextType) return

    if (!audioContext) audioContext = new AudioContextType()
    if (audioContext.state === "suspended") audioContext.resume()

    const start = audioContext.currentTime + startOffset
    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    oscillator.type = "sine"
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain)
    gain.connect(audioContext.destination)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.02)
}

const playWinChime = () => {
    playTone(523.25, 0, 0.22, 0.045)
    playTone(659.25, 0.12, 0.25, 0.04)
    playTone(783.99, 0.25, 0.38, 0.045)
}

const drawConfetti = (player) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    confettiCanvas.width = Math.round(width * pixelRatio)
    confettiCanvas.height = Math.round(height * pixelRatio)
    confettiContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

    const colors = player === "X"
        ? ["#00f5d4", "#8affed", "#d9fff9", "#8ca7ff"]
        : ["#ff2a85", "#ff8ab9", "#ffd0e1", "#b490ff"]
    const originX = width / 2
    const originY = height * 0.42

    confettiParticles = Array.from({ length: 92 }, () => {
        const angle = Math.random() * Math.PI * 2
        const speed = 3 + Math.random() * 7
        return {
            x: originX,
            y: originY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2,
            gravity: 0.12 + Math.random() * 0.1,
            rotation: Math.random() * Math.PI,
            spin: (Math.random() - 0.5) * 0.22,
            size: 3 + Math.random() * 5,
            life: 75 + Math.random() * 35,
            color: colors[Math.floor(Math.random() * colors.length)]
        }
    })

    if (confettiFrame) cancelAnimationFrame(confettiFrame)
    const animate = () => {
        confettiContext.clearRect(0, 0, width, height)
        confettiParticles = confettiParticles.filter((particle) => particle.life > 0)

        for (const particle of confettiParticles) {
            particle.x += particle.vx
            particle.y += particle.vy
            particle.vy += particle.gravity
            particle.vx *= 0.992
            particle.rotation += particle.spin
            particle.life -= 1

            confettiContext.save()
            confettiContext.translate(particle.x, particle.y)
            confettiContext.rotate(particle.rotation)
            confettiContext.globalAlpha = Math.min(1, particle.life / 24)
            confettiContext.fillStyle = particle.color
            confettiContext.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.62)
            confettiContext.restore()
        }

        if (confettiParticles.length) {
            confettiFrame = requestAnimationFrame(animate)
        } else {
            confettiContext.clearRect(0, 0, width, height)
            confettiFrame = 0
        }
    }
    confettiFrame = requestAnimationFrame(animate)
}

const finishGame = (result) => {
    gameActive = false
    cells.forEach((cell) => {
        cell.disabled = true
    })
    playAgainButton.hidden = false

    if (result) {
        result.combination.forEach((index) => cells[index].classList.add("is-winner"))
        const strike = WIN_LINES[WINNING_COMBINATIONS.indexOf(result.combination)]
        const { x1, y1, x2, y2 } = strike
        winStrike.setAttribute("x1", x1)
        winStrike.setAttribute("y1", y1)
        winStrike.setAttribute("x2", x2)
        winStrike.setAttribute("y2", y2)
        boardElement.style.setProperty("--winner-color", result.player === "X" ? "var(--cyan)" : "var(--pink)")
        winLine.classList.remove("is-visible")
        void winLine.offsetWidth
        winLine.classList.add("is-visible")
        addScore(result.player)
        announce(mode === "ai" && result.player === "X" ? "You win! The grid is yours." : `Player ${result.player} wins!`)
        drawConfetti(result.player)
        playWinChime()
        return
    }

    addScore("draw")
    boardElement.classList.remove("is-draw")
    void boardElement.offsetWidth
    boardElement.classList.add("is-draw")
    announce("It's a draw. No squares left.")
}

const placeMark = (index, player) => {
    board[index] = player
    const cell = cells[index]
    cell.classList.remove("is-empty")
    cell.dataset.player = player
    cell.disabled = true
    cell.setAttribute("aria-label", `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, ${player}`)
    cell.innerHTML = markSvg(player)
    playTone(player === "X" ? 540 : 420, 0, 0.1, 0.025)

    const result = winnerFor(board)
    if (result) {
        finishGame(result)
        return
    }
    if (board.every(Boolean)) {
        finishGame(null)
        return
    }

    currentPlayer = player === "X" ? "O" : "X"
    updateTurn()
    if (mode === "ai" && currentPlayer === "O") {
        aiTimer = window.setTimeout(makeAiMove, 520)
    }
}

const minimax = (state, depth, isMaximizing) => {
    const result = winnerFor(state)
    if (result?.player === "O") return 10 - depth
    if (result?.player === "X") return depth - 10
    if (state.every(Boolean)) return 0

    if (isMaximizing) {
        let bestScore = -Infinity
        for (let index = 0; index < state.length; index += 1) {
            if (state[index] !== null) continue
            state[index] = "O"
            bestScore = Math.max(bestScore, minimax(state, depth + 1, false))
            state[index] = null
        }
        return bestScore
    }

    let bestScore = Infinity
    for (let index = 0; index < state.length; index += 1) {
        if (state[index] !== null) continue
        state[index] = "X"
        bestScore = Math.min(bestScore, minimax(state, depth + 1, true))
        state[index] = null
    }
    return bestScore
}

const getUnbeatableMove = () => {
    let bestScore = -Infinity
    let bestMove = -1
    for (let index = 0; index < board.length; index += 1) {
        if (board[index] !== null) continue
        board[index] = "O"
        const score = minimax(board, 0, false)
        board[index] = null
        if (score > bestScore) {
            bestScore = score
            bestMove = index
        }
    }
    return bestMove
}

function makeAiMove() {
    if (!gameActive || mode !== "ai" || currentPlayer !== "O") return
    const emptyCells = board
        .map((value, index) => value === null ? index : -1)
        .filter((index) => index !== -1)
    const move = difficulty === "unbeatable"
        ? getUnbeatableMove()
        : emptyCells[Math.floor(Math.random() * emptyCells.length)]
    if (move !== undefined && move >= 0) placeMark(move, "O")
}

const resetRound = () => {
    window.clearTimeout(resetTimer)
    window.clearTimeout(aiTimer)
    gameActive = false
    playAgainButton.hidden = true
    boardElement.classList.add("is-resetting")
    cells.forEach((cell) => {
        cell.disabled = true
    })

    resetTimer = window.setTimeout(() => {
        board = Array(9).fill(null)
        currentPlayer = "X"
        boardElement.classList.remove("is-resetting", "is-draw")
        boardElement.style.removeProperty("--winner-color")
        winLine.classList.remove("is-visible")
        winStrike.setAttribute("x1", 10)
        winStrike.setAttribute("y1", 50)
        winStrike.setAttribute("x2", 290)
        winStrike.setAttribute("y2", 50)
        cells.forEach((cell, index) => {
            cell.innerHTML = ""
            cell.classList.remove("is-winner")
            cell.classList.add("is-empty")
            delete cell.dataset.player
            cell.disabled = false
            cell.setAttribute("aria-label", `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, empty`)
        })
        gameActive = true
        updateTurn()
    }, 300)
}

cells.forEach((cell) => {
    cell.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return
        const bounds = cell.getBoundingClientRect()
        cell.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`)
        cell.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`)
    })

    cell.addEventListener("click", () => {
        const index = Number(cell.dataset.index)
        if (!gameActive || board[index] !== null || (mode === "ai" && currentPlayer === "O")) return
        placeMark(index, currentPlayer)
    })
})

modeSwitch.querySelectorAll(".mode-option").forEach((button) => {
    button.addEventListener("click", () => {
        if (mode === button.dataset.mode) return
        mode = button.dataset.mode
        modeSwitch.dataset.mode = mode
        modeSwitch.querySelectorAll(".mode-option").forEach((option) => {
            option.setAttribute("aria-pressed", String(option === button))
        })
        difficultyControl.hidden = mode !== "ai"
        resetRound()
    })
})

difficultySelect.addEventListener("change", () => {
    difficulty = difficultySelect.value
})

playAgainButton.addEventListener("click", resetRound)

document.getElementById("reset-scores").addEventListener("click", () => {
    scores.X = 0
    scores.O = 0
    scores.draw = 0
    for (const id of ["score-x", "score-draw", "score-o"]) {
        const element = document.getElementById(id)
        const activeFrame = scoreFrames.get(id)
        if (activeFrame) cancelAnimationFrame(activeFrame)
        scoreFrames.delete(id)
        element.classList.remove("is-counting")
        void element.offsetWidth
        element.classList.add("is-counting")
        element.textContent = "0"
    }
})

soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled
    soundToggle.setAttribute("aria-pressed", String(soundEnabled))
    soundToggle.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on")
    if (soundEnabled) playTone(660, 0, 0.08, 0.025)
})

window.addEventListener("resize", () => {
    if (!confettiFrame) return
    confettiCanvas.width = Math.round(window.innerWidth * Math.min(window.devicePixelRatio || 1, 2))
    confettiCanvas.height = Math.round(window.innerHeight * Math.min(window.devicePixelRatio || 1, 2))
    confettiContext.setTransform(Math.min(window.devicePixelRatio || 1, 2), 0, 0, Math.min(window.devicePixelRatio || 1, 2), 0, 0)
})

updateTurn()
