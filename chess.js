class ChessGame {
    constructor() {
        this.board = [];
        this.currentPlayer = 'white';
        this.selectedPiece = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.gameState = 'playing'; // playing, check, checkmate, stalemate
        this.moveCount = 0;
        
        this.initializeBoard();
        this.setupEventListeners();
        this.updateDisplay();
    }

    initializeBoard() {
        // Initialize empty board
        for (let row = 0; row < 8; row++) {
            this.board[row] = [];
            for (let col = 0; col < 8; col++) {
                this.board[row][col] = null;
            }
        }

        // Set up initial piece positions
        this.setupPieces();
        this.renderBoard();
    }

    setupPieces() {
        // White pieces (bottom)
        this.board[7][0] = { type: 'rook', color: 'white', hasMoved: false };
        this.board[7][1] = { type: 'knight', color: 'white', hasMoved: false };
        this.board[7][2] = { type: 'bishop', color: 'white', hasMoved: false };
        this.board[7][3] = { type: 'queen', color: 'white', hasMoved: false };
        this.board[7][4] = { type: 'king', color: 'white', hasMoved: false };
        this.board[7][5] = { type: 'bishop', color: 'white', hasMoved: false };
        this.board[7][6] = { type: 'knight', color: 'white', hasMoved: false };
        this.board[7][7] = { type: 'rook', color: 'white', hasMoved: false };

        // White pawns
        for (let col = 0; col < 8; col++) {
            this.board[6][col] = { type: 'pawn', color: 'white', hasMoved: false };
        }

        // Black pieces (top)
        this.board[0][0] = { type: 'rook', color: 'black', hasMoved: false };
        this.board[0][1] = { type: 'knight', color: 'black', hasMoved: false };
        this.board[0][2] = { type: 'bishop', color: 'black', hasMoved: false };
        this.board[0][3] = { type: 'queen', color: 'black', hasMoved: false };
        this.board[0][4] = { type: 'king', color: 'black', hasMoved: false };
        this.board[0][5] = { type: 'bishop', color: 'black', hasMoved: false };
        this.board[0][6] = { type: 'knight', color: 'black', hasMoved: false };
        this.board[0][7] = { type: 'rook', color: 'black', hasMoved: false };

        // Black pawns
        for (let col = 0; col < 8; col++) {
            this.board[1][col] = { type: 'pawn', color: 'black', hasMoved: false };
        }
    }

    renderBoard() {
        const boardElement = document.getElementById('chess-board');
        boardElement.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;

                if (this.board[row][col]) {
                    const piece = document.createElement('div');
                    piece.className = `piece ${this.board[row][col].color}`;
                    piece.textContent = this.getPieceSymbol(this.board[row][col]);
                    piece.dataset.row = row;
                    piece.dataset.col = col;
                    square.appendChild(piece);
                }

                boardElement.appendChild(square);
            }
        }
    }

    getPieceSymbol(piece) {
        const symbols = {
            'king': '♔',
            'queen': '♕',
            'rook': '♖',
            'bishop': '♗',
            'knight': '♘',
            'pawn': '♙'
        };
        return symbols[piece.type];
    }

    setupEventListeners() {
        const board = document.getElementById('chess-board');
        board.addEventListener('click', (e) => this.handleSquareClick(e));

        document.getElementById('new-game-btn').addEventListener('click', () => this.newGame());
        document.getElementById('reset-game-btn').addEventListener('click', () => this.resetGame());
    }

    handleSquareClick(e) {
        // Handle clicks on both squares and pieces
        let square, row, col, piece;
        
        if (e.target.classList.contains('piece')) {
            // Clicked on a piece
            const pieceElement = e.target;
            row = parseInt(pieceElement.dataset.row);
            col = parseInt(pieceElement.dataset.col);
            piece = this.board[row][col];
            square = pieceElement.parentElement;
        } else if (e.target.classList.contains('square')) {
            // Clicked on a square
            square = e.target;
            row = parseInt(square.dataset.row);
            col = parseInt(square.dataset.col);
            piece = this.board[row][col];
        } else {
            return; // Clicked on something else
        }

        // Clear previous selections
        this.clearHighlights();

        if (this.selectedPiece) {
            // Attempt to move piece
            if (this.isValidMove(this.selectedPiece.row, this.selectedPiece.col, row, col)) {
                this.makeMove(this.selectedPiece.row, this.selectedPiece.col, row, col);
                this.selectedPiece = null;
            } else if (piece && piece.color === this.currentPlayer) {
                // Select new piece
                this.selectPiece(row, col);
            }
        } else if (piece && piece.color === this.currentPlayer) {
            // Select piece
            this.selectPiece(row, col);
        }
    }

    selectPiece(row, col) {
        this.selectedPiece = { row, col };
        this.highlightSquare(row, col, 'selected');
        
        // Also highlight the piece itself
        const pieceElement = document.querySelector(`.piece[data-row="${row}"][data-col="${col}"]`);
        if (pieceElement) {
            pieceElement.classList.add('selected');
        }
        
        this.showValidMoves(row, col);
    }

    clearHighlights() {
        document.querySelectorAll('.square.selected, .square.valid-move').forEach(square => {
            square.classList.remove('selected', 'valid-move');
        });
        document.querySelectorAll('.piece.selected').forEach(piece => {
            piece.classList.remove('selected');
        });
    }

    highlightSquare(row, col, className) {
        const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (square) {
            square.classList.add(className);
        }
    }

    showValidMoves(row, col) {
        this.validMoves = this.getValidMoves(row, col);
        
        this.validMoves.forEach(move => {
            this.highlightSquare(move.row, move.col, 'valid-move');
        });
    }

    getValidMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];

        const moves = [];
        const directions = this.getPieceDirections(piece.type);

        if (piece.type === 'pawn') {
            moves.push(...this.getPawnMoves(row, col, piece));
        } else if (piece.type === 'knight') {
            moves.push(...this.getKnightMoves(row, col, piece));
        } else {
            // For sliding pieces (rook, bishop, queen, king)
            directions.forEach(direction => {
                let newRow = row + direction.row;
                let newCol = col + direction.col;
                
                while (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                    const targetPiece = this.board[newRow][newCol];
                    
                    if (!targetPiece) {
                        moves.push({ row: newRow, col: newCol });
                    } else {
                        if (targetPiece.color !== piece.color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                        break;
                    }

                    if (piece.type === 'king') break; // King only moves one square
                    
                    newRow += direction.row;
                    newCol += direction.col;
                }
            });
        }

        // Filter out moves that would put own king in check
        return moves.filter(move => !this.wouldPutKingInCheck(row, col, move.row, move.col));
    }

    getBasicMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];

        const moves = [];
        const directions = this.getPieceDirections(piece.type);

        if (piece.type === 'pawn') {
            moves.push(...this.getPawnMoves(row, col, piece));
        } else if (piece.type === 'knight') {
            moves.push(...this.getKnightMoves(row, col, piece));
        } else {
            // For sliding pieces (rook, bishop, queen, king)
            directions.forEach(direction => {
                let newRow = row + direction.row;
                let newCol = col + direction.col;
                
                while (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                    const targetPiece = this.board[newRow][newCol];
                    
                    if (!targetPiece) {
                        moves.push({ row: newRow, col: newCol });
                    } else {
                        if (targetPiece.color !== piece.color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                        break;
                    }

                    if (piece.type === 'king') break; // King only moves one square
                    
                    newRow += direction.row;
                    newCol += direction.col;
                }
            });
        }

        return moves;
    }

    getPieceDirections(pieceType) {
        const directions = {
            'rook': [{ row: -1, col: 0 }, { row: 1, col: 0 }, { row: 0, col: -1 }, { row: 0, col: 1 }],
            'bishop': [{ row: -1, col: -1 }, { row: -1, col: 1 }, { row: 1, col: -1 }, { row: 1, col: 1 }],
            'queen': [
                { row: -1, col: 0 }, { row: 1, col: 0 }, { row: 0, col: -1 }, { row: 0, col: 1 },
                { row: -1, col: -1 }, { row: -1, col: 1 }, { row: 1, col: -1 }, { row: 1, col: 1 }
            ],
            'king': [
                { row: -1, col: 0 }, { row: 1, col: 0 }, { row: 0, col: -1 }, { row: 0, col: 1 },
                { row: -1, col: -1 }, { row: -1, col: 1 }, { row: 1, col: -1 }, { row: 1, col: 1 }
            ]
        };
        return directions[pieceType] || [];
    }

    getPawnMoves(row, col, piece) {
        const moves = [];
        const direction = piece.color === 'white' ? -1 : 1;
        const startRow = piece.color === 'white' ? 6 : 1;

        // Forward move
        if (this.isValidPosition(row + direction, col) && !this.board[row + direction][col]) {
            moves.push({ row: row + direction, col: col });
            
            // Double move from starting position
            if (row === startRow && !this.board[row + 2 * direction][col]) {
                moves.push({ row: row + 2 * direction, col: col });
            }
        }

        // Diagonal captures
        const captureCols = [col - 1, col + 1];
        captureCols.forEach(newCol => {
            if (this.isValidPosition(row + direction, newCol)) {
                const targetPiece = this.board[row + direction][newCol];
                if (targetPiece && targetPiece.color !== piece.color) {
                    moves.push({ row: row + direction, col: newCol });
                }
            }
        });

        return moves;
    }

    getKnightMoves(row, col, piece) {
        const moves = [];
        const knightMoves = [
            { row: -2, col: -1 }, { row: -2, col: 1 }, { row: -1, col: -2 }, { row: -1, col: 2 },
            { row: 1, col: -2 }, { row: 1, col: 2 }, { row: 2, col: -1 }, { row: 2, col: 1 }
        ];

        knightMoves.forEach(move => {
            const newRow = row + move.row;
            const newCol = col + move.col;
            
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece || targetPiece.color !== piece.color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        });

        return moves;
    }

    isValidPosition(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    isValidMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        if (!piece || piece.color !== this.currentPlayer) return false;

        const validMoves = this.getValidMoves(fromRow, fromCol);
        return validMoves.some(move => move.row === toRow && move.col === toCol);
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];

        // Update piece position
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;

        // Mark piece as moved
        piece.hasMoved = true;

        // Handle pawn promotion
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            piece.type = 'queen';
        }

        // Record move
        this.recordMove(fromRow, fromCol, toRow, toCol, capturedPiece);

        // Switch players
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';

        // Check game state
        this.checkGameState();

        // Update display
        this.renderBoard();
        this.updateDisplay();
    }

    recordMove(fromRow, fromCol, toRow, toCol, capturedPiece) {
        this.moveCount++;
        const move = {
            number: this.moveCount,
            from: this.getSquareNotation(fromRow, fromCol),
            to: this.getSquareNotation(toRow, toCol),
            piece: this.board[toRow][toCol].type,
            color: this.board[toRow][toCol].color,
            captured: capturedPiece ? capturedPiece.type : null
        };
        this.moveHistory.push(move);
    }

    getSquareNotation(row, col) {
        const files = 'abcdefgh';
        const ranks = '87654321';
        return files[col] + ranks[row];
    }

    wouldPutKingInCheck(fromRow, fromCol, toRow, toCol) {
        // Temporarily make the move
        const tempPiece = this.board[fromRow][fromCol];
        const tempTarget = this.board[toRow][toCol];
        
        this.board[toRow][toCol] = tempPiece;
        this.board[fromRow][fromCol] = null;

        // Check if king is in check
        const isInCheck = this.isKingInCheck(tempPiece.color);

        // Restore the board
        this.board[fromRow][fromCol] = tempPiece;
        this.board[toRow][toCol] = tempTarget;

        return isInCheck;
    }

    isKingInCheck(color) {
        // Find king position
        let kingRow, kingCol;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    kingRow = row;
                    kingCol = col;
                    break;
                }
            }
        }

        // Check if any opponent piece can attack the king
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color !== color) {
                    const moves = this.getBasicMoves(row, col);
                    if (moves.some(move => move.row === kingRow && move.col === kingCol)) {
                        return true;
                    }
                }
            }
        }

        return false;
    }

    checkGameState() {
        const isInCheck = this.isKingInCheck(this.currentPlayer);
        
        if (isInCheck) {
            if (this.isCheckmate()) {
                this.gameState = 'checkmate';
            } else {
                this.gameState = 'check';
            }
        } else if (this.isStalemate()) {
            this.gameState = 'stalemate';
        } else {
            this.gameState = 'playing';
        }
    }

    isCheckmate() {
        // Check if any legal move exists for the current player
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === this.currentPlayer) {
                    const moves = this.getValidMoves(row, col);
                    if (moves.length > 0) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    isStalemate() {
        // Check if no legal moves exist but king is not in check
        if (this.isKingInCheck(this.currentPlayer)) return false;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === this.currentPlayer) {
                    const moves = this.getValidMoves(row, col);
                    if (moves.length > 0) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    updateDisplay() {
        // Update turn indicator
        document.getElementById('current-turn').textContent = this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1);
        
        // Update game status
        const statusElement = document.getElementById('game-status');
        statusElement.className = `game-status ${this.gameState}`;
        
        switch (this.gameState) {
            case 'check':
                statusElement.textContent = `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)} is in check!`;
                break;
            case 'checkmate':
                const winner = this.currentPlayer === 'white' ? 'Black' : 'White';
                statusElement.textContent = `Checkmate! ${winner} wins!`;
                break;
            case 'stalemate':
                statusElement.textContent = 'Stalemate! The game is a draw.';
                break;
            default:
                statusElement.textContent = 'Game in progress...';
        }

        // Update move history
        this.updateMoveHistory();
    }

    updateMoveHistory() {
        const moveList = document.getElementById('move-list');
        moveList.innerHTML = '';

        this.moveHistory.forEach(move => {
            const moveItem = document.createElement('div');
            moveItem.className = 'move-item';
            moveItem.innerHTML = `
                <span class="move-number">${move.number}.</span>
                ${move.piece} ${move.from}-${move.to}
                ${move.captured ? `(captures ${move.captured})` : ''}
            `;
            moveList.appendChild(moveItem);
        });
    }

    newGame() {
        this.board = [];
        this.currentPlayer = 'white';
        this.selectedPiece = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.gameState = 'playing';
        this.moveCount = 0;
        
        this.initializeBoard();
        this.updateDisplay();
    }

    resetGame() {
        this.newGame();
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChessGame();
});
