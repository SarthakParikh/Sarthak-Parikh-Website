import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LmsProvider } from '@/context/LmsContext';
import Index from './pages/Index';
import LessonPage from './pages/LessonPage';
import ManagePage from './pages/ManagePage';
import NotFound from './pages/NotFound';

const App = () => (
  <LmsProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/lesson/:lessonId" element={<LessonPage />} />
        <Route path="/manage" element={<ManagePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </LmsProvider>
);

export default App;
