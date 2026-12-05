import { Trophy } from 'lucide-react';
import type { GameCompletion } from './types';

export function GameOver({ completion, onBack }: { completion: GameCompletion; onBack: () => void }) {
  return (
    <div className="mx-auto w-full max-w-2xl bg-white border-[4px] border-black rounded-xl p-6 sm:p-10 text-center shadow-[8px_8px_0px_0px_#000]">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-lg border-[3px] border-black bg-[#FFDE00] shadow-[3px_3px_0px_0px_#000]">
        <Trophy className="h-8 w-8" />
      </div>
      <p className="text-xs font-black uppercase tracking-[0.2em] text-black/55">Round complete</p>
      <h2 className="mt-1 text-3xl sm:text-4xl font-black uppercase tracking-tighter">
        {completion.mode === 'single'
          ? `${completion.players[0]?.name || 'Player 1'}, run complete!`
          : completion.winnerName ? `${completion.winnerName} wins!` : 'It’s a tie!'}
      </h2>
      {completion.mode === 'single' && <p className="mt-2 text-xs font-black uppercase tracking-widest text-black/50">Your personal score has been saved</p>}

      <div className={`mt-7 grid gap-3 text-left ${completion.players.length === 1 ? 'grid-cols-1 max-w-sm mx-auto' : 'grid-cols-2'}`}>
        {completion.players.map((player, index) => (
          <div key={`${player.name}-${index}`} className={`rounded-lg border-[3px] border-black p-4 ${index === 0 ? 'bg-[#00E5BC]' : 'bg-[#FF89BB]'}`}>
            <p className="truncate text-sm font-black uppercase">{player.name}</p>
            <p className="mt-2 text-2xl font-black">{player.scoreLabel}</p>
          </div>
        ))}
      </div>

      <button onClick={onBack} className="mt-8 min-h-12 rounded-md border-[3px] border-black bg-black px-6 py-3 font-black uppercase tracking-wider text-white shadow-[4px_4px_0px_0px_#00E5BC] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none">
        Back to games
      </button>
    </div>
  );
}

