import { motion } from 'motion/react';
import { Play, Brain, GraduationCap, BarChart2, Cpu, Shield, HelpCircle, Code, Award, Activity } from 'lucide-react';
import { playClick } from '../utils/audio';

interface LandingPageProps {
  onStartGame: (mode: 'pve' | 'pvp' | 'eve') => void;
  onNavigate: (tab: 'game' | 'learn' | 'stats') => void;
}

export default function LandingPage({ onStartGame, onNavigate }: LandingPageProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
  };

  const handleAction = (callback: () => void) => {
    playClick();
    callback();
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 sm:py-12 md:py-16 text-white"
    >
      {/* Hero Header Section */}
      <div className="text-center mb-16 relative">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute inset-0 -top-12 -z-10 flex justify-center items-center"
        >
          <div className="w-64 h-64 rounded-full bg-red-950/20 blur-3xl animate-pulse" />
        </motion.div>

        <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-[#800000] bg-black/50 backdrop-blur-md text-[10px] font-mono font-bold text-red-400 tracking-widest uppercase mb-6 shadow-md glass-card">
          <Activity className="w-3.5 h-3.5 animate-pulse text-[#C04040]" />
          DECISION SYSTEM STATUS: ONLINE
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight mb-6 uppercase"
        >
          <span className="text-white">UNBEATABLE</span>{' '}
          <span className="text-[#C04040] neon-text">AI TIC-TAC-TOE</span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed mb-10 font-mono"
        >
          An intelligent adversarial agent running on a fully deterministic
          recursion engine. Utilizes high-performance Minimax algorithms with alpha-beta pruning optimization filters.
        </motion.p>

        {/* Action Triggers */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-xl mx-auto mb-16"
        >
          <button
            onClick={() => handleAction(() => onStartGame('pve'))}
            className="w-full sm:w-auto px-8 py-4 rounded-lg bg-[#800000] hover:bg-[#C04040] text-white font-mono font-bold text-sm tracking-wider uppercase transition-all duration-300 border border-[#C04040]/40 cursor-pointer shadow-lg shadow-maroon-950/50 flex items-center justify-center gap-2 group"
            id="btn-play-now"
          >
            <Play className="w-4 h-4 fill-white group-hover:translate-x-0.5 transition-transform" />
            ENTER ARENA
          </button>

          <button
            onClick={() => handleAction(() => onNavigate('learn'))}
            className="w-full sm:w-auto px-8 py-4 rounded-lg bg-neutral-900/90 border border-[#800000] hover:bg-neutral-800 text-zinc-300 font-mono font-bold text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer glass-card"
            id="btn-interactive-theory"
          >
            <Brain className="w-4 h-4 text-[#C04040]" />
            THEORY LAB
          </button>
        </motion.div>
      </div>

      {/* Main Core Features Matrix */}
      <motion.div variants={itemVariants} className="grid md:grid-cols-3 gap-6 mb-16">
        <div className="p-5 rounded-lg bg-[#0a0a0a]/90 border border-[#800000] shadow-xl glass-card relative overflow-hidden">
          <div className="w-10 h-10 rounded bg-[#800000]/10 border border-[#800000] flex items-center justify-center mb-5">
            <Cpu className="w-5 h-5 text-[#C04040]" />
          </div>
          <h3 className="text-xs font-bold mb-3 uppercase tracking-wider text-white font-mono border-b border-[#800000]/30 pb-1">01. Pruning Engine</h3>
          <p className="text-zinc-400 text-[11px] leading-relaxed font-mono">
            Optimized tree branch pruning eliminates redundant board permutations dynamically, resulting in an invincible, real-time AI solver.
          </p>
        </div>

        <div className="p-5 rounded-lg bg-[#0a0a0a]/90 border border-[#800000] shadow-xl glass-card relative overflow-hidden">
          <div className="w-10 h-10 rounded bg-[#800000]/10 border border-[#800000] flex items-center justify-center mb-5">
            <GraduationCap className="w-5 h-5 text-[#C04040]" />
          </div>
          <h3 className="text-xs font-bold mb-3 uppercase tracking-wider text-white font-mono border-b border-[#800000]/30 pb-1">02. Live Metrics</h3>
          <p className="text-zinc-400 text-[11px] leading-relaxed font-mono">
            Observe calculated variables as they compute. Follow along with real-time speed metrics, depth tracking, and heuristic ratings.
          </p>
        </div>

        <div className="p-5 rounded-lg bg-[#0a0a0a]/90 border border-[#800000] shadow-xl glass-card relative overflow-hidden">
          <div className="w-10 h-10 rounded bg-[#800000]/10 border border-[#800000] flex items-center justify-center mb-5">
            <BarChart2 className="w-5 h-5 text-[#C04040]" />
          </div>
          <h3 className="text-xs font-bold mb-3 uppercase tracking-wider text-white font-mono border-b border-[#800000]/30 pb-1">03. Statistics Dashboard</h3>
          <p className="text-zinc-400 text-[11px] leading-relaxed font-mono">
            Collect precise performance logs, unlock achievements based on gameplay parameters, and replay previous contest matrices.
          </p>
        </div>
      </motion.div>

      {/* Mini Tournament / Alternate Modes Showcase */}
      <motion.div variants={itemVariants} className="p-6 rounded-lg bg-black/60 border border-[#800000] mb-16 shadow-2xl relative overflow-hidden glass-card">
        <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
          <Code className="w-80 h-80 text-[#800000]" />
        </div>
        <div className="max-w-3xl">
          <span className="text-[10px] font-mono font-bold text-red-400 tracking-widest uppercase bg-[#800000]/10 px-2.5 py-1 rounded border border-[#800000]">SIMULATION SANDBOX</span>
          <h2 className="text-lg font-bold uppercase tracking-tight mt-4 mb-3 text-white">Adversarial Simulation & PvP Modes</h2>
          <p className="text-zinc-400 text-xs leading-relaxed mb-6 font-mono">
            Witness the ultimate calculation loop by starting an automated AI Tournament where the machine plays itself, or challenge a colleague in an offline PvP board duel. Enable the optional heuristic map overlay for insights.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleAction(() => onStartGame('eve'))}
              className="px-4 py-2 rounded bg-neutral-900 border border-[#800000]/50 hover:border-red-500 text-zinc-300 text-xs font-mono transition-all duration-200 cursor-pointer uppercase tracking-wider"
            >
              RUN AI VS AI AUTO PLAY
            </button>
            <button
              onClick={() => handleAction(() => onStartGame('pvp'))}
              className="px-4 py-2 rounded bg-neutral-900 border border-[#800000]/50 hover:border-red-500 text-zinc-300 text-xs font-mono transition-all duration-200 cursor-pointer uppercase tracking-wider"
            >
              DUEL PVP OFFLINE
            </button>
          </div>
        </div>
      </motion.div>

      {/* Footer Section */}
      <footer className="border-t border-[#800000]/30 pt-8 pb-12 text-center text-zinc-600 text-[10px] flex flex-col sm:flex-row justify-between items-center gap-4 font-mono">
        <div>
          <p>© 2026 TASK-2 AI DECISION CENTRE. ALL CHIPS DETERMINED.</p>
          <p className="mt-1 text-zinc-700">POWERED BY INTERACTIVE ALPHA-BETA MATRIX CORE.</p>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/neha1612-phphoenixs/codsoft"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-red-400/60 hover:text-red-400 transition-colors font-bold"
          >
            <Code className="w-3.5 h-3.5" />
            GITHUB SOURCE
          </a>
          <span className="text-zinc-800">|</span>
          <span className="text-red-500/50 font-bold uppercase">INVINCIBILITY GUARANTEED</span>
        </div>
      </footer>
    </motion.div>
  );
}
