import { create } from 'zustand';

// Types
export type PlayerRole = 'TIGER' | 'GOAT';
export type GamePhase = 'PLACEMENT' | 'MOVEMENT' | 'GAME_OVER';

export interface Position {
  r: number; // 0-4
  c: number; // 0-4
}

export interface Piece {
  id: string;
  type: PlayerRole;
  position: Position;
}

export interface GameStore {
  tigers: Piece[];
  goats: Piece[];
  goatsPlaced: number;
  goatsCaptured: number;
  turn: PlayerRole;
  phase: GamePhase;
  winner: PlayerRole | null;
  selectedPieceId: string | null;
  validMoves: Position[];
  moveHistory: any[];
  
  // Actions
  selectPiece: (id: string | null) => void;
  placeGoat: (pos: Position) => void;
  movePiece: (to: Position) => void;
  resetGame: () => void;
}

// Helper: Check if two positions are connected
// In BaghChal, orthogonal moves are always valid.
// Diagonal moves are valid if (r+c) is even (checkerboard pattern).
function areConnected(p1: Position, p2: Position): boolean {
  const dr = Math.abs(p1.r - p2.r);
  const dc = Math.abs(p1.c - p2.c);
  
  // Must be adjacent
  if (dr > 1 || dc > 1) return false;
  if (dr === 0 && dc === 0) return false;
  
  // Orthogonal is always valid
  if (dr === 0 || dc === 0) return true;
  
  // Diagonal: valid if both squares allow diagonal moves.
  // Standard board: Diagonals exist on squares where (r+c) is even? 
  // No, actually a simpler rule for standard board:
  // Points with even sum of coords (0,0), (0,2), (1,1) etc. have diagonals.
  // Points with odd sum (0,1), (1,0) etc. do NOT have diagonals.
  const isEvenSum = (p1.r + p1.c) % 2 === 0;
  return isEvenSum; 
}

// Initial State
const INITIAL_TIGERS: Piece[] = [
  { id: 't1', type: 'TIGER', position: { r: 0, c: 0 } },
  { id: 't2', type: 'TIGER', position: { r: 0, c: 4 } },
  { id: 't3', type: 'TIGER', position: { r: 4, c: 0 } },
  { id: 't4', type: 'TIGER', position: { r: 4, c: 4 } },
];

export const useGameStore = create<GameStore>((set, get) => ({
  tigers: [...INITIAL_TIGERS],
  goats: [],
  goatsPlaced: 0,
  goatsCaptured: 0,
  turn: 'GOAT', // Goat starts placing
  phase: 'PLACEMENT',
  winner: null,
  selectedPieceId: null,
  validMoves: [],
  moveHistory: [],

  resetGame: () => {
    set({
      tigers: [...INITIAL_TIGERS],
      goats: [],
      goatsPlaced: 0,
      goatsCaptured: 0,
      turn: 'GOAT',
      phase: 'PLACEMENT',
      winner: null,
      selectedPieceId: null,
      validMoves: [],
      moveHistory: [],
    });
  },

  selectPiece: (id) => {
    const { phase, turn, tigers, goats, goatsPlaced } = get();
    
    // Only current player can select their pieces
    // In placement phase, goats are not on board yet to be moved (unless all 20 placed)
    if (phase === 'GAME_OVER') return;

    if (id === null) {
      set({ selectedPieceId: null, validMoves: [] });
      return;
    }

    // Find piece
    const piece = [...tigers, ...goats].find(p => p.id === id);
    if (!piece) return;

    // Check turn
    if (piece.type !== turn) return;

    // Goats can only move in MOVEMENT phase
    if (piece.type === 'GOAT' && phase === 'PLACEMENT') return;

    // Calculate valid moves
    const validMoves: Position[] = [];
    const occupied = new Set([...tigers, ...goats].map(p => `${p.position.r},${p.position.c}`));
    
    const possibleNeighbors: Position[] = [];
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        if (r === 0 && c === 0) continue;
        const target = { r: piece.position.r + r, c: piece.position.c + c };
        if (target.r >= 0 && target.r <= 4 && target.c >= 0 && target.c <= 4) {
          if (areConnected(piece.position, target)) {
            possibleNeighbors.push(target);
          }
        }
      }
    }

    // Check simple moves (1 step to empty)
    possibleNeighbors.forEach(pos => {
      if (!occupied.has(`${pos.r},${pos.c}`)) {
        validMoves.push(pos);
      }
    });

    // Check captures (Tigers only) - Jump over Goat
    if (piece.type === 'TIGER') {
      possibleNeighbors.forEach(neighbor => {
        // Check if neighbor is a GOAT
        const neighborKey = `${neighbor.r},${neighbor.c}`;
        const isGoat = goats.some(g => g.position.r === neighbor.r && g.position.c === neighbor.c);
        
        if (isGoat) {
          // Check jump landing spot
          const dr = neighbor.r - piece.position.r;
          const dc = neighbor.c - piece.position.c;
          const jumpDest = { r: neighbor.r + dr, c: neighbor.c + dc };
          
          if (jumpDest.r >= 0 && jumpDest.r <= 4 && jumpDest.c >= 0 && jumpDest.c <= 4) {
            // Must be connected linearly (implicit if neighbor connected and same direction)
            // But we must check if jumpDest is empty
            if (!occupied.has(`${jumpDest.r},${jumpDest.c}`)) {
              validMoves.push(jumpDest);
            }
          }
        }
      });
    }

    set({ selectedPieceId: id, validMoves });
  },

  placeGoat: (pos) => {
    const { phase, turn, goats, tigers, goatsPlaced } = get();
    
    if (phase !== 'PLACEMENT' || turn !== 'GOAT') return;
    
    // Check if occupied
    const isOccupied = [...goats, ...tigers].some(p => p.position.r === pos.r && p.position.c === pos.c);
    if (isOccupied) return;

    const newGoat: Piece = {
      id: `g${goatsPlaced + 1}`,
      type: 'GOAT',
      position: pos
    };

    const newGoatsPlaced = goatsPlaced + 1;
    const newPhase = newGoatsPlaced >= 20 ? 'MOVEMENT' : 'PLACEMENT';
    
    set({
      goats: [...goats, newGoat],
      goatsPlaced: newGoatsPlaced,
      phase: newPhase,
      turn: 'TIGER', // Turn passes to Tiger
      moveHistory: [...get().moveHistory, { type: 'PLACE', pos }]
    });
    
    get().checkWinCondition();
  },

  movePiece: (to) => {
    const { selectedPieceId, tigers, goats, turn, validMoves } = get();
    if (!selectedPieceId) return;

    // Verify move is valid
    const isValid = validMoves.some(m => m.r === to.r && m.c === to.c);
    if (!isValid) return;

    // Find piece
    const isTiger = tigers.some(t => t.id === selectedPieceId);
    let capturedGoatId: string | null = null;

    if (isTiger) {
      const tiger = tigers.find(t => t.id === selectedPieceId)!;
      // Check capture logic (distance > 1 means jump)
      const dr = Math.abs(tiger.position.r - to.r);
      const dc = Math.abs(tiger.position.c - to.c);
      
      if (dr > 1 || dc > 1) {
        // Captured! Find the goat in between
        const midR = (tiger.position.r + to.r) / 2;
        const midC = (tiger.position.c + to.c) / 2;
        const capturedGoat = goats.find(g => g.position.r === midR && g.position.c === midC);
        if (capturedGoat) capturedGoatId = capturedGoat.id;
      }

      const newTigers = tigers.map(t => t.id === selectedPieceId ? { ...t, position: to } : t);
      const newGoats = capturedGoatId ? goats.filter(g => g.id !== capturedGoatId) : goats;
      const newCapturedCount = get().goatsCaptured + (capturedGoatId ? 1 : 0);

      set({
        tigers: newTigers,
        goats: newGoats,
        goatsCaptured: newCapturedCount,
        turn: 'GOAT',
        selectedPieceId: null,
        validMoves: [],
        moveHistory: [...get().moveHistory, { type: 'MOVE', from: tiger.position, to, captured: capturedGoatId }]
      });

    } else {
      const newGoats = goats.map(g => g.id === selectedPieceId ? { ...g, position: to } : g);
      set({
        goats: newGoats,
        turn: 'TIGER',
        selectedPieceId: null,
        validMoves: [],
        moveHistory: [...get().moveHistory, { type: 'MOVE', from: goats.find(g=>g.id===selectedPieceId)?.position, to }]
      });
    }

    get().checkWinCondition();
  },
  
  checkWinCondition: () => {
    const { goatsCaptured, tigers, goats, turn, goatsPlaced } = get();
    
    // Condition 1: Tigers win (5 captures)
    if (goatsCaptured >= 5) {
      set({ phase: 'GAME_OVER', winner: 'TIGER' });
      return;
    }
    
    // Condition 2: Goats win (Tigers trapped)
    // We check if ANY tiger has ANY valid move
    const occupied = new Set([...tigers, ...goats].map(p => `${p.position.r},${p.position.c}`));
    let canMove = false;
    
    for (const tiger of tigers) {
      // Check neighbors and jumps
      for (let r = -1; r <= 1; r++) {
        for (let c = -1; c <= 1; c++) {
          if (r === 0 && c === 0) continue;
          const target = { r: tiger.position.r + r, c: tiger.position.c + c };
          
          if (target.r >= 0 && target.r <= 4 && target.c >= 0 && target.c <= 4) {
             if (areConnected(tiger.position, target)) {
                // Check simple move
                if (!occupied.has(`${target.r},${target.c}`)) {
                  canMove = true;
                  break;
                }
                // Check jump
                const isGoat = goats.some(g => g.position.r === target.r && g.position.c === target.c);
                if (isGoat) {
                   const jumpDest = { r: target.r + r, c: target.c + c };
                   if (jumpDest.r >= 0 && jumpDest.r <= 4 && jumpDest.c >= 0 && jumpDest.c <= 4) {
                     if (!occupied.has(`${jumpDest.r},${jumpDest.c}`)) {
                       canMove = true;
                       break;
                     }
                   }
                }
             }
          }
        }
        if (canMove) break;
      }
      if (canMove) break;
    }
    
    
    if (!canMove) {
      set({ phase: 'GAME_OVER', winner: 'GOAT' });
    }
  },

  makeAIMove: () => {
    const { turn, phase, tigers, goats, goatsPlaced, validMoves, selectPiece, placeGoat, movePiece } = get();
    
    // Simple Random AI
    if (phase === 'PLACEMENT' && turn === 'GOAT') {
      // Find empty spot
      // Randomly try spots until valid
      let attempts = 0;
      while (attempts < 100) {
        const r = Math.floor(Math.random() * 5);
        const c = Math.floor(Math.random() * 5);
        const isOccupied = [...tigers, ...goats].some(p => p.position.r === r && p.position.c === c);
        if (!isOccupied) {
          placeGoat({ r, c });
          return;
        }
        attempts++;
      }
    } else {
      // Movement Phase (or Tiger Placement phase which doesn't exist, Tigers start placed)
      const pieces = turn === 'TIGER' ? tigers : goats;
      const candidates = [];
      
      // Find all pieces with valid moves
      for (const p of pieces) {
        // We need to select it to calculate valid moves? 
        // Or we can duplicate logic.
        // Let's reuse selectPiece to populate validMoves, but that updates state. 
        // Better to have a helper or just simulate.
        // To avoid state thrashing, we'll implement a helper "getValidMovesForPiece"
        const moves = getValidMovesForPiece(p, tigers, goats);
        if (moves.length > 0) {
          candidates.push({ pieceId: p.id, moves });
        }
      }
      
      if (candidates.length > 0) {
        // Pick random piece
        const choice = candidates[Math.floor(Math.random() * candidates.length)];
        // Pick random move
        const move = choice.moves[Math.floor(Math.random() * choice.moves.length)];
        
        selectPiece(choice.pieceId);
        movePiece(move);
      }
    }
  }
}));

// Helper function for AI (extracted from selectPiece logic)
function getValidMovesForPiece(piece: Piece, tigers: Piece[], goats: Piece[]): Position[] {
    const validMoves: Position[] = [];
    const occupied = new Set([...tigers, ...goats].map(p => `${p.position.r},${p.position.c}`));
    
    const possibleNeighbors: Position[] = [];
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        if (r === 0 && c === 0) continue;
        const target = { r: piece.position.r + r, c: piece.position.c + c };
        if (target.r >= 0 && target.r <= 4 && target.c >= 0 && target.c <= 4) {
          if (areConnected(piece.position, target)) {
            possibleNeighbors.push(target);
          }
        }
      }
    }

    // Check simple moves
    possibleNeighbors.forEach(pos => {
      if (!occupied.has(`${pos.r},${pos.c}`)) {
        validMoves.push(pos);
      }
    });

    // Check captures (Tigers only)
    if (piece.type === 'TIGER') {
      possibleNeighbors.forEach(neighbor => {
        const isGoat = goats.some(g => g.position.r === neighbor.r && g.position.c === neighbor.c);
        if (isGoat) {
          const dr = neighbor.r - piece.position.r;
          const dc = neighbor.c - piece.position.c;
          const jumpDest = { r: neighbor.r + dr, c: neighbor.c + dc };
          
          if (jumpDest.r >= 0 && jumpDest.r <= 4 && jumpDest.c >= 0 && jumpDest.c <= 4) {
            if (!occupied.has(`${jumpDest.r},${jumpDest.c}`)) {
              validMoves.push(jumpDest);
            }
          }
        }
      });
    }
    
    return validMoves;
}

// Add this to the store interface
interface GameStore {
  checkWinCondition: () => void;
  makeAIMove: () => void;
}
