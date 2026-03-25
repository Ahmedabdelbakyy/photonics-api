### Windows Terminal Setup

Open Command Prompt (`cmd`) or PowerShell and run these commands sequentially:

**1. Clone the Repository**
```cmd
git clone https://github.com/Ahmedabdelbakyy/photonics-api
cd photonics-api


2. Install Backend Dependencies

cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
cd ..


3. Install Frontend Dependencies

cd frontend
npm install
cd ..

4. To start the entire platform, make sure you are in the main photonics-api folder and run this single command:

start_dashboard.bat