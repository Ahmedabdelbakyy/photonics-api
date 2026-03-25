import React, { useState, useEffect } from 'react';

function Training() {
  const [datasetFile, setDatasetFile] = useState(null);
  const [epochs, setEpochs] = useState(10);
  const [batchSize, setBatchSize] = useState(8);
  const [imgsz, setImgsz] = useState(640);
  const [customModelName, setCustomModelName] = useState('thesis_model'); // Removed .pt from default
  const [trainingStatus, setTrainingStatus] = useState('idle'); 
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [totalEpochs, setTotalEpochs] = useState(0);

  // Live Polling & Auto-Download Hook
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
              // 1. Replicate backend sanitization to get the exact zip filename
              let cleanName = customModelName.trim();
              if (cleanName.endsWith('.pt')) {
                cleanName = cleanName.slice(0, -3);
              }

              // 2. The Auto-Download Trick: Create an invisible link and click it!
              const downloadUrl = `http://localhost:8001/export/${cleanName}`;
              const link = document.createElement('a');
              link.href = downloadUrl;
              link.setAttribute('download', ''); // Suggests to the browser to download rather than navigate
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);

              // 3. Notify the user
              alert(`Training complete! ${cleanName}.pt is ready in the models folder, and your graphs are downloading.`);
            }
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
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
      const uploadRes = await fetch('http://localhost:8001/upload-dataset', {
        method: 'POST',
        body: uploadData,
      });
      if (!uploadRes.ok) throw new Error("Failed to upload dataset.");

      const trainData = new FormData();
      trainData.append('epochs', epochs);
      trainData.append('batch_size', batchSize);
      trainData.append('imgsz', imgsz);
      trainData.append('custom_model_name', customModelName); // Backend will add .pt if missing
      
      const trainRes = await fetch('http://localhost:8001/train', {
        method: 'POST',
        body: trainData,
      });
      if (!trainRes.ok) throw new Error("Failed to start training engine.");

      setTrainingStatus('training'); 

    } catch (err) {
      console.error(err);
      setTrainingStatus('failed');
      alert(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', backgroundColor: '#fff0f0', padding: '30px', borderRadius: '8px', border: '1px solid #ffcccc' }}>
      <h2 style={{ marginTop: 0, color: '#b30000' }}>Train New Model</h2>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Upload Dataset (.zip):</label>
        <input type="file" accept=".zip" onChange={(e) => setDatasetFile(e.target.files[0])} />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>
          Desired Model Name (e.g., chip_laser_v2 — no need to add .pt!):
        </label>
        <input 
          type="text" 
          value={customModelName} 
          onChange={(e) => setCustomModelName(e.target.value)} 
          style={{ padding: '8px', width: '100%', borderRadius: '4px', border: '1px solid #ccc' }} 
        />
      </div>

      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '14px' }}>Epochs</label>
          <input type="number" value={epochs} onChange={(e) => setEpochs(e.target.value)} style={{ width: '80px', padding: '5px' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '14px' }}>Batch Size</label>
          <input type="number" value={batchSize} onChange={(e) => setBatchSize(e.target.value)} style={{ width: '80px', padding: '5px' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '14px' }}>Img Size</label>
          <input type="number" value={imgsz} onChange={(e) => setImgsz(e.target.value)} style={{ width: '80px', padding: '5px' }} />
        </div>
      </div>

      <button onClick={handleStartTraining} disabled={!datasetFile || trainingStatus === 'training' || trainingStatus === 'uploading...'} style={{ padding: '15px 20px', backgroundColor: (!datasetFile || trainingStatus === 'training' || trainingStatus === 'uploading...') ? '#ccc' : '#dc3545', color: 'white', border: 'none', borderRadius: '5px', width: '100%', cursor: (!datasetFile || trainingStatus === 'training' || trainingStatus === 'uploading...') ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '1.1rem' }}>
        {trainingStatus === 'uploading...' ? 'Uploading...' : trainingStatus === 'training' ? 'Training Running...' : 'Upload & Start Training'}
      </button>

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fff', borderRadius: '4px', textAlign: 'center', border: '1px solid #eee' }}>
        <p style={{ margin: 0, fontWeight: 'bold', color: '#666', fontSize: '1.2rem' }}>Status: {trainingStatus.toUpperCase()}</p>
        {trainingStatus === 'training' && (
          <p style={{ margin: '10px 0 0 0', color: '#b30000', fontWeight: 'bold', fontSize: '1.5rem' }}>Epoch {currentEpoch} of {totalEpochs}</p>
        )}
      </div>
    </div>
  );
}

export default Training;