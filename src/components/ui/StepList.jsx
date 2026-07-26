import { useOrigamiStore } from '../../store/useOrigamiStore.js';

/** Clickable step list — only visited steps are jumpable. */
export function StepList() {
  const model = useOrigamiStore((s) => s.model);
  const currentStep = useOrigamiStore((s) => s.currentStep);
  const maxVisitedStep = useOrigamiStore((s) => s.maxVisitedStep);
  const goToStep = useOrigamiStore((s) => s.goToStep);

  return (
    <ol className="space-y-1">
      {model.steps.map((step, index) => {
        const isActive = index === currentStep;
        const isVisited = index <= maxVisitedStep;
        const isLocked = index > maxVisitedStep;

        return (
          <li key={step.id}>
            <button
              type="button"
              disabled={isLocked}
              onClick={() => goToStep(index)}
              className={[
                'flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-200',
                isActive
                  ? 'bg-accent/15 font-semibold text-primary'
                  : isVisited
                    ? 'cursor-pointer text-secondary hover:bg-gray-100'
                    : 'cursor-not-allowed text-gray-300',
              ].join(' ')}
            >
              <span
                className={[
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  isActive
                    ? 'bg-accent text-white'
                    : isVisited
                      ? 'bg-gray-200 text-secondary'
                      : 'bg-gray-100 text-gray-300',
                ].join(' ')}
              >
                {index + 1}
              </span>
              <span>
                <span className="block font-display">{step.name}</span>
                {isActive && (
                  <span className="mt-0.5 block text-xs text-muted">{step.instruction}</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
