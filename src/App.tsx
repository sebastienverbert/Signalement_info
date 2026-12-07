import { useEffect, useMemo, useState } from 'react';
import { HistoryView } from './components/HistoryView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { QuickHelpView } from './components/QuickHelpView';
import { TopBar } from './components/TopBar';
import { WizardView } from './components/WizardView';
import { SUPPORT_EMAIL } from './data/catalog';
import { AppView, RecentPlace, ReportPhoto, ReportState, SavedReportRecord } from './types';
import {
  clearReportHistory,
  createInitialReportState,
  createInitialStateFromQuery,
  getWizardSteps,
  loadRecentPlaces,
  loadReportHistory,
  saveRecentPlace,
  saveReportToHistory,
} from './utils/report';

export default function App() {
  const initial = useMemo(() => createInitialStateFromQuery(), []);

  const [activeView, setActiveView] = useState<AppView>('wizard');
  const [reportState, setReportState] = useState<ReportState>(initial.state);
  const [photo, setPhoto] = useState<ReportPhoto | null>(null);
  const [stepIndex, setStepIndex] = useState<number>(initial.stepIndex);
  const [history, setHistory] = useState<SavedReportRecord[]>(() =>
    loadReportHistory()
  );
  const [recentPlaces, setRecentPlaces] = useState<RecentPlace[]>(() =>
    loadRecentPlaces()
  );

  const steps = useMemo(() => getWizardSteps(reportState), [reportState]);
  const safeStepIndex = Math.min(stepIndex, Math.max(0, steps.length - 1));

  useEffect(() => {
    return () => {
      if (photo?.previewUrl) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    };
  }, [photo]);

  const handlePhotoChange = (nextPhoto: ReportPhoto | null) => {
    if (photo?.previewUrl && photo.previewUrl !== nextPhoto?.previewUrl) {
      URL.revokeObjectURL(photo.previewUrl);
    }
    setPhoto(nextPhoto);
  };

  const handleResetWizard = () => {
    handlePhotoChange(null);
    setReportState(createInitialReportState());
    setStepIndex(0);
    setActiveView('wizard');
  };

  const handleRecordSaved = (record: SavedReportRecord) => {
    const updated = saveReportToHistory(record);
    setHistory(updated);
    const updatedPlaces = saveRecentPlace(
      record.stateSnapshot.lieu,
      record.stateSnapshot.salle
    );
    setRecentPlaces(updatedPlaces);
  };

  const handleReuseReport = (snapshot: ReportState) => {
    handlePhotoChange(null);
    const cloned: ReportState = {
      ...snapshot,
      essais: [...snapshot.essais],
      photoName: null,
    };
    const nextSteps = getWizardSteps(cloned);
    setReportState(cloned);
    setStepIndex(Math.max(0, nextSteps.length - 1));
    setActiveView('wizard');
  };

  const handleClearHistory = () => {
    clearReportHistory();
    setHistory([]);
  };

  const handleTestQueryPrefill = (queryString: string) => {
    handlePhotoChange(null);
    const parsed = createInitialStateFromQuery(queryString);
    setReportState(parsed.state);
    setStepIndex(parsed.stepIndex);
    setActiveView('wizard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1] bg-[radial-gradient(ellipse_at_top,_rgba(237,193,107,0.16),_transparent_58%)] text-[#1D1D1F]">
      <TopBar
        activeView={activeView}
        historyCount={history.length}
        onSelectView={setActiveView}
        onResetWizard={handleResetWizard}
      />

      <main className="flex-1">
        {activeView === 'wizard' && (
          <WizardView
            state={reportState}
            photo={photo}
            recentPlaces={recentPlaces}
            steps={steps}
            stepIndex={safeStepIndex}
            onUpdateState={setReportState}
            onPhotoChange={handlePhotoChange}
            onGoToStep={setStepIndex}
            onReset={handleResetWizard}
            onRecordSaved={handleRecordSaved}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            records={history}
            onReuseReport={handleReuseReport}
            onClearHistory={handleClearHistory}
            onStartNew={handleResetWizard}
          />
        )}

        {activeView === 'help' && (
          <QuickHelpView
            onStartReport={() => setActiveView('wizard')}
            onTestQueryPrefill={handleTestQueryPrefill}
          />
        )}
      </main>

      <OfflineIndicator />

      <footer className="border-t border-black/[0.06] bg-white/45 backdrop-blur-md py-4 px-4 sm:px-6 text-xs text-[#6E6E73]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>EHTL · Signalement matériel &amp; support informatique</span>
          <div className="flex flex-wrap items-center gap-4">
            <PWAInstallButton />
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-semibold text-[#253746] hover:text-[#BA7200] transition-colors"
            >
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
