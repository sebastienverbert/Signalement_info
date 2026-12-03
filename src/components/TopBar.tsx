import { RotateCcw } from 'lucide-react';
import { AppView } from '../types';

interface TopBarProps {
  activeView: AppView;
  historyCount: number;
  onSelectView: (view: AppView) => void;
  onResetWizard: () => void;
}

export function TopBar({
  activeView,
  historyCount,
  onSelectView,
  onResetWizard,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 glass-nav border-b border-[#253746]/10">
      <div className="h-[3px] w-full bg-gradient-to-r from-[#253746] via-[#EDC16B] to-[#BA7200]" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-13 sm:h-14 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => onSelectView('wizard')}
          className="font-display text-sm sm:text-base font-bold tracking-tight text-[#253746] whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] rounded-md px-1 -ml-1"
        >
          EHTL Informatique
        </button>

        <nav
          aria-label="Navigation principale"
          className="flex items-center gap-5 sm:gap-8 text-xs sm:text-sm font-medium overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => onSelectView('wizard')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${
              activeView === 'wizard'
                ? 'border-[#BA7200] text-[#253746] font-semibold'
                : 'border-transparent text-[#6E6E73] hover:text-[#253746]'
            }`}
          >
            Signaler
          </button>
          <button
            type="button"
            onClick={() => onSelectView('history')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${
              activeView === 'history'
                ? 'border-[#BA7200] text-[#253746] font-semibold'
                : 'border-transparent text-[#6E6E73] hover:text-[#253746]'
            }`}
          >
            {historyCount > 0 ? `Mes envois (${historyCount})` : 'Mes envois'}
          </button>
          <button
            type="button"
            onClick={() => onSelectView('help')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${
              activeView === 'help'
                ? 'border-[#BA7200] text-[#253746] font-semibold'
                : 'border-transparent text-[#6E6E73] hover:text-[#253746]'
            }`}
          >
            Premiers réflexes
          </button>
        </nav>

        <div className="shrink-0 hidden sm:block">
          <button
            type="button"
            onClick={onResetWizard}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 min-h-[36px] rounded-full bg-[#253746] text-white text-xs font-semibold hover:bg-[#1C2B37] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#EDC16B]" aria-hidden="true" />
            <span>Nouveau</span>
          </button>
        </div>
      </div>
    </header>
  );
}
