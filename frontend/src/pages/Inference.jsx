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

  useEffect(() => {
    fetchModels();
  }, []);

  // NEW DELETE LOGIC
  const handleDeleteModel = async () => {
    if (!selectedModel) return;
    const confirmDelete = window.confirm(`Are you sure you want to permanently delete ${selectedModel}?`);
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://localhost:8000/models/${selectedModel}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchModels(); // Refresh the list
      } else {
        alert('Failed to delete model: ' + data.detail);
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to the server to delete model.');
    }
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
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.status === 'success') {
        drawResults(data.predictions);
      } else {
        alert('Inference failed');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsInferring(false);
    }
  };

  const drawResults = (predictions) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    predictions.forEach((p) => {
      ctx.save();
      ctx.translate(p.x_center, p.y_center);
      ctx.rotate(p.angle);
      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 4;
      ctx.strokeRect(-p.width / 2, -p.height / 2, p.width, p.height);
      ctx.fillStyle = '#00ff00';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`${p.class_name} ${(p.confidence * 100).toFixed(1)}%`, -p.width / 2, -p.height / 2 - 10);
      ctx.restore();
    });
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ backgroundColor: '#f0f8ff', padding: '30px', borderRadius: '8px', border: '1px solid #cce0ff', marginBottom: '20px' }}>
        <h2 style={{ marginTop: 0, color: '#0056b3' }}>Live Alignment</h2>
        
        <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', marginBottom: '15px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Select Model:</label>
            <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)} style={{ padding: '10px', width: '100%', borderRadius: '4px', border: '1px solid #ccc' }}>
              {models.length === 0 ? <option>No models available</option> : models.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          {/* THE NEW DELETE BUTTON */}
          <button 
            onClick={handleDeleteModel} 
            disabled={!selectedModel}
            style={{ padding: '10px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: !selectedModel ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}
          >
            Delete Model
          </button>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Upload Lab Photo:</label>
          <input type="file" accept="image/*" onChange={handleImageChange} />
        </div>

        <button onClick={handleInference} disabled={!selectedImage || !selectedModel || isInferring} style={{ padding: '15px 20px', backgroundColor: (!selectedImage || !selectedModel || isInferring) ? '#ccc' : '#007bff', color: 'white', border: 'none', borderRadius: '5px', width: '100%', cursor: (!selectedImage || !selectedModel || isInferring) ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '1.1rem' }}>
          {isInferring ? 'Processing...' : 'Run Inference'}
        </button>
      </div>

      <div style={{ border: '2px dashed #ccc', borderRadius: '8px', backgroundColor: '#fafafa', overflow: 'hidden', display: 'flex', justifyContent: 'center' }}>
        <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: '60vh', display: previewUrl ? 'block' : 'none' }} />
        {!previewUrl && (
          <div style={{ padding: '100px', color: '#888' }}>Upload an image to see the alignment preview</div>
        )}
      </div>
    </div>
  );
}

export default Inference;