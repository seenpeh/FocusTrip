import { useEffect, useState } from 'react';

const parseMinutes = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return fallback;
  return parsed;
};

export default function SessionForm({ focusMinutes, breakMinutes, onUpdate }) {
  const [formValues, setFormValues] = useState({ focusMinutes, breakMinutes });

  useEffect(() => {
    setFormValues({ focusMinutes, breakMinutes });
  }, [focusMinutes, breakMinutes]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const focus = parseMinutes(formValues.focusMinutes, focusMinutes);
    const rest = parseMinutes(formValues.breakMinutes, breakMinutes);
    onUpdate({ focusMinutes: focus, breakMinutes: rest });
  };

  return (
    <form
      className="bg-white/5 border border-white/10 rounded-2xl p-4 w-full max-w-xs backdrop-blur-sm shadow-xl"
      onSubmit={handleSubmit}
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold tracking-wide uppercase opacity-60">Session Form</h2>
        <span className="text-[10px] uppercase opacity-40">Adjust lengths</span>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <label className="text-xs uppercase tracking-widest opacity-60 space-y-1">
          <span className="block">Focus (min)</span>
          <input
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            name="focusMinutes"
            type="number"
            min="1"
            value={formValues.focusMinutes}
            onChange={handleChange}
          />
        </label>
        <label className="text-xs uppercase tracking-widest opacity-60 space-y-1">
          <span className="block">Break (min)</span>
          <input
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            name="breakMinutes"
            type="number"
            min="1"
            value={formValues.breakMinutes}
            onChange={handleChange}
          />
        </label>
      </div>
      <button
        type="submit"
        className="w-full bg-white text-slate-900 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider active:scale-95 transition-transform"
      >
        Update Timer
      </button>
      <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
        Save your preferred focus and break durations. Updating the form resets the current session so you can start with the latest lengths.
      </p>
    </form>
  );
}
