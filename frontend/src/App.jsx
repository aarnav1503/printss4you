import { useCallback, useEffect, useRef, useState } from 'react';
import { SvgDefs } from './components/SvgDefs';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Ribbon from './components/Ribbon';
import Services from './components/Services';
import WhyUs from './components/WhyUs';
import Process from './components/Process';
import OurWork from './components/OurWork';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

function clamp(v) {
  return Math.max(0, Math.min(1, v));
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [stuck, setStuck] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [truckProgress, setTruckProgress] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState('');

  const routeRef = useRef(null);
  const stepWrapRef = useRef(null);
  const contactRef = useRef(null);
  const nameInputRef = useRef(null);
  const focusTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.rv'));
    const markRevealed = (el) => {
      el.classList.add('in');
      el.setAttribute('data-rv', 'in');
    };

    if (!('IntersectionObserver' in window)) {
      elements.forEach(markRevealed);
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            markRevealed(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const updateOnScroll = () => {
      const h = document.documentElement;
      const scrollTop = window.scrollY || h.scrollTop || 0;
      const max = h.scrollHeight - h.clientHeight;
      setScrollProgress(max > 0 ? scrollTop / max : 0);
      setStuck(scrollTop > 10);

      const vh = window.innerHeight;
      if (routeRef.current) {
        const r = routeRef.current.getBoundingClientRect();
        setTruckProgress(clamp((vh * 0.95 - r.top) / (vh * 0.7)));
      }
      if (stepWrapRef.current) {
        const s = stepWrapRef.current.getBoundingClientRect();
        setStepProgress(clamp((vh * 0.8 - s.top) / (s.height + vh * 0.2)));
      }
    };

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          updateOnScroll();
          ticking = false;
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll);
    updateOnScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateOnScroll);
    };
  }, []);

  const handlePickProduct = useCallback(
    (product) => {
      setSelectedProduct(product);
      contactRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      focusTimerRef.current = setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 600);
    },
    [reducedMotion]
  );

  return (
    <>
      <div
        className="progress"
        id="progress"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />
      <SvgDefs />
      <Navbar stuck={stuck} />
      <main id="top">
        <Hero reducedMotion={reducedMotion} />
        <Ribbon />
        <Services onPickProduct={handlePickProduct} reducedMotion={reducedMotion} />
        <WhyUs routeRef={routeRef} truckProgress={truckProgress} />
        <Process stepWrapRef={stepWrapRef} stepProgress={stepProgress} />
        <OurWork />
        <Contact
          contactRef={contactRef}
          nameInputRef={nameInputRef}
          selectedProduct={selectedProduct}
          onProductChange={setSelectedProduct}
        />
      </main>
      <Footer />
    </>
  );
}
