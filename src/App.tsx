import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { NavBar } from './components/NavBar';
import { FavoritesPanel } from './components/FavoritesPanel';
import { TransitionOverlay } from './components/TransitionOverlay';
import { HomePage } from './pages/HomePage';
import { CityPage } from './pages/CityPage';
import { SectorDetailPage } from './pages/SectorDetailPage';
import { ComparePage } from './pages/ComparePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const location = useLocation();

  return (
    <div className="min-h-full bg-ink">
      <ScrollToTop />
      <NavBar />
      {/* Pages animate themselves in on mount; route changes are keyed by pathname
          so each navigation gets a fresh entrance. AnimatePresence mode="wait" is
          deliberately NOT used here — interrupted exits can wedge it permanently. */}
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/:city" element={<CityPage />} />
        <Route path="/:city/:sectorId" element={<SectorDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <FavoritesPanel />
      <TransitionOverlay />
    </div>
  );
}
