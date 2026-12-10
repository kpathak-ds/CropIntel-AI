# CropIntel AI

**AI-Powered Precision Agriculture Platform** combining computer vision, deep learning neural networks, multispectral canopy vegetation indices, IoT soil sensor analytics, satellite & weather intelligence, and Explainable AI (XAI) in one unified ecosystem.

### Live Production URLs

- **Live App (Landing Portal):** [https://cropintel-ai-flame.vercel.app](https://cropintel-ai-flame.vercel.app)
- **Main Dashboard:** [https://cropintel-frontend.vercel.app](https://cropintel-frontend.vercel.app)
- **FastAPI ML Backend:** [https://cropintel-backend-liard.vercel.app](https://cropintel-backend-liard.vercel.app) ([API Health](https://cropintel-backend-liard.vercel.app/api/health) · [Swagger Docs](https://cropintel-backend-liard.vercel.app/docs))

---

## Screenshots & UI Showcase

### 1. Landing Experience (`landing-website`)
The entry portal introduces the CropIntel AI ecosystem, highlights core capabilities (Processing, Diagnostic Archive, and Explainable AI View), and launches the main precision agriculture workspace.

![CropIntel AI Landing Website](docs/images/landing-page.jpg)

### 2. Telemetry Initialization Preloader
Interactive telemetry boot sequence shown while initializing the neural network weights and connecting frontend modules to the FastAPI backend.

![CropIntel AI System Telemetry Preloader](docs/images/telemetry-preloader.jpg)

### 3. Platform Overview Dashboard (`cropintel-frontend`)
Main workspace overview displaying live AI system readiness (CNN Model, YOLO Leaf Detector, Satellite Sim Module, Explainable AI), validation metrics, and quick access to every diagnostic module.

![CropIntel AI Platform Overview Dashboard](docs/images/platform-overview.jpg)

### 4. Crop Analysis & Diagnostic Summary
Detailed diagnostic report view featuring the **Diagnostic Summary Centerpiece** (Index Rating, Stress Level, Recovery Rate), **Crop Identification Bio**, **Pathogen Severity Gauge**, **Canopy Photosynthetic Index**, **Specimen Metrics**, **Crop Lifecycle Stage**, and actionable agronomy recommendations.

![CropIntel AI Diagnostic Summary](docs/images/diagnostic-summary.jpg)

### 5. Leaf Specimen Uploader & Live Diagnostics View
Dark-mode precision agriculture operations interface for uploading leaf imagery or connecting a live camera feed, viewing real-time photosynthetic efficiency, identified specimen type, trigger cause, and corrective treatments.

![CropIntel AI Leaf Specimen Uploader](docs/images/leaf-uploader-pro.jpg)

---

## Key Features

- **Leaf Detection & Crop/Disease Classification:** Uses **YOLOv11 (`yolo11n.pt`)** to localize leaf regions, followed by **PyTorch EfficientNet-B0** classifiers (`crop_classifier.pth` & `disease_classifier.pth`) to identify crops (**Tomato**, **Snake Gourd**) and diagnose conditions (**Healthy**, **Nitrogen Deficiency**, **Potassium Deficiency / Leaf Blight**).
- **Photosynthetic Efficiency & Canopy Vegetation Indices:** Computes **VARI** (Visible Atmospherically Resistant Index), **ExG** (Excess Green Index), and **MGRVI** (Modified Green-Red Vegetation Index) alongside a TensorFlow/Keras regression model (`final_model.h5`).
- **Smart IoT Sensor Analytics:** Evaluates soil moisture, pH, temperature, humidity, light, soil temperature, EC, and NPK parameters with **Random Forest** models trained on `Plant_Parameters.csv` (`100,000` samples; validation `R² = 0.8224`, `MAE = 2.759`, `RMSE = 3.3071`), plus live **Blynk** cloud telemetry sync and PDF agronomy report generation.
- **Satellite & Weather Monitoring:** Integrates **Copernicus Data Space Ecosystem (CDSE)** Sentinel-2 scene lookup/analysis (with automatic local simulation fallback when `CDSE_USERNAME` / `CDSE_PASSWORD` are not set) and real-time **Open-Meteo** weather data with 5-minute caching, temporal timelines, and PDF reports.
- **Diagnostic History & Reporting:** Persists diagnostic history (`history.json`) and supports PDF/CSV agronomy report exports.
- **Multi-Language Support:** Built-in localization files in `cropintel-backend/locales/` for **English** plus **9 Indian languages**: Hindi, Marathi, Bengali, Punjabi, Gujarati, Tamil, Telugu, Kannada, and Malayalam.

---

## Project Architecture

```text
CropIntel-AI/
├── package.json                    # Root workspace runner (concurrently starts all 3 services)
├── requirements.txt                # Python backend dependencies
├── docs/
│   └── images/                     # README screenshots
├── cropintel-backend/              # FastAPI REST API & ML inference backend (Port 8000)
│   ├── main.py                     # FastAPI app, routes, CORS, history & report endpoints
│   ├── ml_helpers.py               # Vegetation indices (VARI, ExG, MGRVI), Keras loader & preprocessing
│   ├── satellite.py                # Copernicus CDSE & Open-Meteo satellite/weather integration
│   ├── crop_classifier.pth         # PyTorch EfficientNet-B0 crop classifier weights (Git LFS)
│   ├── disease_classifier.pth      # PyTorch EfficientNet-B0 disease classifier weights (Git LFS)
│   ├── final_model.h5              # TensorFlow/Keras photosynthetic regression model (Git LFS)
│   ├── yolo11n.pt                  # YOLOv11 leaf detection weights (Git LFS)
│   ├── locales/                    # Multi-language JSON translations (9 regional languages)
│   ├── src/
│   │   ├── inference_pipeline.py   # YOLOv11 + EfficientNet-B0 inference pipeline
│   │   └── sensor_analytics.py     # Soil/NPK telemetry analysis, Blynk sync & PDF generator
│   └── training.py/                # Training pipeline, dataset & Random Forest models
│       ├── Plant_Parameters.csv    # 100k-row sensor dataset
│       ├── train_models.py         # Scikit-learn training & cross-validation script
│       ├── train.ipynb             # Training notebook
│       ├── model_performance.json  # Validation metrics
│       ├── plant_model.pkl         # Trained plant classifier (Git LFS)
│       ├── plant_moisture_model.pkl# Trained moisture regressor (Git LFS)
│       └── plant_encoder.pkl       # LabelEncoder for plant types (Git LFS)
├── cropintel-frontend/             # Main Next.js 16 + React 19 dashboard application (Port 3000)
│   └── src/app/
│       ├── page.tsx                # Core CropIntel AI dashboard & diagnostic UI
│       ├── satellite-monitoring.tsx# Interactive satellite & weather monitoring module
│       └── health/route.ts         # Frontend health endpoint
└── landing-website/                # Next.js 16 landing portal embedding the platform (Port 3001)
    └── app/
        └── page.tsx                # Landing page & telemetry loader embedding localhost:3000
```

---

## Tech Stack

- **Backend & ML:** Python 3.10+, FastAPI, Uvicorn, Pydantic, PyTorch, TorchVision (EfficientNet-B0), Ultralytics (YOLOv11), TensorFlow/Keras, Scikit-learn, Joblib, OpenCV, Pillow, Pandas, NumPy, Matplotlib
- **Frontend & Landing Portal:** Next.js `16.2.10`, React `19.2.4`, TypeScript, Tailwind CSS v4, GSAP, Lucide React
- **External Services (Optional / Integrated):** Open-Meteo Weather API, Copernicus Data Space Ecosystem (CDSE), Blynk Cloud IoT

---

## Backend API Endpoints

Once the backend is running on `http://localhost:8000`, interactive Swagger docs are available at `http://localhost:8000/docs`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Checks readiness of YOLO detector, Keras regressor, and sensor models |
| `POST` | `/api/diagnose` | Analyzes an uploaded leaf image and returns crop, disease, indices, and recommendations |
| `POST` | `/api/sensor-assess` | Assesses soil/environmental sensor inputs (`moisture`, `ph`, `temp`, `humidity`, `light`, `soil_temp`) |
| `GET` | `/api/blynk-sync` | Fetches live telemetry values from connected Blynk IoT pins |
| `POST` | `/api/sensor-pdf` | Generates and streams a downloadable PDF sensor agronomy report |
| `GET` | `/api/translations` | Returns localized UI strings for the selected language |
| `GET` | `/api/history` | Retrieves past leaf diagnostic records |
| `POST` | `/api/history/clear` | Clears stored diagnostic history |
| `GET` | `/api/model-performance` | Returns model validation metrics from `model_performance.json` |
| `GET` | `/api/satellite/weather` | Fetches cached real-time weather metrics for `lat` / `lng` via Open-Meteo |
| `POST` | `/api/satellite/analyze` | Analyzes a farm polygon with Sentinel-2 / simulated satellite imagery and weather |
| `GET` | `/api/satellite/timeline` | Returns historical vegetation/satellite trend timeline |
| `POST` | `/api/satellite/pdf-report` | Generates a downloadable satellite monitoring PDF report |

---

## Steps to Open and Run This Project

### Prerequisites

- **Git** and **Git LFS** (required to download `.pkl`, `.pth`, `.h5`, and `.pt` model weights)
- **Node.js** `v18+` (with `npm`)
- **Python** `3.10+` (recommended: `3.11` or `3.12`)

### 1. Clone the Repository & Pull Model Weights

```bash
git lfs install
git clone https://github.com/kpathak-ds/CropIntel-AI.git
cd CropIntel-AI
git lfs pull
```

### 2. Install Python Dependencies (Backend)

Create and activate a virtual environment, then install the backend packages:

```bash
python3 -m venv .venv
source .venv/bin/activate        # On Windows: .venv\Scripts\activate
pip install -r cropintel-backend/requirements.txt
```

### 3. Install Node.js Dependencies (Root, Frontend, and Landing Website)

Install dependencies for the root workspace runner and both Next.js apps:

```bash
npm install
cd cropintel-frontend && npm install && cd ..
cd landing-website && npm install && cd ..
```

### 4. Configure Environment Variables (Optional)

- **Frontend (`cropintel-frontend/.env.local`):**
  ```env
  BACKEND_URL=http://localhost:8000
  NEXT_PUBLIC_BACKEND_PORT=8000
  ```
- **Copernicus Satellite Credentials (Optional):**
  If omitted, `satellite.py` automatically runs in `DEMO_MODE` with simulated Sentinel-2 data. To connect live Copernicus Data Space credentials, export:
  ```bash
  export CDSE_USERNAME="your_copernicus_username"
  export CDSE_PASSWORD="your_copernicus_password"
  ```

### 5. Start the Project

#### Option A: Start All Services Together (Recommended)

With your Python virtual environment activated, run from the repository root:

```bash
npm start
```

This uses `concurrently` to start all three services:
1. **`cropintel-frontend`** on `http://localhost:3000`
2. **`landing-website`** on `http://localhost:3001`
3. **`cropintel-backend`** on `http://localhost:8000`

#### Option B: Start Each Service in Separate Terminals

1. **Terminal 1 — FastAPI Backend (Port `8000`):**
   ```bash
   source .venv/bin/activate
   cd cropintel-backend
   uvicorn main:app --reload --port 8000
   ```
2. **Terminal 2 — Main Dashboard Frontend (Port `3000`):**
   ```bash
   cd cropintel-frontend
   npm run dev
   ```
3. **Terminal 3 — Landing Website (Port `3001`):**
   ```bash
   cd landing-website
   npx next dev -p 3001
   ```
   *(Keep `cropintel-frontend` on port `3000`, as the landing page embeds `http://localhost:3000/?embed=true` when you click **Launch CropIntel AI**.)*

### 6. Open in Browser

- **Landing Website (Full Entry Flow):** [http://localhost:3001](http://localhost:3001)
- **Main CropIntel AI Dashboard:** [http://localhost:3000](http://localhost:3000)
- **FastAPI Swagger API Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Production Deployment

All three services are deployed on **Vercel**:

| Service | Root Directory | Live URL | Key Configuration |
| :--- | :--- | :--- | :--- |
| **Landing Website** | `landing-website` | [cropintel-ai-flame.vercel.app](https://cropintel-ai-flame.vercel.app) | `NEXT_PUBLIC_APP_URL=https://cropintel-frontend.vercel.app` |
| **Main Dashboard** | `cropintel-frontend` | [cropintel-frontend.vercel.app](https://cropintel-frontend.vercel.app) | `NEXT_PUBLIC_BACKEND_URL` & `BACKEND_URL` → `https://cropintel-backend-liard.vercel.app` |
| **FastAPI Backend** | `cropintel-backend` | [cropintel-backend-liard.vercel.app](https://cropintel-backend-liard.vercel.app) | `VERCEL_SUPPORT_LARGE_FUNCTIONS=1`, [`pyproject.toml`](cropintel-backend/pyproject.toml), [`build.py`](cropintel-backend/build.py), [`vercel.json`](cropintel-backend/vercel.json) |

*(Optional: [`cropintel-backend/Dockerfile`](cropintel-backend/Dockerfile) and [`render.yaml`](render.yaml) are also included if you ever prefer deploying the backend to a dedicated ≥ 4 GB RAM container host. Optional backend env vars: `CDSE_USERNAME`, `CDSE_PASSWORD`, `BLYNK_TOKEN`.)*
