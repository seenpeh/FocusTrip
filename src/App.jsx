import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DistractionModal from './components/DistractionModal.jsx';
import SessionForm from './components/SessionForm.jsx';
import TimerCircle from './components/TimerCircle.jsx';
import Toast from './components/Toast.jsx';

const toastMessages = [
  'Got it, keep focusing',
  'Recorded the distraction',
  'Distraction logged. Stay present.',
  'Stay strong, refocus now.',
  'Captured. Back to work.',
];

const formatTime = (value) => {
  const minutes = Math.floor(value / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (value % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
};

const getInstruction = (mode, isRunning) => {
  if (mode === 'focus') {
    return isRunning
      ? 'Tap to record distraction • Hold for mode'
      : 'Tap to start • Hold to switch mode';
  }

  return isRunning
    ? 'Tap to pause • Hold to switch mode'
    : 'Tap to resume • Hold to switch mode';
};

export default function App() {
  const [mode, setMode] = useState('focus');
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [distractions, setDistractions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isDimmed, setIsDimmed] = useState(false);
  const [durations, setDurations] = useState({ focusMinutes: 25, breakMinutes: 5 });

  const intervalRef = useRef();
  const breakTimeoutRef = useRef();
  const bellRef = useRef(null);

  const focusTarget = useMemo(() => durations.focusMinutes * 60, [durations]);
  const breakDuration = useMemo(() => durations.breakMinutes * 60, [durations]);

  const switchMode = useCallback(
    (targetMode) => {
      const nextMode = targetMode ?? (mode === 'focus' ? 'break' : 'focus');
      setIsRunning(nextMode === 'break');
      setMode(nextMode);
      setShowModal(false);

      if (nextMode === 'focus') {
        setSeconds(0);
        setDistractions([]);
      } else {
        setSeconds(breakDuration);
      }
    },
    [mode, breakDuration],
  );

  const startTimer = useCallback(() => {
    if (isRunning) return;
    if (mode === 'break' && seconds === 0) {
      setSeconds(breakDuration);
    }
    setIsRunning(true);
  }, [isRunning, mode, seconds, breakDuration]);

  const pauseTimer = useCallback(() => {
    setIsRunning(false);
  }, []);

  const showToast = useCallback(() => {
    const randomMsg = toastMessages[Math.floor(Math.random() * toastMessages.length)];
    setToastMessage(randomMsg);
  }, []);

  const recordDistraction = useCallback(() => {
    const stamp = formatTime(seconds);
    setDistractions((prev) => [...prev, stamp]);
    setIsDimmed(true);
    showToast();
    window.setTimeout(() => setIsDimmed(false), 120);
  }, [seconds, showToast]);

  const handleTap = useCallback(() => {
    if (isRunning) {
      if (mode === 'focus') {
        recordDistraction();
      } else {
        pauseTimer();
      }
    } else {
      startTimer();
    }
  }, [isRunning, mode, recordDistraction, pauseTimer, startTimer]);

  const handleDurationsUpdate = useCallback(
    ({ focusMinutes, breakMinutes }) => {
      setDurations({ focusMinutes, breakMinutes });
      setIsRunning(false);
      setDistractions([]);
      setSeconds(mode === 'focus' ? 0 : breakMinutes * 60);
    },
    [mode],
  );

  useEffect(() => {
    document.body.style.backgroundColor = mode === 'focus' ? '#0f172a' : '#064e3b';
    return () => {
      document.body.style.backgroundColor = '';
    };
  }, [mode]);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      intervalRef.current = undefined;
      return () => {};
    }

    intervalRef.current = window.setInterval(() => {
      setSeconds((current) => (mode === 'focus' ? current + 1 : Math.max(0, current - 1)));
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode]);

  useEffect(() => {
    if (mode === 'break' && isRunning && seconds === 0) {
      setIsRunning(false);
      if (bellRef.current) {
        bellRef.current.currentTime = 0;
        bellRef.current.play().catch(() => {});
      }

      breakTimeoutRef.current = window.setTimeout(() => {
        switchMode('focus');
      }, 2000);
    }

    return () => {
      if (breakTimeoutRef.current) {
        clearTimeout(breakTimeoutRef.current);
      }
    };
  }, [mode, isRunning, seconds, switchMode]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timeout = window.setTimeout(() => setToastMessage(''), 2500);
    return () => clearTimeout(timeout);
  }, [toastMessage]);

  useEffect(() => {
    const label = mode === 'focus' && seconds === 0 && !isRunning ? 'Focus' : formatTime(seconds);
    document.title = `${label} - ${mode}`;
  }, [mode, seconds, isRunning]);

  const instruction = getInstruction(mode, isRunning);
  const modeLabel = mode === 'focus' ? 'Focus Session' : 'Short Break';
  const canShowDistractionButton = mode === 'break' && distractions.length > 0;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-slate-100 relative overflow-hidden px-6 py-12">
      <div className="absolute top-16 text-xs uppercase tracking-[0.4em] font-semibold opacity-40 text-center w-full">
        {modeLabel}
      </div>

      <TimerCircle
        mode={mode}
        seconds={seconds}
        isRunning={isRunning}
        focusTarget={focusTarget}
        breakDuration={breakDuration}
        onTap={handleTap}
        onHold={switchMode}
        isDimmed={isDimmed}
      />

      <div className="absolute w-full flex justify-center" style={{ top: '75%' }}>
        {canShowDistractionButton && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 px-6 py-2.5 rounded-full text-[10px] uppercase tracking-widest transition-all shadow-xl"
          >
            Distraction Summary
          </button>
        )}
      </div>

      <Toast message={toastMessage} />

      <footer className="absolute bottom-12 text-center px-8 w-full">
        <p className="text-slate-400 text-[10px] tracking-widest uppercase hint-text">{instruction}</p>
      </footer>

      <DistractionModal
        open={showModal}
        distractions={distractions}
        onClose={() => setShowModal(false)}
      />

      <audio
        ref={bellRef}
        src="https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3"
        preload="auto"
      />

      <div className="fixed bottom-6 left-6 right-6 sm:right-auto sm:w-80">
        <SessionForm
          focusMinutes={durations.focusMinutes}
          breakMinutes={durations.breakMinutes}
          onUpdate={handleDurationsUpdate}
        />
      </div>
    </div>
  );
}
