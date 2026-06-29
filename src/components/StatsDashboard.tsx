import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MatchRecord, GameStats, Achievement } from '../types';
import { Award, Calendar, RefreshCw, BarChart2, Check, Download, Play, Trophy, User, ArrowLeft, Trash2 } from 'lucide-react';
import { playClick } from '../utils/audio';

interface StatsDashboardProps {
  stats: GameStats;
  history: MatchRecord[];
  achievements: Achievement[];
  onReplayMatch?: (match: MatchRecord) => void;
  onClearHistory: () => void;
}

export default function StatsDashboard({ stats, history, achievements, onReplayMatch, onClearHistory }: StatsDashboardProps) {
  const [activeView, setActiveView] = useState<'overview' | 'achievements' | 'history'>('overview');

  const winPercentage = stats.totalGames > 0 ? Math.round((stats.wins / stats.totalGames) * 100) : 0;
  const drawPercentage = stats.totalGames > 0 ? Math.round((stats.draws / stats.totalGames) * 100) : 0;
  const lossPercentage = stats.totalGames > 0 ? Math.round((stats.losses / stats.totalGames) * 100) : 0;

  // Export match history as CSV
  const handleExportCSV = () => {
    playClick();
    if (history.length === 0) return;

    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'ID,Date,Mode,Player X,Player O,Winner,Moves Count,Duration (Seconds),Difficulty\n';

    history.forEach(match => {
      const date = new Date(match.timestamp).toLocaleDateString();
      const row = `${match.id},${date},${match.mode},${match.players.X},${match.players.O},${match.winner},${match.moves.length},${match.durationSeconds},${match.difficulty || 'N/A'}`;
      csvContent += row + '\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `task-2_tic-tac-toe_match_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearHistory = () => {
    playClick();
    if (window.confirm('Are you absolutely sure you want to delete all match history and statistics? This cannot be undone.')) {
      onClearHistory();
    }
  };

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 text-white">
      {/* Title block */}
      <div className="text-center mb-10">
        <h2 className="text-xl font-bold uppercase tracking-tight mb-3 text-white">
          Performance Logs & <span className="text-[#C04040]">System Analytics</span>
        </h2>
        <p className="text-zinc-400 max-w-xl mx-auto text-xs font-mono">
          Audit matches played, monitor unlocked achievements indices, and download complete CSV spreadsheet summaries.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border border-[#800000]/40 rounded-xl p-1 bg-black/50 max-w-md mx-auto justify-center mb-8 glass-card">
        <button
          onClick={() => { playClick(); setActiveView('overview'); }}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all rounded-lg cursor-pointer flex items-center gap-2 ${
            activeView === 'overview' ? 'bg-[#800000] text-white font-bold' : 'text-zinc-500 hover:text-white'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          Overview
        </button>

        <button
          onClick={() => { playClick(); setActiveView('achievements'); }}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all rounded-lg cursor-pointer flex items-center gap-2 ${
            activeView === 'achievements' ? 'bg-[#800000] text-white font-bold' : 'text-zinc-500 hover:text-white'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          Achievements
        </button>

        <button
          onClick={() => { playClick(); setActiveView('history'); }}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all rounded-lg cursor-pointer flex items-center gap-2 ${
            activeView === 'history' ? 'bg-[#800000] text-white font-bold' : 'text-zinc-500 hover:text-white'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          Logs & Replays
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* VIEW 1: Overview Dashboard */}
        {activeView === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Quick Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-neutral-900/90 border border-[#800000] shadow-xl glass-card font-mono text-center">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">TOTAL CONTESTS</p>
                <h3 className="text-xl font-bold text-white">{stats.totalGames}</h3>
              </div>

              <div className="p-4 rounded-lg bg-neutral-900/90 border border-[#800000] shadow-xl glass-card font-mono text-center">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">CAREER WINS</p>
                <h3 className="text-xl font-bold text-green-400">{stats.wins}</h3>
              </div>

              <div className="p-4 rounded-lg bg-neutral-900/90 border border-[#800000] shadow-xl glass-card font-mono text-center">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">DRAW MATCHUPS</p>
                <h3 className="text-xl font-bold text-amber-500">{stats.draws}</h3>
              </div>

              <div className="p-4 rounded-lg bg-neutral-900/90 border border-[#800000] shadow-xl glass-card font-mono text-center">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">MAX WIN STREAK</p>
                <h3 className="text-xl font-bold text-[#C04040]">{stats.bestStreak}</h3>
              </div>
            </div>

            {/* Visual Charts Layout */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Pie Chart SVG for outcomes */}
              <div className="p-5 rounded-lg bg-[#0a0a0a]/90 border border-[#800000] shadow-xl glass-card flex flex-col items-center">
                <h4 className="text-xs font-mono font-bold mb-6 text-zinc-300 self-start uppercase tracking-wider">Outcome Distribution %</h4>
                
                {stats.totalGames === 0 ? (
                  <div className="h-48 flex items-center justify-center text-zinc-500 text-xs italic font-mono">
                    No games logged yet. Run a match to compute analytics!
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center gap-8 w-full justify-around py-2">
                    {/* SVG Pie Chart */}
                    <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 42 42">
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#111111" strokeWidth="6" />
                      
                      {/* Wins - Green */}
                      <circle
                        cx="21"
                        cy="21"
                        r="15.915"
                        fill="transparent"
                        stroke="#22c55e"
                        strokeWidth="6"
                        strokeDasharray={`${winPercentage} ${100 - winPercentage}`}
                        strokeDashoffset="0"
                      />
                      
                      {/* Draws - Amber */}
                      <circle
                        cx="21"
                        cy="21"
                        r="15.915"
                        fill="transparent"
                        stroke="#f59e0b"
                        strokeWidth="6"
                        strokeDasharray={`${drawPercentage} ${100 - drawPercentage}`}
                        strokeDashoffset={-winPercentage}
                      />
                      
                      {/* Losses - Red */}
                      <circle
                        cx="21"
                        cy="21"
                        r="15.915"
                        fill="transparent"
                        stroke="#ef4444"
                        strokeWidth="6"
                        strokeDasharray={`${lossPercentage} ${100 - lossPercentage}`}
                        strokeDashoffset={-(winPercentage + drawPercentage)}
                      />
                    </svg>

                    {/* Legends */}
                    <div className="space-y-2 text-[10px] font-mono">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded bg-green-500" />
                        <span className="text-zinc-400">WINS: {stats.wins} ({winPercentage}%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded bg-amber-500" />
                        <span className="text-zinc-400">DRAWS: {stats.draws} ({drawPercentage}%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded bg-red-500" />
                        <span className="text-zinc-400">LOSSES: {stats.losses} ({lossPercentage}%)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bar Chart SVG for difficulties */}
              <div className="p-5 rounded-lg bg-[#0a0a0a]/90 border border-[#800000] shadow-xl glass-card">
                <h4 className="text-xs font-mono font-bold mb-6 text-zinc-300 uppercase tracking-wider">Difficulty Preference Distribution</h4>
                
                <div className="space-y-4">
                  {(['easy', 'medium', 'hard', 'impossible'] as const).map(diff => {
                    const count = stats.difficultiesPlayed?.[diff] || 0;
                    const maxCount = Math.max(...Object.values(stats.difficultiesPlayed || { easy: 1 }), 1);
                    const pct = Math.min(100, Math.round((count / maxCount) * 100));
                    
                    return (
                      <div key={diff} className="space-y-1 font-mono">
                        <div className="flex justify-between text-[10px] uppercase">
                          <span className={diff === 'impossible' ? 'text-red-400' : 'text-zinc-400'}>{diff} AI</span>
                          <span className="text-zinc-500">{count} MATCHES</span>
                        </div>
                        <div className="w-full h-2 bg-black/40 rounded border border-[#800000]/20 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.6 }}
                            className={`h-full ${
                              diff === 'impossible'
                                ? 'bg-red-600'
                                : diff === 'hard'
                                ? 'bg-orange-600'
                                : diff === 'medium'
                                ? 'bg-amber-600'
                                : 'bg-blue-600'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW 2: Achievements Deck */}
        {activeView === 'achievements' && (
          <motion.div
            key="achievements"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid sm:grid-cols-2 md:grid-cols-3 gap-4"
          >
            {achievements.map((ach) => {
              const unlocked = ach.unlockedAt !== null;
              return (
                <div
                  key={ach.id}
                  className={`p-4 rounded-lg border transition-all duration-300 relative overflow-hidden flex flex-col justify-between glass-card ${
                    unlocked
                      ? 'bg-[#0a0a0a] border-[#800000] shadow-md'
                      : 'bg-neutral-900/40 border-neutral-900/40 opacity-50'
                  }`}
                >
                  <div className="mb-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className={`p-2 rounded border ${unlocked ? 'bg-[#800000]/10 border-[#800000] text-red-400' : 'bg-neutral-950 border-neutral-900 text-neutral-600'}`}>
                        <Trophy className="w-4 h-4" />
                      </div>
                      {unlocked ? (
                        <span className="text-[8px] font-mono font-bold text-green-400 uppercase tracking-widest bg-green-950/40 border border-green-900/30 px-2 py-0.5 rounded">
                          Unlocked
                        </span>
                      ) : (
                        <span className="text-[8px] font-mono font-bold text-zinc-500 uppercase tracking-widest bg-neutral-950 border border-neutral-800/20 px-2 py-0.5 rounded">
                          Locked
                        </span>
                      )}
                    </div>
                    <h4 className={`text-xs font-mono font-bold uppercase ${unlocked ? 'text-white' : 'text-zinc-500'}`}>{ach.title}</h4>
                    <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed font-mono">{ach.description}</p>
                  </div>
                  {unlocked && ach.unlockedAt && (
                    <div className="text-[9px] font-mono text-zinc-500 flex items-center gap-1 mt-2 pt-2 border-t border-[#800000]/20">
                      <Calendar className="w-3 h-3 text-[#C04040]" />
                      {new Date(ach.unlockedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              );
            })}
          </motion.div>
        )}

        {/* VIEW 3: Logs & Replay table */}
        {activeView === 'history' && (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="p-5 rounded-lg bg-[#0a0a0a]/90 border border-[#800000] shadow-xl glass-card"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider">Match Record Database</h3>
                <p className="text-zinc-500 text-[10px] mt-0.5 font-mono">
                  Browse previous games and replay calculation matrices step-by-step.
                </p>
              </div>

              <div className="flex gap-2">
                {history.length > 0 && (
                  <>
                    <button
                      onClick={handleExportCSV}
                      className="px-3 py-1.5 rounded bg-neutral-900 border border-[#800000] hover:border-red-500 text-zinc-300 text-[10px] font-mono font-bold uppercase transition-all duration-200 cursor-pointer flex items-center gap-1.5"
                    >
                      <Download className="w-3 h-3" />
                      EXPORT CSV
                    </button>
                    <button
                      onClick={handleClearHistory}
                      className="px-3 py-1.5 rounded bg-neutral-900 border border-[#800000] hover:border-red-500 text-zinc-300 text-[10px] font-mono font-bold uppercase transition-all duration-200 cursor-pointer flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3 h-3" />
                      WIPE DATA
                    </button>
                  </>
                )}
              </div>
            </div>

            {history.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 italic text-xs font-mono">
                No recorded database entries found. Run matches to log sessions.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-zinc-400 border-collapse font-mono">
                  <thead>
                    <tr className="border-b border-[#800000]/50 bg-[#800000]/5">
                      <th className="p-3 font-semibold text-zinc-300 uppercase tracking-widest text-[9px]">TIMESTAMP</th>
                      <th className="p-3 font-semibold text-zinc-300 uppercase tracking-widest text-[9px]">MODE</th>
                      <th className="p-3 font-semibold text-zinc-300 uppercase tracking-widest text-[9px]">MATCHUP</th>
                      <th className="p-3 font-semibold text-zinc-300 uppercase tracking-widest text-[9px]">WINNER</th>
                      <th className="p-3 font-semibold text-zinc-300 uppercase tracking-widest text-[9px]">MOVES</th>
                      <th className="p-3 font-semibold text-zinc-300 uppercase tracking-widest text-[9px]">DURATION</th>
                      <th className="p-3 font-semibold text-zinc-300 uppercase tracking-widest text-[9px] text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#800000]/20">
                    {history.map((record) => {
                      const date = new Date(record.timestamp).toLocaleDateString();
                      const time = new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      
                      return (
                        <tr key={record.id} className="hover:bg-neutral-900/20 transition-colors">
                          <td className="p-3 text-[11px]">
                            <div className="font-bold text-white">{date}</div>
                            <div className="text-[9px] text-zinc-500">{time}</div>
                          </td>
                          <td className="p-3">
                            <span className="text-[10px] uppercase bg-black/50 border border-[#800000]/30 px-2 py-0.5 rounded font-mono">
                              {record.mode}
                            </span>
                          </td>
                          <td className="p-3 text-[11px]">
                            <span className="text-red-400 font-bold">{record.players.X}</span>
                            <span className="text-zinc-600 mx-1">VS</span>
                            <span className="text-zinc-300">{record.players.O}</span>
                            {record.difficulty && (
                              <span className="block text-[8px] text-zinc-500 uppercase mt-0.5">({record.difficulty})</span>
                            )}
                          </td>
                          <td className="p-3">
                            {record.winner === 'draw' ? (
                              <span className="px-2 py-0.5 rounded bg-amber-950/20 border border-amber-900/30 text-amber-500 text-[10px] font-bold">DRAW</span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-green-950/20 border border-green-900/30 text-green-400 text-[10px] font-bold">
                                WIN: {record.winner}
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-[11px] text-zinc-400">{record.moves.length} MOVES</td>
                          <td className="p-3 text-[11px] text-zinc-400">{record.durationSeconds}s</td>
                          <td className="p-3 text-right">
                            {onReplayMatch && (
                              <button
                                onClick={() => { playClick(); onReplayMatch(record); }}
                                className="px-3 py-1.5 rounded bg-[#800000] hover:bg-[#C04040] text-white text-[10px] font-mono font-bold uppercase transition-all duration-200 cursor-pointer inline-flex items-center gap-1 group"
                              >
                                <Play className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                REPLAY
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
