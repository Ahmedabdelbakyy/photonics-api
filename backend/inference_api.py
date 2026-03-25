import os
import io
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from ultralytics import YOLO

app = FastAPI(title="Photonics Inference API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = "./models"
loaded_models = {}

@app.get("/models")
async def get_models():
    if not os.path.exists(MODEL_DIR):
        os.makedirs(MODEL_DIR)
        return {"models": []}
    models = [f for f in os.listdir(MODEL_DIR) if f.endswith((".pt", ".onnx"))]
    return {"models": models}

@app.post("/predict")
async def predict_image(model_name: str = Form(...), file: UploadFile = File(...)):
    model_path = os.path.join(MODEL_DIR, model_name)
    if not os.path.exists(model_path):
        raise HTTPException(status_code=404, detail="Model not found.")

    if model_name not in loaded_models:
        loaded_models[model_name] = YOLO(model_path)
    
    model = loaded_models[model_name]

    try:
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file.")

    results = model.predict(image, conf=0.25)
    
    predictions = []
    if len(results) > 0 and results[0].obb is not None:
        obb = results[0].obb
        xywhr = obb.xywhr.cpu().numpy() 
        confs = obb.conf.cpu().numpy()
        classes = obb.cls.cpu().numpy()
        names = results[0].names

        for i in range(len(xywhr)):
            predictions.append({
                "class_id": int(classes[i]),
                "class_name": names[int(classes[i])],
                "confidence": float(confs[i]),
                "x_center": float(xywhr[i][0]),
                "y_center": float(xywhr[i][1]),
                "width": float(xywhr[i][2]),
                "height": float(xywhr[i][3]),
                "angle": float(xywhr[i][4]) 
            })

    return {"status": "success", "predictions": predictions}

@app.delete("/models/{model_name}")
async def delete_model(model_name: str):
    """Deletes a specific model file from the server."""
    model_path = os.path.join(MODEL_DIR, model_name)
    
    if not os.path.exists(model_path):
        raise HTTPException(status_code=404, detail="Model not found on server.")
    
    try:
        # 1. Delete the physical file from the disk
        os.remove(model_path)
        
        # 2. Unload it from the GPU/Memory if it is currently active
        if model_name in loaded_models:
            del loaded_models[model_name]
            
        return {"status": "success", "message": f"Model '{model_name}' has been deleted."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete model: {str(e)}")