import { useOrigamiStore } from '../../store/useOrigamiStore.js';

/** "Step 3 of 6" progress label with visual bar. */
export function ProgressBar() {
  const model = useOrigamiStore((s) => s.model);
  const currentStep = useOrigamiStore((s) => s.currentStep);
  const total = model.steps.length;
  const pct = ((currentStep + 1) / total) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-display font-semibold text-primary">
          Step {currentStep + 1} of {total}
        </span>
        <span className="text-muted">{model.steps[currentStep].name}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-accent transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
