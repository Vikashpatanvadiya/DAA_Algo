import { motion } from 'framer-motion';

export default function PlaybackControls({
  stepIndex,
  totalSteps,
  isPlaying,
  onPrev,
  onNext,
  onPlayPause,
  onReset,
  onSpeedChange,
  speed,
}) {
  const canPrev = stepIndex > 0;
  const canNext = stepIndex < totalSteps - 1;

  return (
    <div className="playback-controls">
      <div className="playback-buttons">
        <button
          type="button"
          className="btn btn-icon"
          onClick={onReset}
          title="Reset to start"
        >
          ↺
        </button>
        <button
          type="button"
          className="btn btn-icon"
          onClick={onPrev}
          disabled={!canPrev}
          title="Previous step"
        >
          ←
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onPlayPause}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          type="button"
          className="btn btn-icon"
          onClick={onNext}
          disabled={!canNext}
          title="Next step"
        >
          →
        </button>
      </div>
      <div className="playback-meta">
        <span className="step-counter">
          Step {stepIndex + 1} of {totalSteps}
        </span>
        <label className="speed-control">
          <span>Speed</span>
          <select value={speed} onChange={(e) => onSpeedChange(Number(e.target.value))}>
            {[0.5, 1, 1.5, 2, 3].map((s) => (
              <option key={s} value={s}>{s}×</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
