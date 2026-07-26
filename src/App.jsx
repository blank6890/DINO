import { OrigamiCanvas } from './components/scene/OrigamiCanvas.jsx';
import { ProgressBar } from './components/ui/ProgressBar.jsx';
import { StepList } from './components/ui/StepList.jsx';
import { NavButtons } from './components/ui/NavButtons.jsx';
import { ScrubSlider } from './components/ui/ScrubSlider.jsx';
import { useOrigamiStore } from './store/useOrigamiStore.js';

export default function App() {
  const model = useOrigamiStore((s) => s.model);

  return (
    <div className="flex h-full flex-col lg:flex-row">
      {/* 3D viewport */}
      <main className="relative min-h-[50vh] flex-1 lg:min-h-full">
        <OrigamiCanvas />

        {/* Floating hint */}
        <div className="pointer-events-none absolute left-4 top-4 rounded-lg bg-surface/80 px-3 py-2 text-xs text-muted shadow-sm backdrop-blur-sm">
          Drag to rotate · Scroll to zoom
        </div>
      </main>

      {/* Control panel */}
      <aside className="flex w-full flex-col gap-5 border-t border-gray-200 bg-surface p-5 lg:w-96 lg:border-l lg:border-t-0 lg:overflow-y-auto">
        <header>
          <h1 className="font-display text-2xl font-bold text-primary">{model.name}</h1>
          <p className="mt-1 text-sm text-muted">{model.description}</p>
        </header>

        <ProgressBar />
        <StepList />
        <NavButtons />
        <ScrubSlider />
      </aside>
    </div>
  );
}
