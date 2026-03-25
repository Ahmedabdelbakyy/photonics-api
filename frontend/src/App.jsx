import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Inference from './pages/Inference';
import Training from './pages/Training';

// Helper component for clean, high-contrast navigation links
const NavLink = ({ to, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link to={to} style={{ 
      color: isActive ? '#0f62fe' : '#4b5563', // Blue for active, dark neutral gray for inactive
      textDecoration: 'none', 
      fontWeight: isActive ? '600' : '400',
      padding: '8px 12px',
      borderRadius: '4px',
      backgroundColor: isActive ? '#f3f4f6' : 'transparent', // Subtle light gray for active background
      transition: 'background-color 0.2s'
    }}>
      {children}
    </Link>
  );
};

function App() {
  return (
    <BrowserRouter>
      {/* Set global body background and font */}
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'Inter, system-ui, sans-serif', color: '#111827' }}>
        
        {/* Stark White Header with Subtle Border */}
        <header style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e5e7eb', padding: '0 32px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', height: '64px', justifyContent: 'space-between' }}>
            <div style={{ fontWeight: '700', fontSize: '1.25rem', color: '#111827', letterSpacing: '-0.025em' }}>
              Photonics AI
            </div>
            <nav style={{ display: 'flex', gap: '8px' }}>
              <NavLink to="/">Dashboard</NavLink>
              {/* Achievement 1: Renamed from 'Live Alignment' */}
              <NavLink to="/inference">Inference</NavLink>
              <NavLink to="/training">Model Training</NavLink>
            </nav>
          </div>
        </header>

        {/* Unified Light Main Content Area */}
        <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/inference" element={<Inference />} />
            <Route path="/training" element={<Training />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;