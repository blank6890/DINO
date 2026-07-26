import { useOrigamiStore } from '../../store/useOrigamiStore.js';

function ChevronLeft() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path fillRule="evenodd" d="M15.53 4.47a.75.75 0 010 1.06L9.06 12l6.47 6.47a.75.75 0 11-1.06 1.06l-7-7a.75.75 0 010-1.06l7-7a.75.75 0 011.06 0z" clipRule="evenodd" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path fillRule="evenodd" d="M8.47 4.47a.75.75 0 011.06 0l7 7a.75.75 0 010 1.06l-7 7a.75.75 0 11-1.06-1.06L14.94 12 8.47 5.53a.75.75 0 010-1.06z" clipRule="evenodd" />
    </svg>
  );
}

/** Previous / Next fold navigation. */
export function NavButtons() {
  const currentStep = useOrigamiStore((s) => s.currentStep);
  const model = useOrigamiStore((s) => s.model);
  const isPlaying = useOrigamiStore((s) => s.isPlaying);
  const nextStep = useOrigamiStore((s) => s.nextStep);
  const previousStep = useOrigamiStore((s) => s.previousStep);

  const atStart = currentStep === 0;
  const atEnd = currentStep >= model.steps.length - 1;

  return (
    <div className="flex gap-3">
      <button
        type="button"
        disabled={atStart || isPlaying}
        onClick={previousStep}
        className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors duration-200 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft />
        Previous
      </button>
      <button
        type="button"
        disabled={atEnd || isPlaying}
        onClick={nextStep}
        className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
        <ChevronRight />
      </button>
    </div>
  );
}
