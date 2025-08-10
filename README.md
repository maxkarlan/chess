# Interactive Chess Game

A fully functional, interactive chess game built with HTML, CSS, and JavaScript that supports 2-player gameplay with complete chess rules.

## Features

- **Complete Chess Rules**: All standard chess piece movements and rules implemented
- **Visual Feedback**: Highlights valid moves and selected pieces
- **Game State Detection**: Automatically detects check, checkmate, and stalemate
- **Move History**: Tracks and displays all moves made during the game
- **Responsive Design**: Works on both desktop and mobile devices
- **Modern UI**: Clean, intuitive interface with smooth animations

## How to Play

1. **Open the Game**: Open `index.html` in any modern web browser
2. **Game Setup**: The game automatically starts with white pieces at the bottom and black pieces at the top
3. **Making Moves**:
   - Click on a piece to select it (it will be highlighted in blue)
   - Valid moves will be highlighted in green
   - Click on a valid move destination to move the piece
4. **Game Flow**: Players take turns, with white moving first
5. **Win Conditions**: 
   - **Checkmate**: When a king is in check and no legal move can prevent capture
   - **Stalemate**: When a player has no legal moves but is not in check

## Chess Rules Implemented

### Piece Movements

- **Pawn**: Moves forward one square (or two from starting position), captures diagonally
- **Rook**: Moves horizontally and vertically any number of squares
- **Bishop**: Moves diagonally any number of squares
- **Knight**: Moves in L-shape (2 squares in one direction, then 1 square perpendicular)
- **Queen**: Combines rook and bishop movements
- **King**: Moves one square in any direction

### Special Rules

- **Pawn Promotion**: Pawns automatically become queens when reaching the opposite end
- **Check Detection**: Prevents moves that would put your own king in check
- **Legal Move Validation**: Only allows moves that follow chess rules
- **Turn Management**: Enforces proper turn order

## Game Controls

- **New Game**: Starts a fresh game
- **Reset Game**: Resets the current game to starting position

## Technical Details

- **Frontend**: Pure HTML, CSS, and JavaScript (no external dependencies)
- **Architecture**: Object-oriented design with the `ChessGame` class
- **State Management**: Comprehensive game state tracking
- **Responsive Design**: CSS Grid and Flexbox for layout
- **Accessibility**: Clear visual indicators and intuitive controls

## Browser Compatibility

Works in all modern browsers including:
- Chrome
- Firefox
- Safari
- Edge

## File Structure

```
ChessTest/
├── index.html      # Main HTML file
├── styles.css      # CSS styling
├── chess.js        # Game logic and functionality
└── README.md       # This file
```

## Getting Started

1. Download or clone the files to your local machine
2. Open `index.html` in your web browser
3. Start playing chess!

The game is ready to play immediately with no setup required. Enjoy your chess game!
