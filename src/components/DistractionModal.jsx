export default function DistractionModal({ open, distractions, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Distraction log"
    >
      <div className="bg-slate-900 border border-white/10 w-full max-w-xs rounded-2xl p-6 shadow-2xl">
        <h3 className="text-xs font-semibold uppercase tracking-widest opacity-40 mb-6 text-center">
          Distraction Log
        </h3>
        <div id="distraction-list" className="max-h-48 overflow-y-auto space-y-3 mb-6 pr-2 text-sm font-mono opacity-80">
          {distractions.length > 0 ? (
            distractions.map((value, index) => (
              <div
                className="flex justify-between border-b border-white/5 pb-2"
                key={`${value}-${index.toString()}`}
              >
                <span className="opacity-40">#{index + 1}</span>
                <span className="font-bold">{value}</span>
              </div>
            ))
          ) : (
            <div className="opacity-30 text-center py-8 italic text-xs">No distractions recorded.</div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full bg-white text-slate-900 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider active:scale-95 transition-transform"
        >
          Continue Break
        </button>
      </div>
    </div>
  );
}
