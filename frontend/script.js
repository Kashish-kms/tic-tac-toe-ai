const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const API_URL = "/api/move";
const STORAGE_SCORE = "ticTacToeScore";
const STORAGE_THEME = "ticTacToeTheme";

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");
const darkModeToggle = document.getElementById("darkModeToggle");
const difficultySelect = document.getElementById("difficulty");
const winsEl = document.getElementById("wins");
const lossesEl = document.getElementById("losses");
const drawsEl = document.getElementById("draws");

let board = Array(9).fill(null);
let gameOver = false;
let isAiThinking = false;
let winningLine = null;

// Builds the 9 cell elements in the board grid
function renderBoard() {
  boardEl.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cell";
    cell.dataset.index = String(i);
    cell.setAttribute("role", "gridcell");
    cell.setAttribute("aria-label", `Cell ${i + 1}`);

    const value = board[i];
    if (value) {
      cell.textContent = value;
      cell.classList.add("taken", value.toLowerCase());
    }

    if (gameOver || isAiThinking || value) {
      cell.classList.add("disabled");
    }

    if (winningLine && winningLine.includes(i)) {
      cell.classList.add("winning");
    }

    cell.addEventListener("click", () => handleCellClick(i));
    boardEl.appendChild(cell);
  }
}

// Updates the status message text shown above the board
function setStatus(message) {
  statusEl.textContent = message;
}

// Returns "X", "O", "draw", or null depending on the current board
function getGameResult(currentBoard) {
  for (const [a, b, c] of WIN_LINES) {
    if (
      currentBoard[a] &&
      currentBoard[a] === currentBoard[b] &&
      currentBoard[a] === currentBoard[c]
    ) {
      return { winner: currentBoard[a], line: [a, b, c] };
    }
  }
  if (currentBoard.every((cell) => cell !== null)) {
    return { winner: "draw", line: null };
  }
  return { winner: null, line: null };
}

// Loads wins, losses, and draws from localStorage into the scoreboard UI
function loadScore() {
  const raw = localStorage.getItem(STORAGE_SCORE);
  const score = raw ? JSON.parse(raw) : { wins: 0, losses: 0, draws: 0 };
  winsEl.textContent = String(score.wins);
  lossesEl.textContent = String(score.losses);
  drawsEl.textContent = String(score.draws);
  return score;
}

// Saves the current score object to localStorage and refreshes the UI
function saveScore(score) {
  localStorage.setItem(STORAGE_SCORE, JSON.stringify(score));
  winsEl.textContent = String(score.wins);
  lossesEl.textContent = String(score.losses);
  drawsEl.textContent = String(score.draws);
}

// Increments the appropriate score counter after a game ends
function recordResult(result) {
  const score = loadScore();
  if (result.winner === "X") {
    score.wins += 1;
  } else if (result.winner === "O") {
    score.losses += 1;
  } else if (result.winner === "draw") {
    score.draws += 1;
  }
  saveScore(score);
}

// Applies saved dark/light theme from localStorage on page load
function loadTheme() {
  const theme = localStorage.getItem(STORAGE_THEME) || "light";
  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    darkModeToggle.textContent = "Light mode";
  } else {
    document.documentElement.removeAttribute("data-theme");
    darkModeToggle.textContent = "Dark mode";
  }
}

// Toggles between light and dark theme and persists the choice
function toggleTheme() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  if (isDark) {
    document.documentElement.removeAttribute("data-theme");
    localStorage.setItem(STORAGE_THEME, "light");
    darkModeToggle.textContent = "Dark mode";
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem(STORAGE_THEME, "dark");
    darkModeToggle.textContent = "Light mode";
  }
}

// Ends the game: highlights winners, updates status, and records score
function endGame(result) {
  gameOver = true;
  winningLine = result.line;

  if (result.winner === "X") {
    setStatus("You win!");
  } else if (result.winner === "O") {
    setStatus("AI wins!");
  } else {
    setStatus("Draw!");
  }

  recordResult(result);
  renderBoard();
}

// Requests the AI's next move from the backend API
async function fetchAiMove() {
  const difficulty = difficultySelect.value;
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ board, difficulty }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to get AI move");
  }

  const data = await response.json();
  return data.move;
}

// Runs the AI turn after the player has moved
async function playAiTurn() {
  isAiThinking = true;
  setStatus("AI thinking...");
  renderBoard();

  try {
    const moveIndex = await fetchAiMove();
    if (moveIndex < 0 || moveIndex > 8 || board[moveIndex] !== null) {
      throw new Error("Invalid move from server");
    }

    board[moveIndex] = "O";
    const result = getGameResult(board);

    isAiThinking = false;

    if (result.winner) {
      endGame(result);
      return;
    }

    setStatus("Your turn");
    renderBoard();
  } catch (error) {
    isAiThinking = false;
    setStatus("Error — try again");
    console.error(error);
    renderBoard();
  }
}

// Handles a click on a board cell when it is the player's turn
function handleCellClick(index) {
  if (gameOver || isAiThinking || board[index] !== null) {
    return;
  }

  board[index] = "X";
  const result = getGameResult(board);

  if (result.winner) {
    endGame(result);
    return;
  }

  playAiTurn();
}

// Resets the board and game state without clearing the scoreboard
function resetGame() {
  board = Array(9).fill(null);
  gameOver = false;
  isAiThinking = false;
  winningLine = null;
  setStatus("Your turn");
  renderBoard();
}

// Wires up event listeners and initializes the app on load
function init() {
  loadTheme();
  loadScore();
  renderBoard();
  setStatus("Your turn");

  resetBtn.addEventListener("click", resetGame);
  darkModeToggle.addEventListener("click", toggleTheme);
  difficultySelect.addEventListener("change", () => {
    if (!gameOver && !isAiThinking) {
      setStatus("Your turn");
    }
  });
}

init();
