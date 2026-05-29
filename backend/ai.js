/**
 * Tic Tac Toe AI — Minimax with difficulty levels.
 * AI plays "O", human plays "X".
 */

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

// Returns "X", "O", "draw", or null if the game is still in progress
function getGameResult(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  if (board.every((cell) => cell !== null)) {
    return "draw";
  }
  return null;
}

// Returns indices of all empty cells on the board
function getEmptyIndices(board) {
  const empty = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      empty.push(i);
    }
  }
  return empty;
}

// Picks a random index from an array of empty cell indices (Easy difficulty)
function pickRandomMove(emptyIndices) {
  const randomIndex = Math.floor(Math.random() * emptyIndices.length);
  return emptyIndices[randomIndex];
}

// Minimax: returns a score for the current board state (AI maximizes, player minimizes)
function minimax(board, depth, isMaximizing, maxDepth) {
  const result = getGameResult(board);

  if (result === "O") {
    return 10 - depth;
  }
  if (result === "X") {
    return depth - 10;
  }
  if (result === "draw") {
    return 0;
  }

  if (maxDepth !== null && depth >= maxDepth) {
    return 0;
  }

  const emptyIndices = getEmptyIndices(board);

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (const index of emptyIndices) {
      const nextBoard = [...board];
      nextBoard[index] = "O";
      const score = minimax(nextBoard, depth + 1, false, maxDepth);
      bestScore = Math.max(bestScore, score);
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (const index of emptyIndices) {
    const nextBoard = [...board];
    nextBoard[index] = "X";
    const score = minimax(nextBoard, depth + 1, true, maxDepth);
    bestScore = Math.min(bestScore, score);
  }
  return bestScore;
}

// Finds the empty cell index that yields the highest minimax score for the AI
function findBestMinimaxMove(board, maxDepth) {
  const emptyIndices = getEmptyIndices(board);
  let bestMove = emptyIndices[0];
  let bestScore = -Infinity;

  for (const index of emptyIndices) {
    const nextBoard = [...board];
    nextBoard[index] = "O";
    const score = minimax(nextBoard, 0, false, maxDepth);
    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  }

  return bestMove;
}

// Public API: returns the best cell index (0–8) for the given board and difficulty
function getBestMove(board, difficulty) {
  const boardCopy = [...board];
  const emptyIndices = getEmptyIndices(boardCopy);

  if (emptyIndices.length === 0) {
    return -1;
  }

  if (difficulty === "easy") {
    return pickRandomMove(emptyIndices);
  }

  if (difficulty === "medium") {
    return findBestMinimaxMove(boardCopy, 3);
  }

  return findBestMinimaxMove(boardCopy, null);
}

module.exports = { getBestMove };
