const express = require("express");
const cors = require("cors");
const { getBestMove } = require("./ai");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Serves the frontend static files from the sibling frontend folder
function serveStaticFrontend() {
  const path = require("path");
  app.use(express.static(path.join(__dirname, "..", "frontend")));
}

serveStaticFrontend();

// Validates that board is a 9-element array of "X", "O", or null
function isValidBoard(board) {
  if (!Array.isArray(board) || board.length !== 9) {
    return false;
  }
  return board.every(
    (cell) => cell === null || cell === "X" || cell === "O"
  );
}

// Validates difficulty string against allowed values
function isValidDifficulty(difficulty) {
  return ["easy", "medium", "hard"].includes(difficulty);
}

// POST /api/move — accepts board state and difficulty, returns AI move index
app.post("/api/move", (req, res) => {
  const { board, difficulty } = req.body;

  if (!isValidBoard(board)) {
    return res.status(400).json({
      error: "Invalid board. Expected an array of 9 elements (X, O, or null).",
    });
  }

  const resolvedDifficulty = difficulty || "hard";

  if (!isValidDifficulty(resolvedDifficulty)) {
    return res.status(400).json({
      error: 'Invalid difficulty. Use "easy", "medium", or "hard".',
    });
  }

  const move = getBestMove(board, resolvedDifficulty);

  if (move < 0 || move > 8 || board[move] !== null) {
    return res.status(400).json({ error: "No valid moves available." });
  }

  res.json({ move });
});

// Starts the Express server on port 3000
function startServer() {
  app.listen(PORT, () => {
    console.log(`Tic Tac Toe AI server running at http://localhost:${PORT}`);
  });
}

startServer();
