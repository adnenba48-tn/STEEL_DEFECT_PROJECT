# Steel Defect Detection AI

**Repository:** `steel-defect-detection-ai`  
**Description:** AI-powered steel surface defect detection using CNN, SVM and KNN.  
**Author:** Adnen Ben Abdallah

An academic steel-surface inspection project built around the GC10-DET defect classes. It includes a Next.js web application, a FastAPI inference API, a Streamlit dashboard, saved model artifacts, sample images, and exported evaluation results.

> This repository contains the application and source code, not the large model checkpoints or raw training dataset. The original model and dataset files are preserved locally and must be obtained separately for local model inference.

## Objectives and features

- Explore the ten GC10-DET steel-surface defect classes and supplied sample images.
- Inspect dataset summaries and exported model evaluation results.
- Upload and preview a steel image in the AI Inspection page.
- Run the saved CNN, HOG + SVM, and HOG + KNN models from the Live AI Demo when the model files are available locally.
- Compare model predictions and show CNN Grad-CAM when available.
- Display each model's score using the score type it actually returns; an SVM decision score is not a probability.
- View the existing Streamlit project dashboard.

## Models

The project uses the existing artifacts in `models/`; the models are not trained or modified by the application:

| Model | Artifact | Description |
| --- | --- | --- |
| CNN | `steel_cnn_model.pth` | Saved PyTorch convolutional classifier. |
| SVM | `hog_svm_model.pkl` | Saved scikit-learn HOG feature classification pipeline. Its SVM is uncalibrated; report its decision score, not a confidence probability. |
| KNN | `hog_knn_model.pkl` | Saved scikit-learn HOG feature classification pipeline; exposes class probability estimates. |

The CNN uses class names in its saved checkpoint when available. The project class catalog defines the ten GC10-DET class identifiers. No model-performance values are repeated here; consult the committed CSV reports and plots in `results/` and `graphs/`.

## Technologies

- Next.js App Router, React, TypeScript, Tailwind CSS
- Recharts and Lucide React
- Python, FastAPI, Uvicorn, Streamlit
- PyTorch, scikit-learn, scikit-image, Pillow, NumPy, pandas

## Project structure

```text
app/                    Next.js routes: overview, inspection, live demo,
                        classes, dataset, performance, and about
components/             Shared page, layout, chart, and inspection components
lib/                    AI API client, class definitions, and CSV readers
types/                  Shared TypeScript interfaces
dashboard/
  api.py                FastAPI health and image-prediction endpoints
  app.py                Existing Streamlit dashboard
  requirements.txt      Python dependencies for both Python applications
public/
  samples/defects/      Small representative images used by the website
  artifacts/             Existing website graph/Grad-CAM images
results/                Exported dataset and model metric CSV files
graphs/                 Existing generated analysis plots (kept in Git)
dataset/                Original local dataset (excluded from Git)
models/                 Original local model files (excluded from Git)
```

## Prerequisites

- Node.js 20.9 or newer and npm.
- Python 3.10 or newer (use a version supported by the installed PyTorch build).
- The three original model files in the local `models/` directory to run live inference.
- The original dataset in `dataset/` to use the Streamlit dashboard's dataset browser.

## Install and run locally

Run commands from the repository root.

### Frontend

```powershell
npm ci
Copy-Item .env.example .env.local
```

Set the local API URL in `.env.local`:

```env
NEXT_PUBLIC_AI_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_AI_REQUEST_TIMEOUT_MS=120000
```

Start the frontend:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Useful checks:

```powershell
npm run lint
npm run build
```

### Python API

Place the three original model artifacts in `models/`, then create and activate a virtual environment and install the dependencies:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r dashboard\requirements.txt
```

Start the API in a second terminal:

```powershell
python -m uvicorn dashboard.api:app --host 127.0.0.1 --port 8000
```

`GET http://127.0.0.1:8000/health` reports whether each model loaded. Open `http://127.0.0.1:8000/docs` to inspect the local API documentation.

### Test an image prediction

1. Start the API and frontend using the commands above.
2. Visit [http://localhost:3000/live-demo](http://localhost:3000/live-demo).
3. Confirm the API and CNN, SVM, and KNN statuses show ready.
4. Upload a JPG, JPEG, PNG, or WEBP steel image (up to 15 MB) and choose **Analyze with all 3 models**.
5. Review the separate model results, score labels, inference times, vote comparison, and CNN Grad-CAM if returned.

The upload is sent as multipart field `file` to `POST /predict`. Inference is performed by the loaded saved models; if a model is missing, the API reports it as unavailable instead of substituting a result.

### Existing Streamlit dashboard

With the same Python environment and local model files:

```powershell
python -m streamlit run dashboard/app.py
```

The dashboard reads the original `dataset/`, `models/`, `graphs/`, and `results/` folders relative to the project root.

## API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Reports backend health and per-model readiness. |
| `POST` | `/predict` | Accepts multipart image field `file` and returns CNN, SVM, and KNN outputs, comparison, and optional CNN Grad-CAM. |

CNN and KNN scores are model-reported probabilities. The SVM score is a decision margin and must not be interpreted as a confidence percentage. Inference times are reported per model when available.

## Large local assets and GitHub

The repository `.gitignore` intentionally excludes the complete `models/` and `dataset/` directories from regular Git commits. The original local artifacts have not been deleted or changed.

| Local artifact | Size | SHA-256 |
| --- | ---: | --- |
| `models/hog_knn_model.pkl` | 145,171,246 bytes (138.45 MiB) | `545AD500755AB42027DC623752C13AD008022419BD927CC31B8131AEA9E37BFC` |
| `models/hog_svm_model.pkl` | 130,223,597 bytes (124.17 MiB) | `84E46210C937A426D906AAAF8648CC57BF63DBC40A2D687CA37183BB43A4463F` |
| `models/steel_cnn_model.pth` | 420,880 bytes | `02566475D699B5559569098B586F48D57C4CAD2916ADDCB95A546AD55999077D` |

The SVM and KNN files exceed GitHub's 100 MB regular-file limit. For a future public distribution, use Git LFS or a dedicated model-artifact host and verify downloads against the SHA-256 values above. Do not commit credentials or access tokens. The raw dataset directory is also excluded to avoid publishing the full training corpus; small site samples, result CSVs, and graph outputs remain included.

## Screenshots

No website screenshots have been added yet. Add genuine captures from the running application here before presenting the repository.

## Demo video

**Video link:** _Add the published demonstration video URL here._

## Project links

- **Public website:** _Add the website URL after deployment._
- **Demo video:** _Add the video URL after publication._

## GitHub Desktop publishing

1. Open GitHub Desktop and choose **File → Add Local Repository** to select this project. If it says the directory is not a Git repository, choose **Create a New Repository**, select this folder, and use the repository name `steel-defect-detection-ai`.
2. Set the description to **AI-powered steel surface defect detection using CNN, SVM and KNN.**
3. Review the files shown for the initial commit. Confirm `.env.local`, `.venv/`, `node_modules/`, `.next/`, `dataset/`, and `models/` are excluded. Do not force-add large model files or private environment files.
4. Commit the source, README, lockfile, Python dependency file, result CSVs, and graph images.
5. Choose **Publish repository**. Select public/private visibility as appropriate and verify the repository name and description before publishing.

## Author

**Adnen Ben Abdallah**
