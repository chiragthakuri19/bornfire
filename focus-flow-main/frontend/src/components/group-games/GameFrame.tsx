import type { ReactNode } from 'react';
import type { GameMode } from './types';

export function GameFrame({ title, description, players, mode, activePlayer, children }: {
  title: string;
  description: string;
  players: string[];
  mode: GameMode;
  activePlayer: number;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-3xl overflow-hidden rounded-xl border-[4px] border-black bg-white shadow-[8px_8px_0px_0px_#000]">
      <header className="border-b-[4px] border-black bg-[#FFDE00] p-5 sm:p-7">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">{mode === 'multiplayer' ? 'Pass-and-play · same screen' : 'Solo run · personal score'}</p>
        <h2 className="mt-1 text-3xl sm:text-4xl font-black uppercase italic tracking-tighter">{title}</h2>
        <p className="mt-2 text-sm font-bold">{description}</p>
      </header>

      <div className={`grid gap-3 p-4 sm:px-7 sm:pt-6 ${players.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {players.map((player, index) => (
          <div key={`${player}-${index}`} className={`rounded-lg border-[3px] border-black p-3 sm:p-4 transition-all ${activePlayer === index ? 'bg-[#00E5BC] shadow-[3px_3px_0px_0px_#000]' : 'bg-gray-50 opacity-65'}`}>
            <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Player {index + 1}{activePlayer === index ? ' · Your turn' : ''}</p>
            <p className="truncate text-base sm:text-lg font-black uppercase">{player}</p>
          </div>
        ))}
      </div>

      <div className="p-4 pt-2 sm:px-7 sm:pb-7">{children}</div>
    </section>
  );
}

export function TurnGate({ playerName, playerNumber, isHandoff, onStart }: {
  playerName: string;
  playerNumber: number;
  isHandoff: boolean;
  onStart: () => void;
}) {
  return (
    <div className="rounded-lg border-[3px] border-dashed border-black bg-[#FF89BB]/20 p-6 sm:p-8 text-center">
      <p className="text-xs font-black uppercase tracking-widest text-black/55">{isHandoff ? 'Pass the device' : `Player ${playerNumber + 1} starts`}</p>
      <h3 className="mt-2 text-2xl sm:text-3xl font-black uppercase">{isHandoff ? `Ready, ${playerName}?` : `You’re up, ${playerName}`}</h3>
      <p className="mt-2 text-sm font-bold text-black/65">{isHandoff ? 'Hand the screen over, then start your turn.' : 'Take your turn on this screen. Your scores are saved after the round.'}</p>
      <button onClick={onStart} className="mt-6 min-h-12 rounded-md border-[3px] border-black bg-[#00E5BC] px-6 py-3 font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none">
        Start {playerName}’s turn
      </button>
    </div>
  );
}

