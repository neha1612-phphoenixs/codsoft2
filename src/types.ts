/**
 * Types and interfaces for the AI Tic-Tac-Toe App
 */

export type BoardState = (string | null)[];

export type Difficulty = 'easy' | 'medium' | 'hard' | 'impossible';

export type GameMode = 'pve' | 'pvp' | 'eve'; // Player vs AI, Player vs Player, AI vs AI Demo

export interface Player {
  name: string;
  symbol: string;
  color: string;
  isAi: boolean;
  difficulty?: Difficulty;
}

export interface Move {
  index: number;
  player: string;
  timestamp: number;
  durationMs: number;
}

export interface MatchRecord {
  id: string;
  timestamp: number;
  mode: GameMode;
  players: {
    X: string;
    O: string;
  };
  winner: string | 'draw'; // 'X', 'O', or 'draw'
  moves: Move[];
  durationSeconds: number;
  difficulty?: Difficulty;
}

export interface GameStats {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  bestStreak: number;
  currentStreak: number;
  totalDurationSeconds: number;
  difficultiesPlayed: Record<Difficulty, number>;
}

export interface AIDecision {
  bestMove: number;
  evaluation: number; // Score of the state
  nodesExplored: number;
  executionTimeMs: number;
  depthReached: number;
  moveScores: Record<number, number>; // Scores for each available cell
  reasoning: string;
  decisionTree?: TreeNode;
}

export interface TreeNode {
  id: string;
  cellIndex?: number;
  score: number;
  isAiTurn: boolean;
  depth: number;
  children: TreeNode[];
  pruned?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedAt: number | null;
  icon: string;
}
