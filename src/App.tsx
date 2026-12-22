import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

import { lazy, Suspense, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useAnimationControls } from 'framer-motion';
import { SplashScreen } from './components/SplashScreen';
import { BrandLogo } from './components/BrandLogo';
import { Seo } from './components/Seo';
import { services } from './lib/services';
import { Home } from './pages/Home';
import { Portfolio } from './pages/Portfolio';
import { Services } from './pages/Services';
import { Contact } from './pages/Contact';
import { HyderabadInteriorDesign } from './pages/HyderabadInteriorDesign';

import { useRef, useEffect } from 'react';

const VRExperience = lazy(() => import('./pages/VRExperience'));
const cataloguePaths = new Set(['/services', ...services.map(service => '/services/' + service.id)]);

function AnimatedRoutes() {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const curtain = useAnimationControls();
  const displayedPath = useRef(location.pathname);

  useEffect(() => {
    let active = true;

    // The service gallery has its own transition. Keep the grid mounted behind it.
    if (location.pathname === displayedPath.current ||
        (cataloguePaths.has(location.pathname) && cataloguePaths.has(displayedPath.current))) {
      displayedPath.current = location.pathname;
      setDisplayLocation(location);
      return () => { active = false; };
    }

    const transition = async () => {
      await curtain.start({ y: '0%', transition: { duration: 0.58, ease: [0.76, 0, 0.24, 1] } });
      if (!active) return;

      displayedPath.current = location.pathname;
      setDisplayLocation(location);
      window.scrollTo({ top: 0, behavior: 'instant' });

      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (!active) return;
      await curtain.start({ y: '-100%', transition: { duration: 0.68, delay: 0.1, ease: [0.76, 0, 0.24, 1] } });
    };

    void transition();
    return () => { active = false; };
  }, [curtain, location]);

  return <>
      <Routes location={displayLocation}>
        <Route path="/" element={<Home />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/services/:serviceId?" element={<Services />} />
        <Route path="/services/vr-experience" element={<Suspense fallback={<div className="min-h-screen" />}><VRExperience /></Suspense>} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/hyderabad-interior-design" element={<HyderabadInteriorDesign />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <motion.div
        className="route-curtain flex flex-col items-center justify-center gap-5"
        initial={{ y: '-100%' }}
        animate={curtain}
        style={{ zIndex: 100 }}
      >
        <BrandLogo tone="black" className="w-16 h-16 md:w-24 md:h-24 opacity-80" />
        <span className="text-black text-[15px] md:text-[18px] font-semibold tracking-[-0.04em] opacity-80">
          SQUARES <span className="text-[#c8aa7c]">N</span> CUBES
        </span>
      </motion.div>
  </>;
}

function App() {
  const [loading, setLoading] = useState(true);

  return (
    <MotionConfig reducedMotion="user"><BrowserRouter>
      <Seo />
      <AnimatePresence mode="wait">
        {loading && <SplashScreen onComplete={() => setLoading(false)} />}
      </AnimatePresence>
      <AnimatedRoutes />
    </BrowserRouter></MotionConfig>
  );
}

export default App;
