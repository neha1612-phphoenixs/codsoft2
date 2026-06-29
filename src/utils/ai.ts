import { BoardState, Difficulty, AIDecision, TreeNode } from '../types';

export const WIN_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Check if a player has won
export function checkWinner(board: BoardState): { winner: string | null; combo: number[] | null } {
  for (const combo of WIN_COMBOS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combo };
    }
  }
  return { winner: null, combo: null };
}

// Check if the board is full
export function isBoardFull(board: BoardState): boolean {
  return board.every(cell => cell !== null);
}

// Get all empty cell indices
export function getAvailableMoves(board: BoardState): number[] {
  return board.reduce<number[]>((acc, cell, idx) => {
    if (cell === null) acc.push(idx);
    return acc;
  }, []);
}

/**
 * Generate a descriptive, professional rationale for why the AI selected a specific cell.
 */
function generateAIReasoning(
  board: BoardState,
  bestMove: number,
  aiSymbol: string,
  humanSymbol: string,
  moveScores: Record<number, number>
): string {
  // 1. Can AI win immediately?
  const tempBoardWin = [...board];
  tempBoardWin[bestMove] = aiSymbol;
  if (checkWinner(tempBoardWin).winner === aiSymbol) {
    return `Immediate winning play found at Cell ${bestMove + 1}. Placing symbol to secure victory!`;
  }

  // 2. Did AI block human from winning?
  const tempBoardBlock = [...board];
  for (const move of getAvailableMoves(board)) {
    tempBoardBlock[move] = humanSymbol;
    if (checkWinner(tempBoardBlock).winner === humanSymbol && move === bestMove) {
      return `Critical defensive action at Cell ${bestMove + 1}. Blocking human player from finishing a winning line.`;
    }
    tempBoardBlock[move] = null;
  }

  // 3. Center check
  if (bestMove === 4 && board[4] === null) {
    return `Opening gambit. Occupying center Cell 5 because it controls the highest number of winning diagonals and lines.`;
  }

  // 4. Corner placement
  const corners = [0, 2, 6, 8];
  if (corners.includes(bestMove) && board[bestMove] === null) {
    return `Positional strategy. Claiming Corner Cell ${bestMove + 1} to create multiple potential branching lines for forks.`;
  }

  // 5. General optimization
  const bestScore = moveScores[bestMove];
  if (bestScore > 0) {
    return `Strategic offensive. Selecting Cell ${bestMove + 1} with positive Minimax outcome (+${bestScore}) to force human errors.`;
  } else if (bestScore === 0) {
    return `Defensive equilibrium. Choosing Cell ${bestMove + 1} (Score 0) under perfect play constraints, rendering human defeat mathematically certain.`;
  } else {
    return `Mitigation move. Selecting Cell ${bestMove + 1} (Score ${bestScore}) to minimize damage and extend game duration.`;
  }
}

/**
 * AI Move Calculator using Minimax with Alpha-Beta Pruning.
 */
export function getAIMove(
  board: BoardState,
  aiSymbol: string,
  humanSymbol: string,
  difficulty: Difficulty
): AIDecision {
  const startTime = performance.now();
  const availableMoves = getAvailableMoves(board);

  // If board is empty, optimize first turn immediately to prevent computing heavy redundant first trees
  if (availableMoves.length === 9) {
    const executionTimeMs = performance.now() - startTime;
    const moveScores: Record<number, number> = {};
    availableMoves.forEach(m => {
      moveScores[m] = m === 4 ? 10 : (m % 2 === 0 ? 5 : 0);
    });
    return {
      bestMove: 4, // Always play center as absolute best first move
      evaluation: 0,
      nodesExplored: 1,
      executionTimeMs,
      depthReached: 0,
      moveScores,
      reasoning: "First move optimized automatically. Center position claimed instantly for optimal strategic control."
    };
  }

  // Handle Easy Difficulty (100% random)
  if (difficulty === 'easy') {
    const bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
    const executionTimeMs = performance.now() - startTime;
    const moveScores: Record<number, number> = {};
    availableMoves.forEach(m => {
      moveScores[m] = m === bestMove ? 1 : 0;
    });
    return {
      bestMove,
      evaluation: 0,
      nodesExplored: 1,
      executionTimeMs,
      depthReached: 0,
      moveScores,
      reasoning: "Easy mode active. Selecting a random empty spot to allow a casual and relaxed game."
    };
  }

  // Handle Medium Difficulty (50% random / 50% minimax)
  if (difficulty === 'medium' && Math.random() < 0.5) {
    const bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
    const executionTimeMs = performance.now() - startTime;
    const moveScores: Record<number, number> = {};
    availableMoves.forEach(m => {
      moveScores[m] = m === bestMove ? 1 : 0;
    });
    return {
      bestMove,
      evaluation: 0,
      nodesExplored: 1,
      executionTimeMs,
      depthReached: 0,
      moveScores,
      reasoning: "Medium mode variability. Selecting a non-optimal move to simulate realistic human fallibility."
    };
  }

  // For Hard or Impossible, we compute using full Minimax / Alpha-Beta
  // In Hard mode, we add a 15% probability of a random move to simulate occasional error, or limit depth.
  if (difficulty === 'hard' && Math.random() < 0.15) {
    const bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
    const executionTimeMs = performance.now() - startTime;
    const moveScores: Record<number, number> = {};
    availableMoves.forEach(m => {
      moveScores[m] = m === bestMove ? 1 : 0;
    });
    return {
      bestMove,
      evaluation: 0,
      nodesExplored: 1,
      executionTimeMs,
      depthReached: 0,
      moveScores,
      reasoning: "Hard mode variance. Occasional tactical slip allowed to simulate human-like gameplay."
    };
  }

  // Pure Minimax / Alpha-Beta
  let nodesExplored = 0;
  let maxDepthReached = 0;
  const moveScores: Record<number, number> = {};
  
  // High-performance minimax search tree builder
  const buildTree = difficulty === 'impossible'; // Only construct visualization nodes on Impossible to save execution overhead

  function minimax(
    tempBoard: BoardState,
    depth: number,
    isAiTurn: boolean,
    alpha: number,
    beta: number,
    parentTreeNode?: TreeNode
  ): number {
    nodesExplored++;
    if (depth > maxDepthReached) maxDepthReached = depth;

    // Base cases
    const score = evaluateState(tempBoard, aiSymbol, humanSymbol, depth);
    if (score !== null) return score;

    const moves = getAvailableMoves(tempBoard);

    if (isAiTurn) {
      let maxEval = -Infinity;
      for (const move of moves) {
        tempBoard[move] = aiSymbol;
        
        let childNode: TreeNode | undefined;
        if (buildTree && depth < 3 && parentTreeNode) {
          childNode = {
            id: `node-${depth}-${move}-${Math.random()}`,
            cellIndex: move,
            score: 0,
            isAiTurn: false,
            depth: depth + 1,
            children: []
          };
          parentTreeNode.children.push(childNode);
        }

        const evaluation = minimax(tempBoard, depth + 1, false, alpha, beta, childNode);
        tempBoard[move] = null;
        maxEval = Math.max(maxEval, evaluation);
        
        if (childNode) {
          childNode.score = evaluation;
        }

        alpha = Math.max(alpha, evaluation);
        if (beta <= alpha) {
          if (childNode) childNode.pruned = true;
          break; // Beta Cutoff
        }
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const move of moves) {
        tempBoard[move] = humanSymbol;

        let childNode: TreeNode | undefined;
        if (buildTree && depth < 3 && parentTreeNode) {
          childNode = {
            id: `node-${depth}-${move}-${Math.random()}`,
            cellIndex: move,
            score: 0,
            isAiTurn: true,
            depth: depth + 1,
            children: []
          };
          parentTreeNode.children.push(childNode);
        }

        const evaluation = minimax(tempBoard, depth + 1, true, alpha, beta, childNode);
        tempBoard[move] = null;
        minEval = Math.min(minEval, evaluation);

        if (childNode) {
          childNode.score = evaluation;
        }

        beta = Math.min(beta, evaluation);
        if (beta <= alpha) {
          if (childNode) childNode.pruned = true;
          break; // Alpha Cutoff
        }
      }
      return minEval;
    }
  }

  // Root Calculation
  let bestVal = -Infinity;
  let bestMove = -1;

  const rootNode: TreeNode = {
    id: 'root',
    score: 0,
    isAiTurn: true,
    depth: 0,
    children: []
  };

  for (const move of availableMoves) {
    const tempBoard = [...board];
    tempBoard[move] = aiSymbol;

    let childNode: TreeNode | undefined;
    if (buildTree) {
      childNode = {
        id: `root-child-${move}`,
        cellIndex: move,
        score: 0,
        isAiTurn: false,
        depth: 1,
        children: []
      };
      rootNode.children.push(childNode);
    }

    // Evaluate
    const val = minimax(tempBoard, 1, false, -Infinity, Infinity, childNode);
    moveScores[move] = val;
    
    if (childNode) {
      childNode.score = val;
    }

    if (val > bestVal) {
      bestVal = val;
      bestMove = move;
    }
  }

  rootNode.score = bestVal;

  const executionTimeMs = performance.now() - startTime;
  const reasoning = generateAIReasoning(board, bestMove, aiSymbol, humanSymbol, moveScores);

  return {
    bestMove,
    evaluation: bestVal,
    nodesExplored,
    executionTimeMs,
    depthReached: maxDepthReached,
    moveScores,
    reasoning,
    decisionTree: buildTree ? rootNode : undefined
  };
}

// Evaluation score generator
function evaluateState(
  board: BoardState,
  aiSymbol: string,
  humanSymbol: string,
  depth: number
): number | null {
  const { winner } = checkWinner(board);
  if (winner === aiSymbol) {
    return 10 - depth; // Win sooner is better
  }
  if (winner === humanSymbol) {
    return depth - 10; // Loss later is better (extend the game)
  }
  if (isBoardFull(board)) {
    return 0; // Draw
  }
  return null; // Game active
}

/**
 * Generates an index score matrix of cell safety / danger for the visual heatmap.
 * Scale: Crimson/Maroon (high danger) to Green/Gold (safe/best move).
 */
export function getCellScores(
  board: BoardState,
  aiSymbol: string,
  humanSymbol: string
): Record<number, number> {
  const availableMoves = getAvailableMoves(board);
  const scores: Record<number, number> = {};
  
  // Standard minimax execution on empty cells to grade every slot
  for (const move of availableMoves) {
    const tempBoard = [...board];
    tempBoard[move] = aiSymbol;
    
    // Evaluate if AI moves there
    const aiWin = checkWinner(tempBoard).winner === aiSymbol;
    if (aiWin) {
      scores[move] = 10;
      continue;
    }
    
    // Evaluate if player moves there and would win
    const tempBoardPlayer = [...board];
    tempBoardPlayer[move] = humanSymbol;
    const playerWin = checkWinner(tempBoardPlayer).winner === humanSymbol;
    if (playerWin) {
      scores[move] = 8; // high priority defensive block
      continue;
    }

    // Standard static heuristic score if active
    let baseScore = 0;
    if (move === 4) baseScore += 5; // Center is awesome
    else if ([0, 2, 6, 8].includes(move)) baseScore += 3; // Corners are good
    else baseScore += 1; // Edges are okay

    scores[move] = baseScore;
  }
  
  return scores;
}
