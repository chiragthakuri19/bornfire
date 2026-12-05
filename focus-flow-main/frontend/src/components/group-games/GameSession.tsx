import { useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import { MemoryMatch } from './MemoryMatch';
import { QuickMath } from './QuickMath';
import { ReactionDuel } from './ReactionDuel';
import { WordScramble } from './WordScramble';
import { GAME_TITLES, type GameCompletion, type GameId, type GameMode } from './types';

export function GameSession({ gameId, players, mode, onSave, onBack }: {
  gameId: GameId;
  players: string[];
  mode: GameMode;
  onSave: (gameId: GameId, completion: GameCompletion) => void;
  onBack: () => void;
}) {
  const saveCompletion = useCallback((completion: GameCompletion) => {
    onSave(gameId, completion);
  }, [gameId, onSave]);

  const Game = {
    'math-sprint': QuickMath,
    'memory-match': MemoryMatch,
    'word-scramble': WordScramble,
    'reaction-duel': ReactionDuel,
  }[gameId];

  return (
    <div className="space-y-5">
      <button onClick={onBack} className="inline-flex min-h-10 items-center gap-2 rounded-md border-[2px] border-black bg-white px-4 py-2 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none">
        <ArrowLeft className="h-4 w-4" /> Back to games
      </button>
      <Game players={players} mode={mode} onComplete={saveCompletion} onBack={onBack} key={`${gameId}-${mode}`} />
      <p className="text-center text-[10px] font-black uppercase tracking-widest text-black/45">{GAME_TITLES[gameId]} · {mode === 'single' ? 'solo run' : 'local multiplayer'} · scores saved on this device</p>
    </div>
  );
}

