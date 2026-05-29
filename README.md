# Tic Tac Toe AI

A full-stack Tic Tac Toe game where you play as **X** against an AI opponent (**O**) powered by the Minimax algorithm. Choose Easy, Medium, or Hard difficulty, track your score, and switch between light and dark themes.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)

## How to run locally

1. Open a terminal in the `backend` folder:

   ```bash
   cd tic-tac-toe-ai/backend
   npm install
   npm start
   ```

2. Open your browser at **http://localhost:3000**

The Express server serves the frontend and handles AI move requests at `POST /api/move`.

## How Minimax works

Minimax explores every possible future game state by alternating between the AI (maximizing) and the player (minimizing). Terminal outcomes are scored: **+10** if the AI wins, **-10** if the player wins, and **0** for a draw. Scores are adjusted by depth so the AI prefers faster wins and slower losses. On **Hard**, the search is complete and unbeatable; on **Medium**, search stops at depth 3; on **Easy**, moves are random.

## Folder structure

```
tic-tac-toe-ai/
├── frontend/
│   ├── index.html    # Game UI and layout
│   ├── style.css     # Grid board, themes, responsive styles
│   └── script.js     # Board logic, API calls, score & theme persistence
├── backend/
│   ├── server.js     # Express server, CORS, /api/move route
│   ├── ai.js         # Minimax AI with difficulty levels
│   └── package.json  # Dependencies and start script
└── README.md
```

## API

**POST** `/api/move`

Request body:

```json
{
  "board": [null, "X", null, "O", null, null, null, null, null],
  "difficulty": "hard"
}
```

Response:

```json
{
  "move": 4
}
```

- `board`: flat array of 9 cells — `"X"`, `"O"`, or `null`
- `difficulty`: `"easy"` | `"medium"` | `"hard"`
- `move`: cell index `0`–`8` for the AI's next play

## Future improvements

- Online multiplayer with WebSockets
- Animated move transitions and sound effects
- Larger boards (4×4) with alpha-beta pruning for performance
- User accounts and cloud-synced leaderboards
- Unit tests for Minimax edge cases and API validation
