import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Index from './pages/Index';
import ResumePage from './pages/ResumePage';
import NotFound from './pages/NotFound';

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/about" element={<Index initialSection="experience" />} />
      <Route path="/experience" element={<Index initialSection="experience" />} />
      <Route path="/projects" element={<Index initialSection="projects" />} />
      <Route path="/capabilities" element={<Index initialSection="capabilities" />} />
      <Route path="/services" element={<Index initialSection="services" />} />
      <Route path="/credentials" element={<Index initialSection="credentials" />} />
      <Route path="/contact" element={<Index initialSection="contact" />} />
      <Route path="/resume" element={<ResumePage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
);

export default App;
