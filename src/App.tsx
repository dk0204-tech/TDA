import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { getPageMeta } from './lib/navigation';
import { PROJECT } from './data/project';
import { AppShell } from './components/layout/AppShell';
import { PageContainer } from './components/layout/PageContainer';
import { EmptyState } from './components/common/EmptyState';
import Overview from './pages/Overview';
import Learn from './pages/Learn';
import ModelLaboratory from './pages/ModelLaboratory';
import ModelComparison from './pages/ModelComparison';
import PredictionStudio from './pages/PredictionStudio';
import Methodology from './pages/Methodology';
import About from './pages/About';

function NotFound() {
  return (
    <PageContainer>
      <EmptyState
        className="mt-16"
        icon={<Compass className="h-5 w-5" aria-hidden="true" />}
        title="This section does not exist"
        description="The address may be mistyped, or the page may have moved. Return to the overview or open the Model Laboratory to continue."
        action={
          <>
            <Link to="/" className="btn-primary btn-sm">Back to Overview</Link>
            <Link to="/laboratory" className="btn-secondary btn-sm">Open Model Laboratory</Link>
          </>
        }
      />
    </PageContainer>
  );
}

export default function App() {
  const location = useLocation();
  const meta = getPageMeta(location.pathname);

  useEffect(() => {
    document.title = location.pathname === '/' ? `${PROJECT.name} | ${PROJECT.organization}` : `${meta.title} | ${PROJECT.name} | ${PROJECT.organization}`;
  }, [location.pathname, meta.title]);

  return (
    <AppShell>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Overview />} />
        <Route path="/learn" element={<Navigate to="/learn/algorithms" replace />} />
        <Route path="/learn/:topic" element={<Learn />} />
        <Route path="/laboratory" element={<ModelLaboratory />} />
        <Route path="/comparison" element={<ModelComparison />} />
        <Route path="/prediction" element={<PredictionStudio />} />
        <Route path="/methodology" element={<Methodology />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  );
}
