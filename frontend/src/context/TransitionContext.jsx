import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const TransitionContext = createContext({
  phase: 'idle',
  navigateWithTransition: () => {},
});

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState('idle'); // 'idle' | 'leaving' | 'entering'
  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const navigateWithTransition = useCallback(
    (to) => {
      clearTimers();

      if (reducedMotion) {
        navigate(to);
        window.scrollTo({ top: 0, behavior: 'auto' });
        setPhase('idle');
        return;
      }

      setPhase('leaving');
      const leaveTimer = setTimeout(() => {
        navigate(to);
        window.scrollTo({ top: 0, behavior: 'instant' });
        setPhase('entering');

        const enterTimer = setTimeout(() => {
          setPhase('idle');
        }, 420);
        timersRef.current.push(enterTimer);
      }, 220);

      timersRef.current.push(leaveTimer);
    },
    [clearTimers, navigate, reducedMotion]
  );

  return (
    <TransitionContext.Provider value={{ phase, navigateWithTransition }}>
      {phase !== 'idle' && !reducedMotion && (
        <div className={`page-sweep ${phase}`} aria-hidden="true" />
      )}
      {children}
    </TransitionContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(TransitionContext);
}
