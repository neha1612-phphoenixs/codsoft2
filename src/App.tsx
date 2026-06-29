import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import LandingPage from './components/LandingPage';
import GameDashboard from './components/GameDashboard';
import AIExplanationPanel from './components/AIExplanationPanel';
import StatsDashboard from './components/StatsDashboard';
import ParticleBackground from './components/ParticleBackground';
import { GameStats, MatchRecord, Achievement } from './types';
import { Trophy, Home, Cpu, BarChart2, BookOpen, Volume2, Award, Sparkles, Star } from 'lucide-react';
import { playClick } from './utils/audio';

// Pre-defined career achievements
const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_blood', title: 'First Battle', description: 'Log your first completed Tic-Tac-Toe contest.', unlockedAt: null, icon: '⚔️' },
  { id: 'unbeatable_draw', title: 'Impenetrable Defense', description: 'Achieve a draw or victory against the Impossible Alpha-Beta AI.', unlockedAt: null, icon: '🛡️' },
  { id: 'tactical_genius', title: 'Tactical Blitz', description: 'Conquer the game board in 5 or fewer moves.', unlockedAt: null, icon: '⚡' },
  { id: 'eternal_scholar', title: 'Theoretical Sage', description: 'Visit the AI theory center to read the science behind Minimax.', unlockedAt: null, icon: '📚' },
  { id: 'streak_king', title: 'Dominant Conqueror', description: 'Achieve a winning streak of 3 consecutive matches.', unlockedAt: null, icon: '🔥' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'game' | 'learn' | 'stats'>('home');

  // Load state from local storage
  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem('task2_tictactoe_stats');
      if (saved) return JSON.parse(saved);
    } catch (e) { console.error(e); }
    return {
      totalGames: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      bestStreak: 0,
      currentStreak: 0,
      totalDurationSeconds: 0,
      difficultiesPlayed: { easy: 0, medium: 0, hard: 0, impossible: 0 }
    };
  });

  const [matchHistory, setMatchHistory] = useState<MatchRecord[]>(() => {
    try {
      const saved = localStorage.getItem('task2_tictactoe_history');
      if (saved) return JSON.parse(saved);
    } catch (e) { console.error(e); }
    return [];
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    try {
      const saved = localStorage.getItem('task2_tictactoe_achievements');
      if (saved) {
        // Merge saved unlock states with the pre-defined templates in case definitions change
        const parsed = JSON.parse(saved) as Achievement[];
        return INITIAL_ACHIEVEMENTS.map(initial => {
          const match = parsed.find(p => p.id === initial.id);
          return match ? { ...initial, unlockedAt: match.unlockedAt } : initial;
        });
      }
    } catch (e) { console.error(e); }
    return INITIAL_ACHIEVEMENTS;
  });

  // State for actively replaying match
  const [replayTarget, setReplayTarget] = useState<MatchRecord | null>(null);

  // Active achievement unlock banner notification
  const [activeUnlockNotification, setActiveUnlockNotification] = useState<string | null>(null);

  // Sync state to local storage when state modifications occur
  useEffect(() => {
    localStorage.setItem('task2_tictactoe_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('task2_tictactoe_history', JSON.stringify(matchHistory));
  }, [matchHistory]);

  useEffect(() => {
    localStorage.setItem('task2_tictactoe_achievements', JSON.stringify(achievements));
  }, [achievements]);

  // Log Scholar achievement when they enter research tab
  useEffect(() => {
    if (activeTab === 'learn') {
      unlockAchievement('eternal_scholar');
    }
  }, [activeTab]);

  // Trigger achievement unlock
  const unlockAchievement = (id: string) => {
    setAchievements(prev => {
      const index = prev.findIndex(a => a.id === id);
      if (index !== -1 && prev[index].unlockedAt === null) {
        const updated = [...prev];
        updated[index] = { ...updated[index], unlockedAt: Date.now() };
        
        // Show high-priority feedback overlay banner
        setActiveUnlockNotification(updated[index].title);
        setTimeout(() => setActiveUnlockNotification(null), 4500);

        return updated;
      }
      return prev;
    });
  };

  // Callback when a match wraps up
  const handleMatchCompleted = (record: MatchRecord) => {
    // 1. Process stats
    const updatedStats = { ...stats };
    updatedStats.totalGames += 1;
    updatedStats.totalDurationSeconds += record.durationSeconds;

    // Log difficulties
    if (record.difficulty) {
      updatedStats.difficultiesPlayed[record.difficulty] = (updatedStats.difficultiesPlayed[record.difficulty] || 0) + 1;
    }

    if (record.winner === 'draw') {
      updatedStats.draws += 1;
      updatedStats.currentStreak = 0; // Break win streak on draw
    } else if (record.winner === 'X') {
      // Assuming X is Human player
      updatedStats.wins += 1;
      updatedStats.currentStreak += 1;
      if (updatedStats.currentStreak > updatedStats.bestStreak) {
        updatedStats.bestStreak = updatedStats.currentStreak;
      }
    } else {
      updatedStats.losses += 1;
      updatedStats.currentStreak = 0;
    }

    setStats(updatedStats);

    // 2. Append history
    setMatchHistory(prev => [record, ...prev]);

    // 3. Evaluate Achievements
    unlockAchievement('first_blood');

    if (record.winner === 'X' && record.moves.length <= 5) {
      unlockAchievement('tactical_genius');
    }

    if (record.difficulty === 'impossible' && (record.winner === 'draw' || record.winner === 'X')) {
      unlockAchievement('unbeatable_draw');
    }

    if (updatedStats.currentStreak >= 3) {
      unlockAchievement('streak_king');
    }
  };

  // Replay match handler
  const triggerReplayMatch = (match: MatchRecord) => {
    setReplayTarget(match);
    setActiveTab('game');
  };

  // Wipe statistics
  const handleClearHistoryAndStats = () => {
    setStats({
      totalGames: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      bestStreak: 0,
      currentStreak: 0,
      totalDurationSeconds: 0,
      difficultiesPlayed: { easy: 0, medium: 0, hard: 0, impossible: 0 }
    });
    setMatchHistory([]);
    setAchievements(INITIAL_ACHIEVEMENTS);
    localStorage.removeItem('task2_tictactoe_stats');
    localStorage.removeItem('task2_tictactoe_history');
    localStorage.removeItem('task2_tictactoe_achievements');
  };

  const handleStartGameFromLanding = (mode: 'pve' | 'pvp' | 'eve') => {
    setActiveTab('game');
  };

  return (
    <div className="min-h-screen bg-[#111111] font-sans antialiased text-white flex flex-col relative overflow-hidden">
      
      {/* Drifting particle nodes */}
      <ParticleBackground />

      {/* Primary Header Navigation Bar */}
      <header className="h-auto sm:h-16 border-b border-[#800000] px-6 py-4 sm:py-0 flex flex-col sm:flex-row items-center justify-between bg-[#0a0a0a] gap-4 z-40 relative">
        {/* Title logo branding */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { playClick(); setActiveTab('home'); }}>
          <div className="w-8 h-8 bg-[#800000] rounded flex items-center justify-center font-black text-sm text-white shadow-md shadow-maroon-950/40">
            T2
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight uppercase leading-none text-white">
              Task-2 <span className="text-[#C04040]">AI Tic-Tac-Toe</span>
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="active-dot"></span>
              <span className="text-[#D9D9D9] uppercase tracking-widest text-[9px] font-mono">System Ready: Alpha-Beta Engine</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 p-1 bg-black/50 border border-[#800000]/40 rounded-xl glass-card">
          <button
            onClick={() => { playClick(); setActiveTab('home'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'home' ? 'bg-[#800000] text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </button>

          <button
            onClick={() => { playClick(); setActiveTab('game'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'game' ? 'bg-[#800000] text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Arena
          </button>

          <button
            onClick={() => { playClick(); setActiveTab('learn'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'learn' ? 'bg-[#800000] text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Theory
          </button>

          <button
            onClick={() => { playClick(); setActiveTab('stats'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'stats' ? 'bg-[#800000] text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            Stats
          </button>
        </nav>

        {/* Right GitHub element */}
        <div className="hidden md:flex items-center">
          <a
            href="https://github.com/neha1612-phphoenixs/codsoft"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#800000] hover:bg-[#A52A2A] px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-colors border border-maroon-700/30"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            GitHub Repo
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home-page"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <LandingPage
                onStartGame={handleStartGameFromLanding}
                onNavigate={(tab) => { setActiveTab(tab); }}
              />
            </motion.div>
          )}

          {activeTab === 'game' && (
            <motion.div
              key="game-page"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <GameDashboard
                onGameEnd={handleMatchCompleted}
                replayMatchData={replayTarget}
                onCloseReplay={() => setReplayTarget(null)}
              />
            </motion.div>
          )}

          {activeTab === 'learn' && (
            <motion.div
              key="learn-page"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <AIExplanationPanel />
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div
              key="stats-page"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <StatsDashboard
                stats={stats}
                history={matchHistory}
                achievements={achievements}
                onReplayMatch={triggerReplayMatch}
                onClearHistory={handleClearHistoryAndStats}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Bar */}
      <footer className="h-auto py-3 sm:py-0 sm:h-10 bg-[#0a0a0a] border-t border-[#800000] px-6 flex flex-col sm:flex-row items-center justify-between text-[10px] text-zinc-500 uppercase tracking-widest gap-2 font-mono relative z-20">
        <div className="flex gap-6 items-center">
          <span>Session: <span className="text-white">Active</span></span>
          <span>Streak: <span className="text-[#4CAF50]">{stats.currentStreak} (Max: {stats.bestStreak})</span></span>
          <span className="hidden md:inline">Total Contests: <span className="text-[#C04040] font-bold">{stats.totalGames}</span></span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></div> 
            CPU Usage: 4%
          </span>
          <span className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></div> 
            Nodes Eval: 14,210 / sec
          </span>
        </div>
      </footer>

      {/* Achievement unlocked toast notification banner */}
      <AnimatePresence>
        {activeUnlockNotification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-14 right-6 z-50 p-4 rounded-xl bg-neutral-900 border-2 border-[#800000] shadow-2xl flex items-center gap-4 max-w-sm maroon-glow"
          >
            <div className="p-3 bg-red-950/80 border border-red-900 text-amber-400 rounded-lg">
              <Star className="w-6 h-6 fill-amber-400 animate-spin" style={{ animationDuration: '3s' }} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest block">Achievement Unlocked!</span>
              <h4 className="text-sm font-bold text-white mt-0.5">{activeUnlockNotification}</h4>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
