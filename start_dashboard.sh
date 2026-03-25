#!/bin/bash

echo "Starting Photonics Inference Microservice (Port 8000)..."
cd backend
# Activate the virtual environment
source .venv/bin/activate
# Start Inference API in the background
uvicorn inference_api:app --port 8000 &
INFERENCE_PID=$!

echo "Starting Photonics Training Microservice (Port 8001)..."
# Start Training API in the background (using the same venv)
uvicorn training_api:app --port 8001 &
TRAINING_PID=$!

echo "Starting React Frontend..."
cd ../frontend
# Start Vite UI
npm run dev &
FRONTEND_PID=$!

echo "========================================================"
echo "All Microservices are running!"
echo " - Inference API: http://localhost:8000/docs"
echo " - Training API:  http://localhost:8001/docs"
echo " - Dashboard:     http://localhost:5173"
echo "Press [CTRL+C] to gracefully stop the entire cluster."
echo "========================================================"

# Wait for user to press CTRL+C, then kill all three servers cleanly
trap "kill $INFERENCE_PID $TRAINING_PID $FRONTEND_PID; exit" INT
wait