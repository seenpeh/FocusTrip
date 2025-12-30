import { useMemo, useRef, useState } from 'react';

const RADIUS = 140;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const HOLD_DURATION_MS = 800;

const formatTime = (value) => {
  const minutes = Math.floor(value / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (value % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
};

export default function TimerCircle({
  mode,
  seconds,
  isRunning,
  focusTarget,
  breakDuration,
  onTap,
  onHold,
  isDimmed,
}) {
  const holdTimeout = useRef();
  const hasHeld = useRef(false);
  const [isPressing, setIsPressing] = useState(false);

  const percent = useMemo(() => {
    if (mode === 'focus') {
      if (!focusTarget) return 0;
      const wrapped = seconds % focusTarget;
      return Math.min(1, wrapped / focusTarget || 0);
    }

    if (!breakDuration) return 0;
    return Math.min(1, seconds / breakDuration || 0);
  }, [mode, seconds, focusTarget, breakDuration]);

  const offset = useMemo(
    () => CIRCUMFERENCE - percent * CIRCUMFERENCE,
    [percent],
  );

  const displayText = useMemo(() => {
    if (mode === 'focus' && seconds === 0 && !isRunning) return 'Focus';
    return formatTime(seconds);
  }, [mode, seconds, isRunning]);

  const strokeColor = mode === 'focus' ? '#3b82f6' : '#10b981';

  const clearHoldTimer = () => {
    if (holdTimeout.current) {
      clearTimeout(holdTimeout.current);
      holdTimeout.current = undefined;
    }
  };

  const handlePointerDown = (event) => {
    event.preventDefault();
    hasHeld.current = false;
    setIsPressing(true);
    clearHoldTimer();

    holdTimeout.current = window.setTimeout(() => {
      hasHeld.current = true;
      onHold();
    }, HOLD_DURATION_MS);
  };

  const handlePointerUp = (event) => {
    event.preventDefault();
    clearHoldTimer();
    setIsPressing(false);

    if (!hasHeld.current) {
      onTap();
    }
    hasHeld.current = false;
  };

  const handlePointerLeave = () => {
    clearHoldTimer();
    setIsPressing(false);
    hasHeld.current = false;
  };

  return (
    <button
      type="button"
      aria-label="Timer control"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className={`timer-container relative ${isPressing ? 'holding' : ''} ${
        isDimmed ? 'opacity-60' : 'opacity-100'
      }`}
    >
      <svg width="300" height="300" aria-hidden="true">
        <circle
          cx="150"
          cy="150"
          r={RADIUS}
          stroke="currentColor"
          strokeWidth="4"
          fill="transparent"
          className="opacity-10"
        />
        <circle
          cx="150"
          cy="150"
          r={RADIUS}
          stroke={strokeColor}
          strokeWidth="6"
          fill="transparent"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="text-7xl font-light tracking-tighter transition-all duration-300" data-testid="timer-display">
          {displayText}
        </div>
      </div>
    </button>
  );
}
