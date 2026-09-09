import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { DemoProvider } from './context/DemoContext';

export default function App() {
  return (
    <DemoProvider>
      <RouterProvider router={router} />
    </DemoProvider>
  );
}
