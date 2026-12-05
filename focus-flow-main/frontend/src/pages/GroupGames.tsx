import { useCallback, useMemo, useState } from 'react';
import { Brain, Hash, Medal, RotateCcw, Sparkles, Trophy, Zap } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { GameSession } from '@/components/group-games/GameSession';
import { GAME_TITLES, type GameCompletion, type GameId, type GameMode, type GameRecord } from '@/components/group-games/types';

const GAME_CATALOG: Array<{ id: GameId; description: string; instructions: string; icon: typeof Brain; color: string; art: string }> = [
  { id: 'math-sprint', description: 'Solve five quick questions. Multiplayer uses the same question set.', instructions: '5 questions', icon: Hash, color: 'bg-[#00E5BC]', art: '/GroupGame/quick-math-art.svg' },
  { id: 'memory-match', description: 'Find all pairs solo, or take turns and score pairs in multiplayer.', instructions: 'Find all 8 pairs', icon: Brain, color: 'bg-[#FF89BB]', art: '/GroupGame/memory-match-art.svg' },
  { id: 'word-scramble', description: 'Unscramble five preparation-themed words and track your score.', instructions: '5 words', icon: Sparkles, color: 'bg-[#FFDE00]', art: '/GroupGame/word-scramble-art.svg' },
  { id: 'reaction-duel', description: 'Wait for teal, then tap fast. False starts add a penalty.', instructions: '3 reaction rounds', icon: Zap, color: 'bg-[#00CCFF]', art: '/GroupGame/reaction-duel-art.svg' },
];

const EMPTY_NAMES: [string, string] = ['Player 1', 'Player 2'];

function makeRecordId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function PlayerRecords({ records }: { records: GameRecord[] }) {
  const stats = useMemo(() => {
    const byPlayer = new Map<string, { name: string; played: number; wins: number }>();
    records.forEach((record) => record.players.forEach((player) => {
      const key = player.name.trim().toLowerCase();
      if (!key) return;
      const current = byPlayer.get(key) || { name: player.name, played: 0, wins: 0 };
      current.played += 1;
      if (record.winnerName?.toLowerCase() === key) current.wins += 1;
      byPlayer.set(key, current);
    }));
    return [...byPlayer.values()].sort((a, b) => b.wins - a.wins || b.played - a.played).slice(0, 4);
  }, [records]);

  return (
    <section className="rounded-xl border-[4px] border-black bg-white p-5 sm:p-7 shadow-[6px_6px_0px_0px_#000]">
      <div className="mb-5 flex items-center justify-between gap-4 border-b-[3px] border-black pb-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black/50">Saved on this device</p>
          <h2 className="text-2xl font-black uppercase tracking-tighter">Player records</h2>
        </div>
        <Trophy className="h-7 w-7" />
      </div>

      {records.length === 0 ? (
        <div className="rounded-lg border-[2px] border-dashed border-black/30 bg-gray-50 p-7 text-center">
          <Medal className="mx-auto mb-2 h-8 w-8 text-black/35" />
          <p className="text-xs font-black uppercase tracking-widest text-black/50">No matches recorded yet</p>
          <p className="mt-1 text-xs font-bold text-black/45">Finish a game and the results will show here.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-black/50">Player standings</h3>
            {stats.map((player, index) => (
              <div key={player.name.toLowerCase()} className="flex items-center justify-between gap-3 rounded-md border-[2px] border-black p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border-2 border-black text-xs font-black ${index === 0 ? 'bg-[#FFDE00]' : 'bg-gray-100'}`}>{index + 1}</span>
                  <span className="truncate text-sm font-black uppercase">{player.name}</span>
                </div>
                <span className="shrink-0 text-xs font-black uppercase">{player.wins} W · {player.played} played</span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-black/50">Recent matches</h3>
            {records.slice(0, 5).map((record) => (
              <div key={record.id} className="rounded-md border-[2px] border-black bg-[#F7F7F7] p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-black uppercase">{record.gameTitle} · {record.mode === 'single' ? 'Solo' : 'Multiplayer'}</span>
                  <span className="text-[9px] font-bold uppercase text-black/45">{new Date(record.playedAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-1 truncate text-[11px] font-bold">
                  {record.mode === 'single' ? record.players.map((player) => `${player.name} ${player.scoreLabel}`).join(' · ') : `${record.winnerName ? `${record.winnerName} won` : 'Tie'} · ${record.players.map((player) => `${player.name} ${player.scoreLabel}`).join(' · ')}`}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

const GroupGames = () => {
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const [setupGame, setSetupGame] = useState<GameId | null>(null);
  const [setupMode, setSetupMode] = useState<GameMode>('multiplayer');
  const [sessionMode, setSessionMode] = useState<GameMode>('multiplayer');
  const [players, setPlayers] = useLocalStorage<[string, string]>('bornfire_pass_play_names_v2', EMPTY_NAMES);
  const [records, setRecords] = useLocalStorage<GameRecord[]>('bornfire_group_game_records', []);

  const saveRecord = useCallback((gameId: GameId, completion: GameCompletion) => {
    const record: GameRecord = {
      ...completion,
      id: makeRecordId(),
      gameId,
      gameTitle: GAME_TITLES[gameId],
      playedAt: new Date().toISOString(),
    };
    setRecords((current) => [record, ...current].slice(0, 100));
  }, [setRecords]);

  const gamePlayers = sessionMode === 'single'
    ? [players[0].trim() || 'Player 1']
    : [players[0].trim() || 'Player 1', players[1].trim() || 'Player 2'];

  const savePlayerName = (index: number, value: string) => {
    setPlayers((current) => {
      const next: [string, string] = [...current];
      next[index] = value.slice(0, 24);
      return next;
    });
  };

  const beginGame = () => {
    if (!setupGame) return;
    setSessionMode(setupMode);
    setSelectedGame(setupGame);
    setSetupGame(null);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in pb-20">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-4xl sm:text-5xl font-black uppercase italic tracking-tighter">Squad Arcade</h1>
          <p className="mt-2 max-w-xl text-xs sm:text-sm font-bold uppercase tracking-wide text-black/60">Pick a game, choose solo or multiplayer, and build your local player records.</p>
        </div>
      </header>

      {selectedGame ? (
        <GameSession gameId={selectedGame} players={gamePlayers} mode={sessionMode} onSave={saveRecord} onBack={() => setSelectedGame(null)} />
      ) : (
        <>
          <section id="tour-game-list">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black/50">Choose a challenge</p>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter">Four quick games</h2>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-black/45">01 — 04</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {GAME_CATALOG.map((game, index) => (
                <article key={game.id} className="group overflow-hidden rounded-xl border-[3px] border-black bg-white shadow-[5px_5px_0px_0px_#000] transition hover:-translate-y-1 hover:shadow-[7px_7px_0px_0px_#000]">
                  <div className={`${game.color} relative flex items-center justify-between overflow-hidden border-b-[3px] border-black px-5 py-4`}>
                    <img src={game.art} alt="" aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 h-[135%] w-[38%] -translate-y-1/2 object-contain opacity-30 mix-blend-multiply transition-all duration-300 group-hover:scale-105 group-hover:opacity-50" />
                    <div className="relative z-10 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-md border-[2px] border-black bg-white shadow-[2px_2px_0px_0px_#000]"><game.icon className="h-6 w-6" /></div>
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Game {String(index + 1).padStart(2, '0')}</span>
                        <h3 className="text-xl font-black uppercase italic tracking-tighter">{GAME_TITLES[game.id]}</h3>
                      </div>
                    </div>
                    <span className="relative z-10 rounded-sm border border-black/70 bg-white/70 px-1.5 py-0.5 text-[9px] font-black uppercase">1P / 2P</span>
                  </div>
                  <div className="p-5">
                    <p className="min-h-10 text-sm font-bold text-black/70">{game.description}</p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="rounded-sm border border-black bg-gray-100 px-2 py-1 text-[9px] font-black uppercase tracking-widest">{game.instructions}</span>
                      <button onClick={() => { setSetupGame(game.id); setSetupMode('multiplayer'); }} className="inline-flex min-h-11 items-center gap-2 rounded-md border-[3px] border-black bg-black px-4 text-xs font-black uppercase tracking-wider text-white shadow-[3px_3px_0px_0px_#00E5BC] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none">
                        <RotateCcw className="h-4 w-4" /> Play
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <PlayerRecords records={records} />
          <p className="flex items-center justify-center gap-2 text-center text-[9px] font-black uppercase tracking-widest text-black/40"><Sparkles className="h-3.5 w-3.5" /> All matches run locally in this browser. Records stay on this device.</p>

          {setupGame && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSetupGame(null); }}>
              <section role="dialog" aria-modal="true" aria-labelledby="game-setup-title" className="w-full max-w-xl rounded-xl border-[4px] border-black bg-white p-5 shadow-[8px_8px_0px_0px_#000] sm:p-7">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black/50">Before you play · {GAME_TITLES[setupGame]}</p>
                <h2 id="game-setup-title" className="mt-1 text-3xl font-black uppercase tracking-tighter">Choose your mode</h2>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {(['multiplayer', 'single'] as GameMode[]).map((mode) => (
                    <button key={mode} aria-pressed={setupMode === mode} onClick={() => setSetupMode(mode)} className={`min-h-14 rounded-md border-[3px] border-black px-3 text-sm font-black uppercase shadow-[3px_3px_0px_0px_#000] ${setupMode === mode ? 'bg-[#00E5BC]' : 'bg-white'}`}>
                      {mode === 'multiplayer' ? 'Multiplayer · 2P' : 'Single player · 1P'}
                    </button>
                  ))}
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {[0, ...(setupMode === 'multiplayer' ? [1] : [])].map((index) => (
                    <label key={index} className="block">
                      <span className="mb-1 block text-[10px] font-black uppercase tracking-widest">Player {index + 1}</span>
                      <input value={players[index]} onChange={(event) => savePlayerName(index, event.target.value)} maxLength={24} placeholder={`Player ${index + 1}`} className="h-12 w-full rounded-md border-[3px] border-black bg-white px-4 text-sm font-black uppercase outline-none focus:ring-2 focus:ring-[#00E5BC]" />
                    </label>
                  ))}
                </div>
                {setupMode === 'multiplayer' && <p className="mt-3 text-[10px] font-bold uppercase tracking-wide text-black/55">Same screen pass-and-play · defaults to Player 1 and Player 2</p>}
                <div className="mt-6 flex justify-end gap-3">
                  <button onClick={() => setSetupGame(null)} className="min-h-11 rounded-md border-[3px] border-black bg-white px-4 text-xs font-black uppercase">Cancel</button>
                  <button onClick={beginGame} className="min-h-11 rounded-md border-[3px] border-black bg-black px-5 text-xs font-black uppercase text-white shadow-[3px_3px_0px_0px_#00E5BC]">Start game</button>
                </div>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default GroupGames;
