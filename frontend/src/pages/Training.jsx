import React, { useState, useEffect } from 'react';

function Training() {
  const [datasetFile, setDatasetFile] = useState(null);
  const [epochs, setEpochs] = useState(10);
  const [batchSize, setBatchSize] = useState(8);
  const [imgsz, setImgsz] = useState(640);
  const [customModelName, setCustomModelName] = useState('thesis_model');
  const [trainingStatus, setTrainingStatus] = useState('idle'); 
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [totalEpochs, setTotalEpochs] = useState(0);

  useEffect(() => {
    let interval;
    if (trainingStatus === 'training') {
      interval = setInterval(async () => {
        try {
          const res = await fetch('http://localhost:8001/training-status');
          const data = await res.json();
          setCurrentEpoch(data.current_epoch);
          setTotalEpochs(data.total_epochs);
          
          if (data.status !== 'training') {
            setTrainingStatus(data.status);
            if (data.status === 'completed') {
              let cleanName = customModelName.trim();
              if (cleanName.endsWith('.pt')) cleanName = cleanName.slice(0, -3);

              const downloadUrl = `http://localhost:8001/export/${cleanName}`;
              const link = document.createElement('a');
              link.href = downloadUrl;
              link.setAttribute('download', '');
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }
          }
        } catch (err) { console.error("Polling error:", err); }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [trainingStatus, customModelName]);

  const handleStartTraining = async () => {
    if (!datasetFile) return;
    setTrainingStatus('uploading...'); 
    try {
      const uploadData = new FormData();
      uploadData.append('file', datasetFile);
      const uploadRes = await fetch('http://localhost:8001/upload-dataset', { method: 'POST', body: uploadData });
      if (!uploadRes.ok) throw new Error("Dataset upload failed.");

      const trainData = new FormData();
      trainData.append('epochs', epochs);
      trainData.append('batch_size', batchSize);
      trainData.append('imgsz', imgsz);
      trainData.append('custom_model_name', customModelName);
      
      const trainRes = await fetch('http://localhost:8001/train', { method: 'POST', body: trainData });
      if (!trainRes.ok) throw new Error("Engine initialization failed.");
      
      setTrainingStatus('training'); 
    } catch (err) {
      console.error(err);
      setTrainingStatus('failed');
      alert(err.message);
    }
  };

  const inputStyle = { padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', width: '100%', fontSize: '0.95rem', boxSizing: 'border-box' };
  
  // Set global label color to pure black
  const labelStyle = { display: 'block', fontWeight: '500', fontSize: '0.9rem', marginBottom: '8px', color: '#000000' }; 

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: '#ffffff', padding: '32px', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <h2 style={{ marginTop: 0, fontSize: '1.25rem', marginBottom: '24px', borderBottom: '1px solid #e5e7eb', paddingBottom: '12px', color: '#000000' }}>Model Training Engine</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <label style={labelStyle}>Dataset Archive (.zip)</label>
        <input type="file" accept=".zip" onChange={(e) => setDatasetFile(e.target.files[0])} style={{ fontSize: '0.9rem', width: '100%' }} />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={labelStyle}>Output Identifier (e.g., chip_laser_v2)</label>
        <input type="text" value={customModelName} onChange={(e) => setCustomModelName(e.target.value)} style={inputStyle} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '32px' }}>
        <div>
          <label style={labelStyle}>Epochs</label>
          <input type="number" value={epochs} onChange={(e) => setEpochs(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Batch Size</label>
          <input type="number" value={batchSize} onChange={(e) => setBatchSize(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Img Size</label>
          <input type="number" value={imgsz} onChange={(e) => setImgsz(e.target.value)} style={inputStyle} />
        </div>
      </div>

      <button 
        onClick={handleStartTraining} 
        disabled={!datasetFile || trainingStatus === 'training' || trainingStatus === 'uploading...'} 
        style={{ width: '100%', padding: '12px', backgroundColor: (!datasetFile || trainingStatus === 'training' || trainingStatus === 'uploading...') ? '#9ca3af' : '#0f62fe', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '500', fontSize: '1rem', cursor: (!datasetFile || trainingStatus === 'training' || trainingStatus === 'uploading...') ? 'not-allowed' : 'pointer', transition: 'background-color 0.2s' }}
      >
        {trainingStatus === 'uploading...' ? 'Uploading Dataset...' : trainingStatus === 'training' ? 'Engine Running...' : 'Initialize Training'}
      </button>

      <div style={{ marginTop: '24px', padding: '16px', backgroundColor: '#f9fafb', borderRadius: '6px', border: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: '500', color: '#000000', fontSize: '0.95rem' }}>System Status:</span>
        <span style={{ fontWeight: '600', color: trainingStatus === 'training' ? '#0f62fe' : '#000000', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '0.05em' }}>
          {trainingStatus}
        </span>
      </div>
      
      {trainingStatus === 'training' && (
        <div style={{ marginTop: '12px', width: '100%', backgroundColor: '#e5e7eb', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
          <div style={{ height: '100%', backgroundColor: '#0f62fe', width: `${(currentEpoch / totalEpochs) * 100}%`, transition: 'width 0.5s ease' }} />
        </div>
      )}
    </div>
  );
}

export default Training;