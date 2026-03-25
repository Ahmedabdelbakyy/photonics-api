### Raspberry Pi OS Terminal Setup

Open your Terminal and run these commands sequentially:

**1. Clone the Repository**
```bash
git clone [https://github.com/Ahmedabdelbakyy/photonics-api](https://github.com/Ahmedabdelbakyy/photonics-api)
cd photonics-api
```

**2. Install Backend Dependencies**
```bash
cd backend
python3 -m venv .venv --system-site-packages
source .venv/bin/activate
pip install -r requirements.txt
cd ..
```

**3. Install Frontend Dependencies**
```bash
cd frontend
npm install
cd ..
```

**4. Run the Platform**
To start the entire platform, make sure you are in the main photonics-api folder and run these commands:
```bash
chmod +x start_dashboard.sh
./start_dashboard.sh
```