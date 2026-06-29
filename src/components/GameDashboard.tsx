import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BoardState, Difficulty, GameMode, Player, AIDecision, MatchRecord, Move } from '../types';
import { getAIMove, getCellScores, checkWinner, isBoardFull, WIN_COMBOS } from '../utils/ai';
import { playClick, playX, playO, playVictory, playDefeat, playDraw } from '../utils/audio';
import { Cpu, RotateCcw, HelpCircle, Eye, EyeOff, Award, ChevronRight, Play, Pause, SkipBack, SkipForward, Sparkles, Volume2, VolumeX, User, Users, Compass, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GameDashboardProps {
  onGameEnd: (record: MatchRecord) => void;
  replayMatchData: MatchRecord | null;
  onCloseReplay: () => void;
}

// Available Symbol Presets
const SYMBOL_PRESETS = [
  { name: 'Classic', X: '❌', O: '⭕', colorX: '#EF4444', colorO: '#3B82F6' },
  { name: 'Fire vs Water', X: '🔥', O: '💧', colorX: '#F97316', colorO: '#06B6D4' },
  { name: 'Cosmic', X: '☀️', O: '🌙', colorX: '#FBBF24', colorO: '#A78BFA' },
  { name: 'Royalty', X: '👑', O: '💎', colorX: '#FBBF24', colorO: '#3B82F6' },
];

export default function GameDashboard({ onGameEnd, replayMatchData, onCloseReplay }: GameDashboardProps) {
  // Game state parameters
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [gameMode, setGameMode] = useState<GameMode>('pve');
  const [difficulty, setDifficulty] = useState<Difficulty>('impossible');
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [gameActive, setGameActive] = useState<boolean>(true);
  
  // Custom Player Configurations
  const [playerX, setPlayerX] = useState<Player>({ name: 'Human', symbol: '❌', color: '#EF4444', isAi: false });
  const [playerO, setPlayerO] = useState<Player>({ name: 'AI Overlord', symbol: '⭕', color: '#3B82F6', isAi: true, difficulty: 'impossible' });
  const [symbolPresetIndex, setSymbolPresetIndex] = useState<number>(0);

  // Statistics trackers for currently active matchup
  const [scoreX, setScoreX] = useState<number>(0);
  const [scoreO, setScoreO] = useState<number>(0);
  const [drawsCount, setDrawsCount] = useState<number>(0);
  const [moveCounter, setMoveCounter] = useState<number>(0);
  const [turnStartTime, setTurnStartTime] = useState<number>(Date.now());
  const [matchMoves, setMatchMoves] = useState<Move[]>([]);
  const [matchStartTime, setMatchStartTime] = useState<number>(Date.now());

  // AI Thinking State
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [aiDecision, setAiDecision] = useState<AIDecision | null>(null);
  
  // Interactive Overlays
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [heatmapScores, setHeatmapScores] = useState<Record<number, number>>({});
  const [suggestedHint, setSuggestedHint] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Configurations Setup Drawer Modal
  const [showConfigModal, setShowConfigModal] = useState<boolean>(true);

  // Match Replay timelines
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [replayCurrentStep, setReplayCurrentStep] = useState<number>(0);
  const [replaySpeedMs, setReplaySpeedMs] = useState<number>(1000);
  const replayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Keyboard accessibility
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (showConfigModal || isAiThinking || !gameActive || isReplaying) return;
      const key = e.key;
      if (key >= '1' && key <= '9') {
        const index = parseInt(key) - 1;
        handleCellSelection(index);
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [board, isXNext, showConfigModal, isAiThinking, gameActive, isReplaying]);

  // Sync Audio context state with sound settings
  const toggleMuted = () => {
    playClick();
    setIsMuted(!isMuted);
  };

  // Pre-load preset selection
  useEffect(() => {
    const preset = SYMBOL_PRESETS[symbolPresetIndex];
    setPlayerX(prev => ({ ...prev, symbol: preset.X, color: preset.colorX }));
    setPlayerO(prev => ({ ...prev, symbol: preset.O, color: preset.colorO }));
  }, [symbolPresetIndex]);

  // Sync mode changes to adjust default names
  const handleModeChange = (mode: GameMode) => {
    playClick();
    setGameMode(mode);
    if (mode === 'pve') {
      setPlayerX({ name: 'Human', symbol: playerX.symbol, color: playerX.color, isAi: false });
      setPlayerO({ name: 'AI Overlord', symbol: playerO.symbol, color: playerO.color, isAi: true, difficulty });
    } else if (mode === 'pvp') {
      setPlayerX({ name: 'Player X', symbol: playerX.symbol, color: playerX.color, isAi: false });
      setPlayerO({ name: 'Player O', symbol: playerO.symbol, color: playerO.color, isAi: false });
    } else {
      setPlayerX({ name: 'Challenger AI', symbol: playerX.symbol, color: playerX.color, isAi: true, difficulty: 'medium' });
      setPlayerO({ name: 'Overlord AI', symbol: playerO.symbol, color: playerO.color, isAi: true, difficulty: 'impossible' });
    }
  };

  // Launch New Session Game
  const startNewGameSession = () => {
    playClick();
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setGameActive(true);
    setMoveCounter(0);
    setMatchMoves([]);
    setTurnStartTime(Date.now());
    setMatchStartTime(Date.now());
    setAiDecision(null);
    setSuggestedHint(null);
    setShowConfigModal(false);
  };

  // Re-calc heatmap overlay
  useEffect(() => {
    if (gameActive && showHeatmap && !showConfigModal) {
      const currentSymbol = isXNext ? playerX.symbol : playerO.symbol;
      const opponentSymbol = isXNext ? playerO.symbol : playerX.symbol;
      const scores = getCellScores(board, currentSymbol, opponentSymbol);
      setHeatmapScores(scores);
    } else {
      setHeatmapScores({});
    }
  }, [board, isXNext, showHeatmap, gameActive, showConfigModal]);

  // AI Play Automation trigger
  useEffect(() => {
    if (!gameActive || showConfigModal || isReplaying) return;

    const currentPlayer = isXNext ? playerX : playerO;

    if (currentPlayer.isAi) {
      setIsAiThinking(true);
      const thinkTime = 400 + Math.random() * 400; // Realistic AI "Thinking" state

      const timer = setTimeout(() => {
        const aiSymbol = currentPlayer.symbol;
        const humanSymbol = isXNext ? playerO.symbol : playerX.symbol;
        const aiDiff = currentPlayer.difficulty || difficulty;

        const decision = getAIMove(board, aiSymbol, humanSymbol, aiDiff);
        
        setAiDecision(decision);
        makeActualMove(decision.bestMove, aiSymbol);
        setIsAiThinking(false);
      }, thinkTime);

      return () => clearTimeout(timer);
    }
  }, [board, isXNext, gameActive, playerX, playerO, showConfigModal, isReplaying]);

  // Trigger match replay if requested externally
  useEffect(() => {
    if (replayMatchData) {
      setIsReplaying(true);
      setBoard(Array(9).fill(null));
      setReplayCurrentStep(0);
      setGameActive(false);
      setShowConfigModal(false);
      
      // Map names & symbols from match history
      setPlayerX({ name: replayMatchData.players.X, symbol: '❌', color: '#EF4444', isAi: false });
      setPlayerO({ name: replayMatchData.players.O, symbol: '⭕', color: '#3B82F6', isAi: false });
    }
  }, [replayMatchData]);

  // Match replay slider runner
  useEffect(() => {
    if (isReplaying && replayMatchData && isReplayingActive) {
      replayTimerRef.current = setTimeout(() => {
        handleStepForward();
      }, replaySpeedMs);
    }
    return () => {
      if (replayTimerRef.current) clearTimeout(replayTimerRef.current);
    };
  }, [isReplaying, replayCurrentStep, replaySpeedMs]);

  const [isReplayingActive, setIsReplayingActive] = useState<boolean>(false);

  const handleStepForward = () => {
    if (!replayMatchData || replayCurrentStep >= replayMatchData.moves.length) {
      setIsReplayingActive(false);
      return;
    }
    const nextStep = replayCurrentStep + 1;
    const nextBoard = Array(9).fill(null);
    for (let i = 0; i < nextStep; i++) {
      const mv = replayMatchData.moves[i];
      nextBoard[mv.index] = mv.player === 'X' ? playerX.symbol : playerO.symbol;
    }
    setBoard(nextBoard);
    setReplayCurrentStep(nextStep);
  };

  const handleStepBackward = () => {
    if (!replayMatchData || replayCurrentStep <= 0) return;
    const nextStep = replayCurrentStep - 1;
    const nextBoard = Array(9).fill(null);
    for (let i = 0; i < nextStep; i++) {
      const mv = replayMatchData.moves[i];
      nextBoard[mv.index] = mv.player === 'X' ? playerX.symbol : playerO.symbol;
    }
    setBoard(nextBoard);
    setReplayCurrentStep(nextStep);
  };

  // Perform a turn action placement on a cell
  const handleCellSelection = (index: number) => {
    if (!gameActive || board[index] !== null || isAiThinking) return;

    const currentPlayer = isXNext ? playerX : playerO;
    if (currentPlayer.isAi) return; // Prevent clicking during AI's turn

    // Sound effect trigger
    if (isXNext) {
      playX();
    } else {
      playO();
    }

    makeActualMove(index, currentPlayer.symbol);
  };

  // Actual state persistence of placing a piece on the board
  const makeActualMove = (index: number, symbol: string) => {
    const updatedBoard = [...board];
    updatedBoard[index] = symbol;

    const durationMs = Date.now() - turnStartTime;
    const newMove: Move = {
      index,
      player: symbol === playerX.symbol ? 'X' : 'O',
      timestamp: Date.now(),
      durationMs
    };

    const nextMoves = [...matchMoves, newMove];
    setMatchMoves(nextMoves);
    setMoveCounter(prev => prev + 1);
    setBoard(updatedBoard);
    setSuggestedHint(null);

    // Evaluate Win/Draw
    const { winner, combo } = checkWinner(updatedBoard);
    if (winner) {
      setGameActive(false);
      const winningSymbol = winner === playerX.symbol ? 'X' : 'O';
      
      // Update scores
      if (winningSymbol === 'X') {
        setScoreX(p => p + 1);
        playVictory();
        triggerPremiumConfetti();
      } else {
        setScoreO(p => p + 1);
        playDefeat();
      }

      // Export log entry
      onGameEnd({
        id: `match-${Date.now()}`,
        timestamp: Date.now(),
        mode: gameMode,
        players: { X: playerX.name, O: playerO.name },
        winner: winningSymbol,
        moves: nextMoves,
        durationSeconds: Math.round((Date.now() - matchStartTime) / 1000),
        difficulty: gameMode === 'pve' ? difficulty : undefined
      });
      return;
    }

    if (isBoardFull(updatedBoard)) {
      setGameActive(false);
      setDrawsCount(p => p + 1);
      playDraw();
      
      onGameEnd({
        id: `match-${Date.now()}`,
        timestamp: Date.now(),
        mode: gameMode,
        players: { X: playerX.name, O: playerO.name },
        winner: 'draw',
        moves: nextMoves,
        durationSeconds: Math.round((Date.now() - matchStartTime) / 1000),
        difficulty: gameMode === 'pve' ? difficulty : undefined
      });
      return;
    }

    // Toggle turns
    setIsXNext(!isXNext);
    setTurnStartTime(Date.now());
  };

  // Undo standard game move
  const handleUndoTurn = () => {
    playClick();
    if (matchMoves.length === 0 || !gameActive) return;

    // Pop the last move
    const newMoves = [...matchMoves];
    newMoves.pop();

    // Reconstruct board from moves
    const newBoard = Array(9).fill(null);
    newMoves.forEach(mv => {
      newBoard[mv.index] = mv.player === 'X' ? playerX.symbol : playerO.symbol;
    });

    setBoard(newBoard);
    setMatchMoves(newMoves);
    setMoveCounter(newMoves.length);
    setIsXNext(newMoves.length % 2 === 0);
    setTurnStartTime(Date.now());
    setAiDecision(null);
    setSuggestedHint(null);
  };

  // Sound confetti bursts
  const triggerPremiumConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#800000', '#A52A2A', '#C04040', '#FFD700', '#FFFFFF']
    });
  };

  // Hint System Solver using pure impossible minimax on demand
  const triggerHintSystem = () => {
    playClick();
    if (!gameActive || isAiThinking) return;
    const currentSymbol = isXNext ? playerX.symbol : playerO.symbol;
    const opponentSymbol = isXNext ? playerO.symbol : playerX.symbol;
    
    // Evaluate optimal choice
    const decision = getAIMove(board, currentSymbol, opponentSymbol, 'impossible');
    setSuggestedHint(decision.bestMove);

    // Flash clean sound
    setTimeout(() => setSuggestedHint(null), 3500); // Highlight hint momentarily
  };

  // Complete reset of game board
  const resetEntireBoardState = () => {
    playClick();
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setGameActive(true);
    setMoveCounter(0);
    setMatchMoves([]);
    setTurnStartTime(Date.now());
    setMatchStartTime(Date.now());
    setAiDecision(null);
    setSuggestedHint(null);
  };

  const { winner: winningPlayer, combo: winningCombo } = checkWinner(board);

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-6 md:py-10 text-white">
      
      {/* Upper Navigation Rail & Sounds */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => { playClick(); setShowConfigModal(true); }}
          className="px-4 py-2 rounded-xl bg-neutral-900/80 border border-maroon-900/40 hover:bg-neutral-800 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Compass className="w-4 h-4 text-red-400" />
          Settings Panel
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              showHeatmap ? 'bg-red-950/40 border-red-500/50 text-red-400 shadow-md shadow-red-950/20' : 'bg-neutral-900/80 border-maroon-900/40 text-neutral-400 hover:text-white'
            }`}
          >
            {showHeatmap ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {showHeatmap ? 'Heatmap On' : 'Show Heatmap'}
          </button>

          <button
            onClick={toggleMuted}
            className="p-2.5 rounded-xl bg-neutral-900/80 border border-maroon-900/40 hover:bg-neutral-800 text-neutral-300 transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-green-400" />}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Arena & Interactive Replays (7 cols) */}
        <div className="lg:col-span-7 flex flex-col items-center">
          
          {/* Active Player Status Badge */}
          <div className="w-full max-w-md p-4 rounded-xl bg-neutral-900/90 border border-[#800000] shadow-md flex justify-between items-center relative overflow-hidden glass-card mb-6">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full animate-ping absolute bg-[#C04040]/30 left-4" />
              <div className="pl-4">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">Current Play Turn</span>
                <span className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
                  {isXNext ? (
                    <>
                      <span className="text-[#C04040] font-extrabold">{playerX.symbol}</span>
                      <span>{playerX.name} {playerX.isAi ? '[AI]' : ''}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-blue-400 font-extrabold">{playerO.symbol}</span>
                      <span>{playerO.name} {playerO.isAi ? '[AI]' : ''}</span>
                    </>
                  )}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">Placements</span>
              <span className="text-sm font-bold font-mono text-[#C04040]">{moveCounter} / 9</span>
            </div>
          </div>

          {/* Interactive Game Board */}
          <div className="relative p-5 rounded-2xl bg-black/50 border border-[#800000] shadow-xl maroon-glow w-full max-w-md mb-6 overflow-hidden glass-card">
            
            {/* Visual background elements */}
            <div className="absolute inset-0 bg-maroon-950/5 opacity-[0.03] pointer-events-none" />

            <div className="grid grid-cols-3 gap-3 aspect-square relative z-10">
              {board.map((cell, idx) => {
                const isWinningCell = winningCombo?.includes(idx);
                const isHintCell = suggestedHint === idx;
                const score = heatmapScores[idx];
                
                // Heatmap logic colors: Red (danger), Green/Gold (safe/best)
                let cellHeatmapStyle = {};
                if (showHeatmap && score !== undefined) {
                  if (score >= 8) {
                    cellHeatmapStyle = { boxShadow: 'inset 0 0 16px rgba(76, 175, 80, 0.45)', border: '1px solid rgba(76, 175, 80, 0.5)' };
                  } else if (score >= 4) {
                    cellHeatmapStyle = { boxShadow: 'inset 0 0 16px rgba(255, 193, 7, 0.35)', border: '1px solid rgba(255, 193, 7, 0.4)' };
                  } else {
                    cellHeatmapStyle = { boxShadow: 'inset 0 0 16px rgba(128, 0, 0, 0.35)', border: '1px solid rgba(128, 0, 0, 0.4)' };
                  }
                }

                return (
                  <motion.button
                    key={idx}
                    onClick={() => handleCellSelection(idx)}
                    disabled={cell !== null || !gameActive || isAiThinking || isReplaying}
                    style={{ ...cellHeatmapStyle }}
                    className={`board-cell rounded-lg flex items-center justify-center relative text-3xl sm:text-4xl transition-all duration-300 backdrop-blur-md cursor-pointer aspect-square ${
                      cell !== null
                        ? 'bg-black/40 text-white'
                        : isHintCell
                        ? 'border-amber-400 bg-amber-950/20 shadow-lg shadow-amber-500/20 animate-pulse'
                        : ''
                    }`}
                    id={`cell-${idx}`}
                    aria-label={`Tic-Tac-Toe Cell ${idx + 1}`}
                  >
                    {/* Visual symbols display with beautiful springs */}
                    <AnimatePresence>
                      {cell && (
                        <motion.span
                          initial={{ scale: 0.3, rotate: -20, opacity: 0 }}
                          animate={{ scale: 1, rotate: 0, opacity: 1 }}
                          exit={{ scale: 0.3, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 220, damping: 15 }}
                          className={`font-black tracking-tight select-none ${isWinningCell ? 'text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]' : ''}`}
                        >
                          {cell}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {/* Heatmap overlay indices */}
                    {showHeatmap && cell === null && score !== undefined && (
                      <span className="absolute bottom-2 right-2 text-[10px] font-bold font-mono text-zinc-400">
                        {score}
                      </span>
                    )}

                    {/* Small keyboard assist indicator */}
                    {cell === null && !isAiThinking && gameActive && !isReplaying && (
                      <span className="absolute top-1.5 left-2 text-[8px] font-bold font-mono text-zinc-600 select-none">
                        {idx + 1}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Glowing lines for visual wins */}
            {winningCombo && (
              <div className="absolute inset-0 pointer-events-none z-20 flex justify-center items-center">
                <svg className="w-full h-full text-[#C04040] stroke-[#C04040]" viewBox="0 0 100 100" style={{ filter: 'drop-shadow(0 0 8px rgba(192, 64, 64, 0.8))' }}>
                  <line
                    x1="10" y1="10" x2="90" y2="90"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="animate-pulse"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Core Controls Action Rail */}
          {!isReplaying ? (
            <div className="flex gap-4 w-full max-w-md justify-between">
              <button
                onClick={triggerHintSystem}
                disabled={!gameActive || isAiThinking}
                className="px-5 py-3 rounded-lg bg-neutral-900 border border-[#800000] hover:border-amber-500 text-neutral-300 hover:text-white font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:pointer-events-none uppercase tracking-widest font-mono"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                Ask Hint
              </button>

              <button
                onClick={handleUndoTurn}
                disabled={matchMoves.length === 0 || !gameActive || isAiThinking}
                className="px-5 py-3 rounded-lg bg-neutral-900 border border-[#800000] hover:border-red-500 text-neutral-300 hover:text-white font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:pointer-events-none uppercase tracking-widest font-mono"
              >
                <RotateCcw className="w-4 h-4 text-red-400" />
                Undo Play
              </button>

              <button
                onClick={resetEntireBoardState}
                className="px-5 py-3 rounded-lg bg-[#800000] border border-[#C04040]/40 hover:bg-[#C04040] text-white font-bold text-xs transition-all shadow-md shadow-maroon-950/40 cursor-pointer uppercase tracking-widest font-mono"
              >
                Restart
              </button>
            </div>
          ) : (
            /* Timeline controls if match replaying active */
            <div className="p-4 rounded-xl bg-neutral-900/90 border border-[#800000] w-full max-w-md glass-card">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-[#C04040] flex items-center gap-1.5 font-mono tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-green-400 animate-pulse" />
                  REPLAY TIMELINE
                </span>
                <span className="text-xs font-mono text-zinc-400">
                  Step {replayCurrentStep} / {replayMatchData?.moves.length}
                </span>
              </div>

              <div className="flex gap-3 justify-center mb-4">
                <button
                  onClick={handleStepBackward}
                  disabled={replayCurrentStep === 0}
                  className="p-2 rounded bg-neutral-950 hover:bg-neutral-800 text-white cursor-pointer disabled:opacity-40"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsReplayingActive(!isReplayingActive)}
                  className="p-2 rounded bg-[#800000] hover:bg-[#C04040] text-white cursor-pointer px-4 flex items-center gap-1 text-xs font-bold font-mono"
                >
                  {isReplayingActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isReplayingActive ? 'PAUSE' : 'AUTO PLAY'}
                </button>
                <button
                  onClick={handleStepForward}
                  disabled={replayCurrentStep >= (replayMatchData?.moves.length || 0)}
                  className="p-2 rounded bg-neutral-950 hover:bg-neutral-800 text-white cursor-pointer disabled:opacity-40"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => {
                  playClick();
                  setIsReplaying(false);
                  setIsReplayingActive(false);
                  onCloseReplay();
                  resetEntireBoardState();
                }}
                className="w-full py-2 rounded bg-neutral-950 border border-maroon-950/50 hover:bg-neutral-900 text-neutral-400 hover:text-white text-xs font-bold transition-all cursor-pointer font-mono"
              >
                EXIT REPLAY MODE
              </button>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: AI Thought logs & visualizations (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* AI Decision Tree metrics */}
          <div className="p-5 rounded-xl bg-neutral-900/90 border border-[#800000] shadow-xl glass-card relative">
            <h3 className="text-xs font-bold text-[#D9D9D9] uppercase tracking-tighter mb-4 border-l-2 border-[#800000] pl-2 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#C04040]" />
              AI Decision Matrix
            </h3>

            {isAiThinking ? (
              /* Pulse thinker */
              <div className="py-8 flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 rounded-full border-2 border-[#800000]/20 border-t-[#C04040] animate-spin" />
                <div className="text-center">
                  <span className="text-xs font-bold text-[#C04040] uppercase tracking-widest block animate-pulse font-mono">Thinking...</span>
                  <span className="text-[10px] text-zinc-500 mt-1 block font-mono">Mapping alpha-beta pruning trees</span>
                </div>
              </div>
            ) : aiDecision ? (
              /* Complete data output */
              <div className="space-y-4">
                {/* Score badge & timing info */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/40 p-3 rounded border border-[#800000]/10 text-center">
                    <span className="text-[10px] text-zinc-500 uppercase font-mono block mb-1">EVAL SCORE</span>
                    <span className={`text-sm font-bold font-mono ${aiDecision.evaluation > 0 ? 'text-green-400' : aiDecision.evaluation < 0 ? 'text-red-400' : 'text-amber-400'}`}>
                      {aiDecision.evaluation > 0 ? `+${aiDecision.evaluation} (Optimal)` : aiDecision.evaluation}
                    </span>
                  </div>

                  <div className="bg-black/40 p-3 rounded border border-[#800000]/10 text-center">
                    <span className="text-[10px] text-zinc-500 uppercase font-mono block mb-1">EXECUTION</span>
                    <span className="text-sm font-bold font-mono text-green-400">
                      {aiDecision.executionTimeMs.toFixed(2)}ms
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/40 p-3 rounded border border-[#800000]/10 text-center">
                    <span className="text-[10px] text-zinc-500 uppercase font-mono block mb-1">RECURSION NODES</span>
                    <span className="text-sm font-bold font-mono text-white">
                      {aiDecision.nodesExplored.toLocaleString()}
                    </span>
                  </div>

                  <div className="bg-black/40 p-3 rounded border border-[#800000]/10 text-center">
                    <span className="text-[10px] text-zinc-500 uppercase font-mono block mb-1">SEARCH DEPTH</span>
                    <span className="text-sm font-bold font-mono text-white">
                      {aiDecision.depthReached} LEVELS
                    </span>
                  </div>
                </div>

                {/* Narrative decision explanation */}
                <div className="p-3 rounded-lg bg-black/40 border border-[#800000]/20 text-[11px] text-zinc-300 leading-relaxed font-mono">
                  <span className="text-[#C04040] font-bold block mb-1 uppercase">RATIONAL RATIONALE</span>
                  {aiDecision.reasoning}
                </div>

                {/* Evaluated branching scores */}
                {Object.keys(aiDecision.moveScores).length > 0 && (
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase font-mono block mb-2">Evaluated Cell Branches</span>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(aiDecision.moveScores).map(([cell, score]) => (
                        <div key={cell} className="px-2 py-1 rounded bg-neutral-900 border border-maroon-950 text-[10px] font-mono font-bold text-neutral-400">
                          Cell {parseInt(cell) + 1}: <span className={(score as number) > 0 ? 'text-green-400' : (score as number) < 0 ? 'text-red-400' : 'text-amber-400'}>{score as number}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-zinc-500 text-xs italic font-mono">
                AI moves are calculated in real-time. Make your turn to explore node calculations.
              </div>
            )}
          </div>

          {/* Real-time score cards */}
          <div className="p-5 rounded-xl bg-neutral-900/90 border border-[#800000] shadow-xl glass-card">
            <h3 className="text-xs font-bold text-[#D9D9D9] uppercase tracking-tighter mb-4 border-l-2 border-[#800000] pl-2">
              Match Scoreboard
            </h3>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-black/40 p-3 rounded border border-[#800000]/10">
                <span className="text-[9px] text-zinc-500 font-mono block mb-1 truncate">{playerX.name}</span>
                <span className="text-xl font-bold font-mono text-[#C04040]">{scoreX}</span>
              </div>
              <div className="bg-black/40 p-3 rounded border border-[#800000]/10">
                <span className="text-[9px] text-zinc-500 font-mono block mb-1">DRAWS</span>
                <span className="text-xl font-bold font-mono text-zinc-300">{drawsCount}</span>
              </div>
              <div className="bg-black/40 p-3 rounded border border-[#800000]/10">
                <span className="text-[9px] text-zinc-500 font-mono block mb-1 truncate">{playerO.name}</span>
                <span className="text-xl font-bold font-mono text-blue-400">{scoreO}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DRAWER CONFIGURATION DIALOG */}
      <AnimatePresence>
        {showConfigModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-lg bg-[#0a0a0a] border-2 border-[#800000] rounded-xl p-6 sm:p-8 shadow-2xl text-white my-8 glass-card maroon-glow"
            >
              <h2 className="text-xl font-bold uppercase tracking-tight mb-6 text-white border-l-4 border-[#800000] pl-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-[#C04040]" />
                Engine Configurator
              </h2>

              {/* Game Format Select */}
              <div className="mb-6">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-3 font-mono">Contest Format</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => handleModeChange('pve')}
                    className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all font-mono uppercase text-[10px] ${
                      gameMode === 'pve' ? 'bg-[#800000] border-[#C04040] text-white font-bold' : 'bg-neutral-900 border-[#800000]/30 text-zinc-500 hover:text-white'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>Single Play</span>
                  </button>
                  <button
                    onClick={() => handleModeChange('pvp')}
                    className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all font-mono uppercase text-[10px] ${
                      gameMode === 'pvp' ? 'bg-[#800000] border-[#C04040] text-white font-bold' : 'bg-neutral-900 border-[#800000]/30 text-zinc-500 hover:text-white'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Local PVP</span>
                  </button>
                  <button
                    onClick={() => handleModeChange('eve')}
                    className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all font-mono uppercase text-[10px] ${
                      gameMode === 'eve' ? 'bg-[#800000] border-[#C04040] text-white font-bold' : 'bg-neutral-900 border-[#800000]/30 text-zinc-500 hover:text-white'
                    }`}
                  >
                    <Cpu className="w-4 h-4" />
                    <span>AI Battle</span>
                  </button>
                </div>
              </div>

              {/* AI Difficulty Select */}
              {gameMode !== 'pvp' && (
                <div className="mb-6">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-3 font-mono">AI Intelligence Difficulty</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['easy', 'medium', 'hard', 'impossible'] as const).map(diff => (
                      <button
                        key={diff}
                        onClick={() => { playClick(); setDifficulty(diff); }}
                        className={`py-2 px-1 rounded-lg border text-[9px] font-bold font-mono uppercase transition-all cursor-pointer ${
                          difficulty === diff ? 'bg-[#800000] border-[#C04040] text-white' : 'bg-neutral-900 border-[#800000]/30 text-zinc-500 hover:text-white'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Character Symbols and Custom Graphics Select */}
              <div className="mb-6">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-3 font-mono">Graphic Symbols Token</label>
                <div className="grid grid-cols-4 gap-2">
                  {SYMBOL_PRESETS.map((preset, i) => (
                    <button
                      key={preset.name}
                      onClick={() => { playClick(); setSymbolPresetIndex(i); }}
                      className={`p-2 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer font-mono ${
                        symbolPresetIndex === i ? 'bg-[#800000] border-[#C04040] text-white' : 'bg-neutral-900 border-[#800000]/30 text-zinc-500'
                      }`}
                    >
                      <span className="text-sm select-none">{preset.X} vs {preset.O}</span>
                      <span className="text-[7px] uppercase tracking-tighter truncate max-w-full">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Names */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div>
                  <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1.5 font-mono">Player X Name</label>
                  <input
                    type="text"
                    value={playerX.name}
                    onChange={(e) => setPlayerX(p => ({ ...p, name: e.target.value }))}
                    className="w-full bg-neutral-900 border border-[#800000]/40 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C04040] font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1.5 font-mono">Player O Name</label>
                  <input
                    type="text"
                    value={playerO.name}
                    disabled={gameMode === 'pve'}
                    onChange={(e) => setPlayerO(p => ({ ...p, name: e.target.value }))}
                    className="w-full bg-neutral-900 border border-[#800000]/40 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C04040] font-mono disabled:opacity-30"
                  />
                </div>
              </div>

              {/* Launch Action */}
              <button
                onClick={startNewGameSession}
                className="w-full py-3.5 rounded-lg bg-[#800000] border border-[#C04040]/40 hover:bg-[#C04040] text-white font-bold text-sm shadow-lg shadow-maroon-950/50 transition-all cursor-pointer font-mono uppercase tracking-widest"
              >
                Launch Arena Match
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
