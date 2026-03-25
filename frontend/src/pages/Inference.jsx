import React, { useState, useEffect, useRef } from 'react';

function Inference() {
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isInferring, setIsInferring] = useState(false);
  const canvasRef = useRef(null);

  const fetchModels = () => {
    fetch('http://localhost:8000/models')
      .then((res) => res.json())
      .then((data) => {
        if (data.models) {
          setModels(data.models);
          setSelectedModel(data.models.length > 0 ? data.models[0] : '');
        }
      })
      .catch((err) => console.error('Error fetching models:', err));
  };

  useEffect(() => fetchModels(), []);

  const handleDeleteModel = async () => {
    if (!selectedModel) return;
    if (!window.confirm(`Permanently delete ${selectedModel}?`)) return;

    try {
      const res = await fetch(`http://localhost:8000/models/${selectedModel}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) { fetchModels(); } 
      else { alert('Failed to delete: ' + data.detail); }
    } catch (err) { console.error(err); }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.src = url;
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
      };
    }
  };

  const handleInference = async () => {
    if (!selectedImage || !selectedModel) return;
    setIsInferring(true);
    const formData = new FormData();
    formData.append('model_name', selectedModel);
    formData.append('file', selectedImage);

    try {
      const response = await fetch('http://localhost:8000/predict', { method: 'POST', body: formData });
      const data = await response.json();
      if (data.status === 'success') { drawResults(data.predictions); } 
      else { alert('Inference failed'); }
    } catch (error) { console.error(error); } 
    finally { setIsInferring(false); }
  };

  const drawResults = (predictions) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    ctx.font = 'bold 24px sans-serif'; 

    predictions.forEach((p) => {
      ctx.save();
      ctx.translate(p.x_center, p.y_center);
      ctx.rotate(p.angle);
      
      ctx.strokeStyle = '#10b981'; 
      ctx.lineWidth = 4; 
      ctx.strokeRect(-p.width / 2, -p.height / 2, p.width, p.height);

      const textLabel = `${p.class_name} ${(p.confidence * 100).toFixed(1)}%`;
      const textMetrics = ctx.measureText(textLabel);
      const textWidth = textMetrics.width;
      const textHeight = 24; 

      ctx.fillStyle = '#10b981'; 
      const rectX = -p.width / 2;
      const rectY = -p.height / 2 - textHeight - 10; 
      const rectW = textWidth + 10; 
      const rectH = textHeight + 5; 

      ctx.beginPath();
      ctx.roundRect(rectX, rectY, rectW, rectH, [6]);
      ctx.fill();

      ctx.fillStyle = '#ffffff'; 
      ctx.fillText(textLabel, rectX + 5, rectY + textHeight); 
      
      ctx.restore();
    });
  };

  const inputStyle = { padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', width: '100%', fontSize: '0.95rem' };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '24px', alignItems: 'start' }}>
      
      <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.25rem', marginBottom: '24px', borderBottom: '1px solid #e5e7eb', paddingBottom: '12px', color: '#000000' }}>Configuration</h2>
        
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontWeight: '500', fontSize: '0.9rem', marginBottom: '8px', color: '#000000' }}>Active Model</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)} style={inputStyle}>
              {models.length === 0 ? <option>No models found</option> : models.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <button onClick={handleDeleteModel} disabled={!selectedModel} style={{ padding: '0 12px', backgroundColor: '#ffffff', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: '6px', cursor: 'pointer' }}>
              Delete
            </button>
          </div>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <label style={{ display: 'block', fontWeight: '500', fontSize: '0.9rem', marginBottom: '8px', color: '#000000' }}>Target Image</label>
          <input type="file" accept="image/*" onChange={handleImageChange} style={{ fontSize: '0.9rem', width: '100%' }} />
        </div>

        <button 
          onClick={handleInference} 
          disabled={!selectedImage || !selectedModel || isInferring} 
          style={{ width: '100%', padding: '12px', backgroundColor: (!selectedImage || !selectedModel || isInferring) ? '#9ca3af' : '#0f62fe', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '500', cursor: (!selectedImage || !selectedModel || isInferring) ? 'not-allowed' : 'pointer', transition: 'background-color 0.2s' }}
        >
          {isInferring ? 'Processing...' : 'Execute Inference'}
        </button>
      </div>

      <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden', minHeight: '600px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: '80vh', display: previewUrl ? 'block' : 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
        {!previewUrl && (
          <div style={{ color: '#000000', fontSize: '0.95rem' }}>No image loaded in visualizer.</div>
        )}
      </div>
    </div>
  );
}

export default Inference;