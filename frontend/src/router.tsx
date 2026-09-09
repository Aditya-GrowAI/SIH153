import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { OverviewPage } from './pages/OverviewPage';
import { ForecastPage } from './pages/ForecastPage';
import { GraphPage } from './pages/GraphPage';
import { TimelinePage } from './pages/TimelinePage';
import { ExplainabilityPage } from './pages/ExplainabilityPage';
import { MitrePage } from './pages/MitrePage';
import { ModelEvaluationPage } from './pages/ModelEvaluationPage';
import { DatasetExplorerPage } from './pages/DatasetExplorerPage';
import { SystemHealthPage } from './pages/SystemHealthPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'network', element: <PlaceholderPage title="Live Network" description="Real-time network topology and traffic monitoring." /> },
      { path: 'forecast', element: <ForecastPage /> },
      { path: 'timeline', element: <TimelinePage /> },
      { path: 'graph', element: <GraphPage /> },
      { path: 'explainability', element: <ExplainabilityPage /> },
      { path: 'mitre', element: <MitrePage /> },
      { path: 'models', element: <ModelEvaluationPage /> },
      { path: 'datasets', element: <DatasetExplorerPage /> },
      { path: 'system', element: <SystemHealthPage /> },
      { path: 'settings', element: <PlaceholderPage title="Settings" description="Application configuration and preferences." /> },
    ],
  },
]);
