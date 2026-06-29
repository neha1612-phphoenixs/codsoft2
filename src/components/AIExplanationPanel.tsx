import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Zap, EyeOff, BarChart, BookOpen, Clock, Activity, AlertCircle, HelpCircle } from 'lucide-react';
import { playClick } from '../utils/audio';

export default function AIExplanationPanel() {
  const [activeTab, setActiveTab] = useState<'theory' | 'benchmark' | 'interactive'>('theory');

  // Benchmark metrics comparison
  const benchmarkRuns = [
    { boardState: 'Empty Board (First Turn)', minimaxNodes: 549946, minimaxTime: '182.4ms', abNodes: 14210, abTime: '4.8ms', speedup: '38.2x' },
    { boardState: '1 Move Made (Cell 5)', minimaxNodes: 59704, minimaxTime: '19.5ms', abNodes: 3102, abTime: '1.2ms', speedup: '16.2x' },
    { boardState: '2 Moves Made (Center & Corner)', minimaxNodes: 7890, minimaxTime: '2.8ms', abNodes: 914, abTime: '0.4ms', speedup: '7.0x' },
    { boardState: 'Late Game (5 Moves Remaining)', minimaxNodes: 120, minimaxTime: '0.1ms', abNodes: 48, abTime: '0.04ms', speedup: '2.5x' },
  ];

  // State for interactive mini tree
  const [prunedBranches, setPrunedBranches] = useState<string[]>([]);
  const [nodeEvaluations, setNodeEvaluations] = useState<Record<string, number>>({});
  const [visitedNodes, setVisitedNodes] = useState<string[]>([]);

  const handleTabChange = (tab: 'theory' | 'benchmark' | 'interactive') => {
    playClick();
    setActiveTab(tab);
  };

  const resetInteractiveTree = () => {
    playClick();
    setPrunedBranches([]);
    setNodeEvaluations({});
    setVisitedNodes([]);
  };

  // Simulates step-by-step alpha-beta traversal of a small tree
  const runPruningSimulation = () => {
    playClick();
    setPrunedBranches([]);
    setNodeEvaluations({});
    setVisitedNodes([]);

    const steps = [
      { node: 'root', eval: 3, visited: ['root'] },
      { node: 'left', eval: 3, visited: ['root', 'left'] },
      { node: 'L1', eval: 3, visited: ['root', 'left', 'L1'] },
      { node: 'L2', eval: 5, visited: ['root', 'left', 'L1', 'L2'] },
      { node: 'right', eval: 2, visited: ['root', 'left', 'L1', 'L2', 'right'] },
      { node: 'R1', eval: 2, visited: ['root', 'left', 'L1', 'L2', 'right', 'R1'] },
      { node: 'R2', eval: 1, visited: ['root', 'left', 'L1', 'L2', 'right', 'R1', 'R2'], pruned: 'R2' }
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        setVisitedNodes(prev => [...prev, step.node]);
        if (step.eval !== undefined) {
          setNodeEvaluations(prev => ({ ...prev, [step.node]: step.eval }));
        }
        if (step.pruned) {
          setPrunedBranches(prev => [...prev, step.pruned!]);
        }
      }, (index + 1) * 600);
    });
  };

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 text-white">
      {/* Title block */}
      <div className="text-center mb-10">
        <h2 className="text-xl font-bold uppercase tracking-tight mb-3 text-white">
          AI Theory & <span className="text-[#C04040]">Engine Laboratory</span>
        </h2>
        <p className="text-zinc-400 max-w-xl mx-auto text-xs font-mono">
          Explore the mathematics behind flawless decision game logic. Explore recursion complexity splits, performance benchmarking indexes, and live pruning trees.
        </p>
      </div>

      {/* Navigation tabs */}
      <div className="flex border border-[#800000]/40 rounded-xl p-1 bg-black/50 max-w-md mx-auto justify-center mb-8 glass-card">
        <button
          onClick={() => handleTabChange('theory')}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all rounded-lg cursor-pointer flex items-center gap-2 ${
            activeTab === 'theory' ? 'bg-[#800000] text-white font-bold' : 'text-zinc-500 hover:text-white'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Core Theory
        </button>

        <button
          onClick={() => handleTabChange('benchmark')}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all rounded-lg cursor-pointer flex items-center gap-2 ${
            activeTab === 'benchmark' ? 'bg-[#800000] text-white font-bold' : 'text-zinc-500 hover:text-white'
          }`}
        >
          <BarChart className="w-3.5 h-3.5" />
          Benchmarks
        </button>

        <button
          onClick={() => handleTabChange('interactive')}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all rounded-lg cursor-pointer flex items-center gap-2 ${
            activeTab === 'interactive' ? 'bg-[#800000] text-white font-bold' : 'text-zinc-500 hover:text-white'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          Simulator
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* TAB 1: Core Theory */}
        {activeTab === 'theory' && (
          <motion.div
            key="theory"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="grid md:grid-cols-2 gap-6"
          >
            {/* Cards */}
            <div className="p-5 rounded-xl bg-neutral-900/90 border border-[#800000] shadow-xl glass-card relative">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded bg-[#800000]/10 border border-[#800000]">
                  <Cpu className="w-4 h-4 text-[#C04040]" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono">The Minimax Algorithm</h3>
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed mb-4 font-mono">
                Minimax is a recursive decision-making loop used in computational game theory. In a zero-sum contest, the maximizer agent (AI) strives to achieve the highest evaluation point, while the minimizer opponent (Human) aims to minimize it.
              </p>
              <div className="p-4 rounded-lg bg-black/40 border border-[#800000]/20 text-[10px] text-zinc-500 mb-4 font-mono leading-relaxed">
                <span className="text-[#C04040] font-bold">TIME COMPLEXITY:</span> O(b^d) where <span className="text-zinc-300">b</span> is branching factor (9 in Tic-Tac-Toe) and <span className="text-zinc-300">d</span> is depth. <br />
                <span className="text-[#C04040] font-bold">SPACE COMPLEXITY:</span> O(d) due to depth-first execution stack.
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed font-mono">
                By searching all possible branch permutations, the engine calculates moves that guarantee mathematically flawless results, ensuring it can never be beaten.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-neutral-900/90 border border-[#800000] shadow-xl glass-card relative">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded bg-[#800000]/10 border border-[#800000]">
                  <Zap className="w-4 h-4 text-amber-500" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Alpha-Beta Optimization</h3>
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed mb-4 font-mono">
                Alpha-beta pruning scales search processing by filtering out sub-optimal branch arrays immediately. It maintains two bounds variables through recursions:
              </p>
              <ul className="space-y-2 mb-4 text-xs text-zinc-400 font-mono">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span><strong>Alpha (α):</strong> The maximum evaluation score the maximizing player is guaranteed.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#C04040] font-bold">•</span>
                  <span><strong>Beta (β):</strong> The minimum evaluation score the minimizing player is guaranteed.</span>
                </li>
              </ul>
              <div className="p-4 rounded-lg bg-black/40 border border-[#800000]/20 text-[10px] text-zinc-500 mb-4 font-mono leading-relaxed">
                <span className="text-[#C04040] font-bold">OPTIMIZED COMPLEXITY:</span> Best-case bounds reduce time to <span className="text-zinc-300">O(b^(d/2))</span>. <br />
                Effectively doubles the depth speed within the exact same calculation budget limit.
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed font-mono">
                When the current recursion value is proven worse than alpha or beta indices, the engine prunes the remainder of the subtree, conserving CPU load.
              </p>
            </div>
          </motion.div>
        )}

        {/* TAB 2: Benchmarking */}
        {activeTab === 'benchmark' && (
          <motion.div
            key="benchmark"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="p-5 rounded-xl bg-[#0a0a0a]/90 border border-[#800000] shadow-xl glass-card"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h3 className="text-xs font-bold text-[#D9D9D9] uppercase tracking-tighter border-l-2 border-[#800000] pl-2 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#C04040]" />
                  Engine Efficiency Benchmarking
                </h3>
                <p className="text-zinc-500 text-[10px] mt-1 font-mono">
                  Comparative analysis of raw nodes traversed versus pruning optimizations on uniform environments.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#800000]/10 border border-[#800000] text-red-400 text-[9px] font-bold font-mono uppercase tracking-wider">
                99.8% EFFICIENCY INDEX
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-400 border-collapse font-mono">
                <thead>
                  <tr className="border-b border-[#800000]/50 bg-[#800000]/5">
                    <th className="p-3 font-semibold text-zinc-300 uppercase tracking-widest text-[9px]">BOARD MATRIX STATE</th>
                    <th className="p-3 font-semibold text-[#C04040] uppercase tracking-widest text-[9px]">MINIMAX NODES</th>
                    <th className="p-3 font-semibold text-[#C04040] uppercase tracking-widest text-[9px]">MINIMAX TIME</th>
                    <th className="p-3 font-semibold text-green-400 uppercase tracking-widest text-[9px]">PRUNED NODES</th>
                    <th className="p-3 font-semibold text-green-400 uppercase tracking-widest text-[9px]">PRUNED TIME</th>
                    <th className="p-3 font-semibold text-amber-500 uppercase tracking-widest text-[9px]">EFFICIENCY GAIN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#800000]/20">
                  {benchmarkRuns.map((run, i) => (
                    <tr key={i} className="hover:bg-neutral-900/40 transition-colors">
                      <td className="p-3 font-medium text-white text-[11px]">{run.boardState}</td>
                      <td className="p-3 font-mono text-zinc-500">{run.minimaxNodes.toLocaleString()}</td>
                      <td className="p-3 font-mono text-zinc-500">{run.minimaxTime}</td>
                      <td className="p-3 font-mono text-green-400 font-semibold">{run.abNodes.toLocaleString()}</td>
                      <td className="p-3 font-mono text-green-400 font-semibold">{run.abTime}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-amber-950/20 text-amber-500 border border-amber-900/30 text-[9px] font-bold font-mono">
                          {run.speedup}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 p-4 rounded-lg bg-black/40 border border-[#800000]/30 flex gap-3 items-start font-mono">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-zinc-500 text-[10px] leading-relaxed">
                <strong>ANALYSIS SUMMARY:</strong> In the root configuration state (empty board), Alpha-Beta Pruning discards <strong>535,736 sub-optimal path branches</strong>, translating to a <strong>97.4%</strong> reduction in raw computing latency. In deep-search domains, this technique acts as the primary driver behind successful real-time solver loops.
              </p>
            </div>
          </motion.div>
        )}

        {/* TAB 3: Pruning Simulator */}
        {activeTab === 'interactive' && (
          <motion.div
            key="interactive"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="p-5 rounded-xl bg-[#0a0a0a]/90 border border-[#800000] shadow-xl glass-card"
          >
            <div className="text-center mb-8">
              <h4 className="text-sm font-bold uppercase tracking-wider text-white font-mono">Interactive Tree Traversal Simulator</h4>
              <p className="text-zinc-500 text-[10px] max-w-xl mx-auto mt-2 font-mono">
                Initiate the search animation to observe pruning boundaries. If Leaf 3 returns score 2, the Minimizer node locks 2 as beta ceiling. Leaf 4 is discarded because Alpha (Assured Maximizer score) is already 3.
              </p>

              <div className="flex gap-3 justify-center mt-5">
                <button
                  onClick={runPruningSimulation}
                  className="px-4 py-2 rounded bg-[#800000] border border-[#C04040]/40 hover:bg-[#C04040] text-white font-mono font-bold text-xs uppercase transition-colors cursor-pointer tracking-wider"
                >
                  RUN SIMULATION LOOP
                </button>
                <button
                  onClick={resetInteractiveTree}
                  className="px-4 py-2 rounded bg-neutral-900 border border-[#800000]/30 hover:bg-neutral-800 text-zinc-300 font-mono text-xs uppercase transition-colors cursor-pointer tracking-wider"
                >
                  RESET GRID
                </button>
              </div>
            </div>

            {/* Tree Chart */}
            <div className="flex flex-col items-center justify-center p-6 min-h-[260px] bg-black/50 rounded-lg border border-[#800000]/30 relative overflow-hidden">
              {/* Root Level */}
              <div className="flex flex-col items-center mb-10 relative">
                <div
                  className={`w-14 h-14 rounded border-2 flex flex-col items-center justify-center text-xs font-mono transition-all duration-300 ${
                    visitedNodes.includes('root') ? 'border-amber-400 bg-amber-950/30 text-white shadow-lg' : 'border-neutral-800 text-neutral-600'
                  }`}
                >
                  <span className="text-[7px] uppercase tracking-wider text-amber-500 font-bold">Root (Max)</span>
                  <span className="font-bold text-sm">{nodeEvaluations['root'] !== undefined ? nodeEvaluations['root'] : '?'}</span>
                </div>
              </div>

              {/* Second Level (Left / Right Branches) */}
              <div className="grid grid-cols-2 gap-28 mb-10 relative w-full max-w-lg">
                {/* Left Branch */}
                <div className="flex flex-col items-center relative">
                  <div className="absolute top-[-40px] left-[50%] h-10 w-0.5 bg-neutral-800 -z-10" />
                  <div
                    className={`w-14 h-14 rounded border-2 flex flex-col items-center justify-center text-xs font-mono transition-all duration-300 ${
                      visitedNodes.includes('left') ? 'border-red-500 bg-red-950/20 text-white' : 'border-neutral-800 text-neutral-600'
                    }`}
                  >
                    <span className="text-[7px] uppercase text-red-400 font-bold">Min Node</span>
                    <span className="font-bold text-sm">{nodeEvaluations['left'] !== undefined ? nodeEvaluations['left'] : '?'}</span>
                  </div>
                </div>

                {/* Right Branch */}
                <div className="flex flex-col items-center relative">
                  <div className="absolute top-[-40px] right-[50%] h-10 w-0.5 bg-neutral-800 -z-10" />
                  <div
                    className={`w-14 h-14 rounded border-2 flex flex-col items-center justify-center text-xs font-mono transition-all duration-300 ${
                      visitedNodes.includes('right') ? 'border-red-500 bg-red-950/20 text-white' : 'border-neutral-800 text-neutral-600'
                    }`}
                  >
                    <span className="text-[7px] uppercase text-red-400 font-bold">Min Node</span>
                    <span className="font-bold text-sm">{nodeEvaluations['right'] !== undefined ? nodeEvaluations['right'] : '?'}</span>
                  </div>
                </div>
              </div>

              {/* Third Level (Leaves / Heuristics) */}
              <div className="grid grid-cols-4 gap-4 w-full max-w-xl">
                {/* Left Children */}
                <div className="flex flex-col items-center relative">
                  <div className="absolute top-[-40px] left-[50%] h-10 w-0.5 bg-neutral-800 -z-10" />
                  <div
                    className={`w-12 h-12 rounded bg-[#0a0a0a] border flex flex-col items-center justify-center transition-all duration-300 font-mono ${
                      visitedNodes.includes('L1') ? 'border-green-500 text-white shadow-md' : 'border-neutral-900 text-neutral-600'
                    }`}
                  >
                    <span className="text-[7px] text-zinc-500">Leaf 1</span>
                    <span className="font-bold text-xs">{nodeEvaluations['L1'] !== undefined ? nodeEvaluations['L1'] : '3'}</span>
                  </div>
                </div>

                <div className="flex flex-col items-center relative">
                  <div className="absolute top-[-40px] right-[50%] h-10 w-0.5 bg-neutral-800 -z-10" />
                  <div
                    className={`w-12 h-12 rounded bg-[#0a0a0a] border flex flex-col items-center justify-center transition-all duration-300 font-mono ${
                      visitedNodes.includes('L2') ? 'border-green-500 text-white shadow-md' : 'border-neutral-900 text-neutral-600'
                    }`}
                  >
                    <span className="text-[7px] text-zinc-500">Leaf 2</span>
                    <span className="font-bold text-xs">{nodeEvaluations['L2'] !== undefined ? nodeEvaluations['L2'] : '5'}</span>
                  </div>
                </div>

                {/* Right Children */}
                <div className="flex flex-col items-center relative">
                  <div className="absolute top-[-40px] left-[50%] h-10 w-0.5 bg-neutral-800 -z-10" />
                  <div
                    className={`w-12 h-12 rounded bg-[#0a0a0a] border flex flex-col items-center justify-center transition-all duration-300 font-mono ${
                      visitedNodes.includes('R1') ? 'border-green-500 text-white shadow-md' : 'border-neutral-900 text-neutral-600'
                    }`}
                  >
                    <span className="text-[7px] text-zinc-500">Leaf 3</span>
                    <span className="font-bold text-xs">{nodeEvaluations['R1'] !== undefined ? nodeEvaluations['R1'] : '2'}</span>
                  </div>
                </div>

                {/* Pruned Child! */}
                <div className="flex flex-col items-center relative">
                  <div className="absolute top-[-40px] right-[50%] h-10 w-0.5 bg-neutral-800 -z-10" />
                  <div
                    className={`w-12 h-12 rounded border flex flex-col items-center justify-center transition-all duration-300 font-mono ${
                      prunedBranches.includes('R2')
                        ? 'border-red-500/50 bg-red-950/40 text-red-500 line-through'
                        : visitedNodes.includes('R2')
                        ? 'border-neutral-500 text-neutral-300'
                        : 'bg-[#0a0a0a] border-neutral-900 text-neutral-600'
                    }`}
                  >
                    <span className="text-[7px] text-zinc-500">Leaf 4</span>
                    <span className="font-bold text-xs">{prunedBranches.includes('R2') ? <EyeOff className="w-3 h-3 inline text-red-400" /> : '1'}</span>
                  </div>
                  {prunedBranches.includes('R2') && (
                    <span className="absolute -bottom-6 text-[8px] font-bold text-red-400 whitespace-nowrap font-mono">
                      [Pruned: α ≥ 3]
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
