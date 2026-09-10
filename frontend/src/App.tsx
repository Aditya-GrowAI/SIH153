import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { DemoProvider } from './context/DemoContext';
import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  return (
    <ThemeProvider>
      <DemoProvider>
        <RouterProvider router={router} />
      </DemoProvider>
    </ThemeProvider>
  );
}
