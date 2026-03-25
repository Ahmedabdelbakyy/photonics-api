import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Inference from './pages/Inference';
import Training from './pages/Training';

function App() {
  return (
    <BrowserRouter>
      {/* Global Navigation Bar */}
      <nav style={{ backgroundColor: '#333', padding: '15px 30px', display: 'flex', gap: '20px' }}>
        <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Home</Link>
        <Link to="/inference" style={{ color: '#ccc', textDecoration: 'none' }}>Live Alignment</Link>
        <Link to="/training" style={{ color: '#ccc', textDecoration: 'none' }}>Train Model</Link>
      </nav>

      {/* Page Content */}
      <div style={{ padding: '20px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/inference" element={<Inference />} />
          <Route path="/training" element={<Training />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;