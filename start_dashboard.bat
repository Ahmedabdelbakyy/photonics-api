@echo off
echo ========================================================
echo Starting Photonics AI Platform (Microservices Cluster)
echo ========================================================

echo Starting Inference Engine (Port 8000)...
start /b cmd /c "cd backend && call .venv\Scripts\activate && uvicorn inference_api:app --port 8000"

echo Starting Training Engine (Port 8001)...
start /b cmd /c "cd backend && call .venv\Scripts\activate && uvicorn training_api:app --port 8001"

echo Starting React Dashboard (Port 5173)...
start /b cmd /c "cd frontend && npm run dev"

echo.
echo All services have been initiated!
echo  - Dashboard:     http://localhost:5173
echo  - Inference API: http://localhost:8000/docs
echo  - Training API:  http://localhost:8001/docs
echo.
echo Keep this command window open. To shut down the cluster, simply close this window.
pause