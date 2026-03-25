import os
import shutil
import zipfile
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from ultralytics import YOLO

app = FastAPI(title="Photonics Training API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = "./models"
DATASET_DIR = "./datasets"
EXPORT_DIR = "./exports"  # NEW: Directory to hold the zipped graphs

training_state = {
    "status": "idle",
    "current_epoch": 0,
    "total_epochs": 0,
    "error": None
}

def run_training_task(epochs: int, batch_size: int, imgsz: int, base_model_name: str, custom_model_name: str):
    global training_state
    training_state.update({"status": "training", "current_epoch": 0, "total_epochs": epochs, "error": None})

    try:
        data_yaml_path = os.path.join(DATASET_DIR, "latest_dataset", "data.yaml")
        if not os.path.exists(data_yaml_path):
            raise Exception("data.yaml not found in the extracted dataset!")

        model = YOLO(base_model_name)

        def on_train_epoch_end(trainer):
            training_state["current_epoch"] = trainer.epoch + 1

        model.add_callback("on_train_epoch_end", on_train_epoch_end)

        # Run the training
        model.train(
            data=data_yaml_path,
            epochs=epochs,
            batch=batch_size,
            imgsz=imgsz,
            project=MODEL_DIR,
            name="new_training_run",
            exist_ok=True
        )

        # 1. NAME SANITIZATION: Strip the '.pt' if the user accidentally added it
        clean_name = custom_model_name.strip()
        if clean_name.endswith('.pt'):
            clean_name = clean_name[:-3]

        save_dir = str(model.trainer.save_dir)
        best_weights = os.path.join(save_dir, "weights", "best.pt")

        # 2. MOVE THE MODEL: Put best.pt in the models folder with the clean name
        os.makedirs(MODEL_DIR, exist_ok=True)
        final_model_path = os.path.join(MODEL_DIR, f"{clean_name}.pt")
        
        if os.path.exists(best_weights):
            shutil.copy(best_weights, final_model_path)
        else:
            raise Exception(f"Could not find best.pt at {best_weights}")

        # 3. ZIP THE RESULTS: Package the graphs/CSVs into exports/<clean_name>.zip
        os.makedirs(EXPORT_DIR, exist_ok=True)
        export_zip_base = os.path.join(EXPORT_DIR, clean_name) 
        # shutil.make_archive automatically adds the '.zip' extension
        shutil.make_archive(export_zip_base, 'zip', save_dir)

        # 4. CLEANUP: Delete datasets and raw YOLO runs
        for filename in os.listdir(DATASET_DIR):
            file_path = os.path.join(DATASET_DIR, filename)
            try:
                if os.path.isfile(file_path) or os.path.islink(file_path):
                    os.unlink(file_path)
                elif os.path.isdir(file_path):
                    shutil.rmtree(file_path)
            except Exception as e:
                print(f"Dataset cleanup failed: {e}")

        if os.path.exists(save_dir):
            shutil.rmtree(save_dir)
            
        if os.path.exists("runs"):
            shutil.rmtree("runs", ignore_errors=True)

        training_state["status"] = "completed"

    except Exception as e:
        training_state.update({"status": "failed", "error": str(e)})

@app.post("/upload-dataset")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith('.zip'):
        raise HTTPException(status_code=400, detail="Only .zip allowed.")
    
    os.makedirs(DATASET_DIR, exist_ok=True)
    zip_path = os.path.join(DATASET_DIR, file.filename)
    extract_path = os.path.join(DATASET_DIR, "latest_dataset")
    
    if os.path.exists(extract_path):
        shutil.rmtree(extract_path)
    
    with open(zip_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    try:
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(extract_path)
    except zipfile.BadZipFile:
        os.remove(zip_path)
        raise HTTPException(status_code=400, detail="Corrupted zip file.")
        
    return {"status": "success", "message": "Extracted successfully."}

@app.post("/train")
async def start_training(
    background_tasks: BackgroundTasks,
    epochs: int = Form(10),
    batch_size: int = Form(8),
    imgsz: int = Form(640),
    base_model: str = Form("yolov8n-obb.pt"),
    custom_model_name: str = Form("my_custom_model") 
):
    global training_state
    if training_state["status"] == "training":
        raise HTTPException(status_code=400, detail="Training already running.")

    background_tasks.add_task(run_training_task, epochs, batch_size, imgsz, base_model, custom_model_name)
    return {"status": "success", "message": "Training started."}

@app.get("/training-status")
async def get_training_status():
    return training_state

# NEW: The Download Endpoint!
@app.get("/export/{model_name}")
async def download_export(model_name: str):
    """Allows the frontend to download the zipped training graphs."""
    file_path = os.path.join(EXPORT_DIR, f"{model_name}.zip")
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Export zip not found.")
    
    return FileResponse(
        path=file_path, 
        filename=f"{model_name}_results.zip", 
        media_type='application/zip'
    )