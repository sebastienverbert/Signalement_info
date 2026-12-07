import { useState } from 'react';
import { Copy, Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { copyTextToClipboard } from '../utils/report';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const handleCopyAppUrl = async () => {
    const ok = await copyTextToClipboard(window.location.origin);
    if (ok) {
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2400);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[34px] rounded-full border border-[#253746]/20 bg-white/85 text-xs font-semibold text-[#253746] hover:bg-[#EDC16B]/30 hover:border-[#BA7200] transition-colors whitespace-nowrap shrink-0"
      >
        {isIOS ? (
          <Smartphone className="w-3.5 h-3.5 text-[#BA7200]" aria-hidden="true" />
        ) : (
          <Download className="w-3.5 h-3.5 text-[#BA7200]" aria-hidden="true" />
        )}
        <span>
          {isInstallable
            ? "Installer l'app"
            : "Ajouter à l'écran d'accueil"}
        </span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#253746]/40 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-3xl glass-panel border border-black/10 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h3
                id="pwa-install-title"
                className="font-display text-lg font-bold text-[#253746]"
              >
                Installer « Signaler » sur votre appareil
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#6E6E73] hover:text-[#253746] hover:bg-black/5"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-[#1D1D1F] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-code text-xs font-bold text-[#BA7200] mt-0.5">
                    01.
                  </span>
                  <span>
                    Ouvrez l&apos;application directement dans Safari (hors aperçu intégré), puis touchez{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#253746]">
                      Partager <Share className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-code text-xs font-bold text-[#BA7200] mt-0.5">
                    02.
                  </span>
                  <span>
                    Choisissez <strong>Sur l&apos;écran d&apos;accueil</strong> puis{' '}
                    <strong>Ajouter</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-sm text-[#1D1D1F] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-code text-xs font-bold text-[#BA7200] mt-0.5">
                    01.
                  </span>
                  <span>
                    Ouvrez l&apos;URL de l&apos;application dans un onglet autonome (hors fenêtre d&apos;aperçu) sur Chrome, Edge ou Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-code text-xs font-bold text-[#BA7200] mt-0.5">
                    02.
                  </span>
                  <span>
                    Cliquez sur l&apos;icône <strong>Installer</strong> dans la barre d&apos;adresse (ou <em>Partager → Sur l&apos;écran d&apos;accueil</em> sur iPad/iPhone).
                  </span>
                </li>
              </ol>
            )}

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopyAppUrl}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full border border-[#253746]/20 bg-white text-sm font-semibold text-[#253746] hover:bg-[#EDC16B]/25 transition-colors whitespace-nowrap"
              >
                <Copy className="w-4 h-4 text-[#BA7200]" aria-hidden="true" />
                <span>{copiedUrl ? 'Lien copié' : "Copier le lien de l'app"}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-5 py-2.5 min-h-[44px] rounded-full bg-[#253746] text-white text-sm font-semibold hover:bg-[#1C2B37] transition-colors whitespace-nowrap"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-40 inline-flex items-center gap-2.5 rounded-2xl bg-[#253746] text-white px-4 py-2.5 text-xs sm:text-sm font-medium shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-[#EDC16B] shrink-0" aria-hidden="true" />
      <span>
        Hors ligne : vous pouvez préparer votre signalement et le copier en attendant le réseau.
      </span>
    </div>
  );
}
