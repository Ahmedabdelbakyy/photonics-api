photonics-api/
│
├── backend/                  <-- The "Smart" Engine (Python)
│   ├── .venv/                <-- Isolated Python environment
│   ├── models/               <-- Drop your best.pt YOLO weights here!
│   └── main.py               <-- Where we will write the FastAPI endpoints
│
└── frontend/                 <-- The "Dumb" Dashboard (JavaScript)
    ├── node_modules/         <-- React dependencies
    ├── src/                  <-- Where we will write the UI components
    ├── package.json          
    └── vite.config.js