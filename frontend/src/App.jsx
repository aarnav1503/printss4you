import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { SvgDefs } from './components/SvgDefs';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Ribbon from './components/Ribbon';
import Services from './components/Services';
import TemplateShowcase from './components/TemplateShowcase';
import WhyUs from './components/WhyUs';
import Process from './components/Process';
import OurWork from './components/OurWork';
import Contact from './components/Contact';
import Footer from './components/Footer';
import TrackOrderPage from './pages/TrackOrderPage';
import { StorefrontProvider } from './context/StorefrontContext';
import { TransitionProvider, usePageTransition } from './context/TransitionContext';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

const AdminPage = lazy(() => import('./admin/AdminPage'));
const BookNow = lazy(() => import('./components/BookNow'));

function clamp(v) {
  return Math.max(0, Math.min(1, v));
}

function StorefrontPage() {
  const reducedMotion = usePrefersReducedMotion();
  const { phase } = usePageTransition();
  const location = useLocation();
  const navigate = useNavigate();
  const [stuck, setStuck] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [truckProgress, setTruckProgress] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [activeTemplateProductId, setActiveTemplateProductId] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [prefillMessage, setPrefillMessage] = useState('');

  const routeRef = useRef(null);
  const stepWrapRef = useRef(null);
  const templatesRef = useRef(null);
  const contactRef = useRef(null);
  const nameInputRef = useRef(null);
  const focusTimerRef = useRef(null);

  useEffect(() => {
    if (location.hash === '#book') {
      navigate('/book', { replace: true });
      return;
    }
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        });
      }
    }
  }, [location.hash, navigate, reducedMotion]);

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
      { threshold: 0.1 }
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

  const handleBrowseTemplates = useCallback(
    (productId) => {
      setActiveTemplateProductId(productId);
      templatesRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [reducedMotion]
  );

  const handleUseTemplate = useCallback(
    ({ product, template, customDetails }) => {
      setSelectedProduct(product?.pickValue || product?.title || '');
      setSelectedTemplate(template || null);

      const parts = [];
      if (customDetails?.title) parts.push(`Title: ${customDetails.title}`);
      if (customDetails?.subtitle) parts.push(`Subtitle: ${customDetails.subtitle}`);
      if (customDetails?.footer) parts.push(`Footer: ${customDetails.footer}`);
      if (parts.length > 0) {
        setPrefillMessage(parts.join(' | '));
      }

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
      <main id="top" className={`page-stage ${phase}`}>
        <Hero reducedMotion={reducedMotion} />
        <Ribbon />
        <Services
          onPickProduct={handlePickProduct}
          onBrowseTemplates={handleBrowseTemplates}
          reducedMotion={reducedMotion}
        />
        <TemplateShowcase
          sectionRef={templatesRef}
          activeProductId={activeTemplateProductId}
          onSelectProductId={setActiveTemplateProductId}
          onUseTemplate={handleUseTemplate}
        />
        <WhyUs routeRef={routeRef} truckProgress={truckProgress} />
        <Process stepWrapRef={stepWrapRef} stepProgress={stepProgress} />
        <OurWork />
        <Contact
          contactRef={contactRef}
          nameInputRef={nameInputRef}
          selectedProduct={selectedProduct}
          onProductChange={setSelectedProduct}
          selectedTemplate={selectedTemplate}
          onClearTemplate={() => setSelectedTemplate(null)}
          prefillMessage={prefillMessage}
        />
      </main>
      <Footer />
    </>
  );
}

function BookPage() {
  const [stuck, setStuck] = useState(false);
  const { phase } = usePageTransition();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const onScroll = () => setStuck((window.scrollY || 0) > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <SvgDefs />
      <Navbar stuck={stuck} />
      <main id="top" className={`page-stage ${phase === 'leaving' ? 'leaving' : 'entering'}`}>
        <Suspense fallback={<div className="admin-loading">Loading Booking Studio…</div>}>
          <BookNow />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <StorefrontProvider>
      <BrowserRouter>
        <TransitionProvider>
          <Routes>
            <Route path="/" element={<StorefrontPage />} />
            <Route path="/book" element={<BookPage />} />
            <Route path="/track" element={<TrackOrderPage />} />
            <Route
              path="/admin/*"
              element={
                <Suspense
                  fallback={
                    <div className="admin-loading">Loading Printss4You Admin…</div>
                  }
                >
                  <SvgDefs />
                  <AdminPage />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </TransitionProvider>
      </BrowserRouter>
    </StorefrontProvider>
  );
}
