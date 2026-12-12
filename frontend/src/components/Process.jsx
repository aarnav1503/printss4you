import { PROCESS_STEPS } from '../data/printData';

const STEP_ICONS = {
  'STEP 1': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.4" />
    </svg>
  ),
  'STEP 2': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19l7-7 3 3-7 7-3-3z" />
      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
      <path d="M2 2l7.586 7.586" />
      <circle cx="11" cy="11" r="2" />
    </svg>
  ),
  'STEP 3': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 6 3 18 3 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="7" rx="1" />
      <circle cx="17.5" cy="12" r="0.8" fill="currentColor" />
    </svg>
  ),
  'STEP 4': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16.5 9.4l-9-5.19" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
};

export default function Process({ stepWrapRef, stepProgress }) {
  return (
    <section className="steps" id="process">
      <div className="wrap">
        <div className="rv">
          <span className="eyebrow">How it works</span>
          <h2 style={{ marginTop: '12px', maxWidth: '16ch' }}>
            From idea to doorstep in four steps.
          </h2>
        </div>
        <div className="step-wrap" id="stepwrap" ref={stepWrapRef} style={{ '--sp': stepProgress }}>
          <div className="step-line">
            <i></i>
          </div>
          <div className="step-grid">
            {PROCESS_STEPS.map((step, idx) => {
              const isOn = stepProgress > idx / PROCESS_STEPS.length + 0.05;
              return (
                <div
                  key={step.label}
                  className={`step rv${isOn ? ' on' : ''}`}
                  style={step.delay ? { '--d': step.delay } : undefined}
                >
                  <div className="dot">{STEP_ICONS[step.label] ?? step.icon}</div>
                  <small>{step.label}</small>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
