import React from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: 'center', padding: '50px', fontFamily: 'sans-serif' }}>
      <h1 style={{ color: '#333', fontSize: '2.5rem', marginBottom: '40px' }}>Photonics AI Platform</h1>
      <p style={{ color: '#666', fontSize: '1.2rem', marginBottom: '50px' }}>
        Select an operation below to continue.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '30px' }}>
        {/* Inference Card */}
        <div 
          onClick={() => navigate('/inference')}
          style={{ 
            backgroundColor: '#f0f8ff', border: '2px solid #0056b3', borderRadius: '12px', 
            padding: '40px', width: '300px', cursor: 'pointer', transition: 'transform 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <h2 style={{ color: '#0056b3', marginTop: 0 }}>Live Alignment</h2>
          <p style={{ color: '#555' }}>Run inference on lab photos to extract rotation and bounding box coordinates.</p>
          <button style={{ marginTop: '20px', padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
            Go to Inference
          </button>
        </div>

        {/* Training Card */}
        <div 
          onClick={() => navigate('/training')}
          style={{ 
            backgroundColor: '#fff0f0', border: '2px solid #b30000', borderRadius: '12px', 
            padding: '40px', width: '300px', cursor: 'pointer', transition: 'transform 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <h2 style={{ color: '#b30000', marginTop: 0 }}>Train New Model</h2>
          <p style={{ color: '#555' }}>Upload a .zip dataset and train a custom YOLO-OBB model in the background.</p>
          <button style={{ marginTop: '20px', padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
            Go to Training
          </button>
        </div>
      </div>
    </div>
  );
}

export default Home;