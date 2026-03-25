import React from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  const cardStyle = {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '32px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  };

  return (
    <div>
      <h1 style={{ color: '#000000', fontSize: '1.875rem', fontWeight: '700', marginBottom: '8px' }}>System Dashboard</h1>
      <p style={{ color: '#6b7280', marginBottom: '32px' }}>Select an operation module to proceed.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        
        {/* Inference Module */}
        <div 
          onClick={() => navigate('/inference')}
          style={cardStyle}
          onMouseOver={(e) => e.currentTarget.style.borderColor = '#0f62fe'}
          onMouseOut={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
        >
          <div>
            <h2 style={{ color: '#000000', fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Live Alignment</h2>
            <p style={{ color: '#4b5563', fontSize: '0.95rem', lineHeight: '1.5' }}>Execute YOLO-OBB inference on lab captures to extract precise rotation and bounding box coordinates.</p>
          </div>
          <div style={{ marginTop: '24px', color: '#0f62fe', fontWeight: '500', fontSize: '0.9rem' }}>Open Module &rarr;</div>
        </div>

        {/* Training Module */}
        <div 
          onClick={() => navigate('/training')}
          style={cardStyle}
          onMouseOver={(e) => e.currentTarget.style.borderColor = '#0f62fe'}
          onMouseOut={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
        >
          <div>
            <h2 style={{ color: '#000000', fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Model Training Engine</h2>
            <p style={{ color: '#4b5563', fontSize: '0.95rem', lineHeight: '1.5' }}>Upload custom datasets to asynchronously train new detection models and export performance metrics.</p>
          </div>
          <div style={{ marginTop: '24px', color: '#0f62fe', fontWeight: '500', fontSize: '0.9rem' }}>Open Module &rarr;</div>
        </div>

      </div>
    </div>
  );
}

export default Home;