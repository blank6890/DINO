import { useOrigamiStore } from '../../store/useOrigamiStore.js';

function PlayIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 01.75-.75H9a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25zm7.5 0a.75.75 0 01.75-.75h1.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75h-1.5a.75.75 0 01-.75-.75V5.25z" clipRule="evenodd" />
    </svg>
  );
}

/**
 * Play/Pause + scrub slider for the CURRENT fold transition only.
 * Disabled at step 0 (no prior fold to replay).
 */
export function ScrubSlider() {
  const currentStep = useOrigamiStore((s) => s.currentStep);
  const transitionProgress = useOrigamiStore((s) => s.transitionProgress);
  const isPlaying = useOrigamiStore((s) => s.isPlaying);
  const playbackMode = useOrigamiStore((s) => s.playbackMode);
  const setTransitionProgress = useOrigamiStore((s) => s.setTransitionProgress);
  const togglePlay = useOrigamiStore((s) => s.togglePlay);
  const startScrub = useOrigamiStore((s) => s.startScrub);
  const endScrub = useOrigamiStore((s) => s.endScrub);

  const disabled = currentStep === 0;
  const displayProgress = disabled ? 0 : transitionProgress;

  const handleScrub = (e) => {
    if (disabled) return;
    setTransitionProgress(parseFloat(e.target.value));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause fold animation' : 'Play fold animation'}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent text-white transition-colors duration-200 hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={displayProgress}
          disabled={disabled}
          onChange={handleScrub}
          onPointerDown={startScrub}
          onPointerUp={endScrub}
          className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-gray-200 accent-accent disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Scrub current fold transition"
        />

        <span className="w-10 text-right text-xs tabular-nums text-muted">
          {Math.round(displayProgress * 100)}%
        </span>
      </div>
      <p className="text-xs text-muted">
        {disabled
          ? 'Advance to step 2 to scrub the first fold.'
          : 'Scrub the current fold transition — not the full sequence.'}
      </p>
    </div>
  );
}
