/*
Author:Harsh Bhanushali
Date:10/06/2024
Description:this script is to create a simple grid display for a connect 4 game.There are functions like intialize board to create the board showgrid to display it checkwinner and draw to check for the result using the game logic.there are eventlistners to chcek/capture the click of the button 
*/

//to setup the game logic
function Main() {
    const rows = 6;
    const cols = 7;
    let board = initializeBoard(rows, cols);
    let players = [];
    let currentPlayerIndex = 0;

    document.getElementById('startGameButton').addEventListener('click', () => {
        document.getElementById('opening').style.display = 'none';
        document.getElementById('player-input-section').style.display = 'block';
    });
//submit the names buttons
    document.getElementById('submitNamesButton').addEventListener('click', () => {
        players = getPlayers();
        document.getElementById('player-input-section').style.display = 'none';
        document.getElementById('board').style.display = 'block';
        document.getElementById('player-input').style.display = 'block';
        ShowGrid(board);
        updateMessage(`Player ${currentPlayerIndex + 1}, ${players[currentPlayerIndex]}, it's your turn!`);
    });

    document.getElementById('playerMoveButton').addEventListener('click', () => {
        const input = document.getElementById('playerMoveInput').value.trim();
        const col = parseInt(input) - 1;

        if (isNaN(col) || col < 0 || col >= cols) {
            updateMessage(`Invalid input. ${players[currentPlayerIndex]}, please enter a number between 1 and 7.`);
            return;
        }

        if (dropDisc(board, col, currentPlayerIndex === 0 ? '0' : '*')) {
            if (GameOverCheck(board, players, currentPlayerIndex)) {
                document.getElementById('playerMoveButton').disabled = true; 
                return;
            }
            currentPlayerIndex = (currentPlayerIndex + 1) % 2;
            updateMessage(`Player ${currentPlayerIndex + 1}, ${players[currentPlayerIndex]}, it’s your turn!`);
        } else {
            updateMessage(`Column is full! ${players[currentPlayerIndex]}, please choose another column.`);
        }

        ShowGrid(board);
    });
}
// to intialize an empty board
function initializeBoard(rows, cols) {
    return Array.from({ length: rows }, () => Array(cols).fill('-'));
}

function getPlayers() {
    const player1 = document.getElementById('player1Name').value || "Player 1";
    const player2 = document.getElementById('player2Name').value || "Player 2";
    return [player1, player2];
}
//display the current board
function ShowGrid(board) {
    const boardElement = document.getElementById('board');
    const boardDisplay = board.map(row => `| ${row.join(' ')} |`).join('\n');
    boardElement.innerText = `${boardDisplay}\n-----------------\n| 1 2 3 4 5 6 7 |\n-----------------`;
}

function updateMessage(message) {
    document.getElementById('output').innerText = message;
}

function dropDisc(board, col, disc) {
    for (let row = board.length - 1; row >= 0; row--) {
        if (board[row][col] === '-') {
            board[row][col] = disc;
            return true;
        }
    }
    return false;
}
//check for game end condition
function GameOverCheck(board, players, currentPlayerIndex) {
    if (CheckWinner(board)) {
        updateMessage(`Player ${currentPlayerIndex + 1}, ${players[currentPlayerIndex]} wins!`);
        return true;
    }
    if (CheckDraw(board)) {
        updateMessage("It's a draw!");
        return true;
    }
    return false;
}
//check if there is a winner on the board
function CheckWinner(board) {
    const directions = [
        { r: 0, c: 1 }, // horizontal
        { r: 1, c: 0 }, // vertical
        { r: 1, c: 1 }, // diagonal down-right
        { r: 1, c: -1 } // diagonal down-left
    ];

    for (let row = 0; row < board.length; row++) {
        for (let col = 0; col < board[0].length; col++) {
            const currentDisc = board[row][col];
            if (currentDisc === '-') continue;

            for (const { r, c } of directions) {
                if (checkDirection(board, row, col, r, c, currentDisc)) {
                    return true;
                }
            }
        }
    }
    return false;
}
//check if there are 4 consecutive symbols in one direction
function checkDirection(board, startRow, startCol, rowDir, colDir, disc) {
    let count = 0;

    for (let i = 0; i < 4; i++) {
        const row = startRow + i * rowDir;
        const col = startCol + i * colDir;
        if (row >= 0 && row < board.length && col >= 0 && col < board[0].length && board[row][col] === disc) {
            count++;
        } else {
            break;
        }
    }
    return count === 4;
}
//check for draw
function CheckDraw(board) {
    return board.every(row => row.every(cell => cell !== '-'));
}

//intialize game 
Main();
