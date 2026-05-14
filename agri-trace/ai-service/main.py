from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io
import random
import uvicorn

app = FastAPI(title="Agri-Trace AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

grades = ['A', 'B', 'C', 'D']

@app.post("/grade-image")
async def grade_image(file: UploadFile = File(...)):
    # Mock AI: random grade (real: TensorFlow model)
    contents = await file.read()
    image = Image.open(io.BytesIO(contents))
    grade = random.choice(grades)
    confidence = round(random.uniform(0.7, 0.98), 2)
    return {"grade": grade, "confidence": confidence, "details": f"{image.size} image processed"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
