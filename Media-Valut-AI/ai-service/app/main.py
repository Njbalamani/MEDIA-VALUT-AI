from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io, hashlib

app = FastAPI(title="MediaVault AI Service", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

DISCLAIMER = "AI analysis is a heuristic signal for discovery only. It is NOT proof of copyright infringement or legal ownership."

@app.get("/health")
def health():
    return {"status": "ok", "service": "mediavault-ai", "disclaimer": DISCLAIMER}

def _phash_like(img: Image.Image) -> str:
    img = img.convert("L").resize((16, 16))
    pixels = list(img.getdata())
    avg = sum(pixels) / len(pixels)
    bits = ''.join('1' if p > avg else '0' for p in pixels)
    return hex(int(bits, 2))[2:].rjust(64, '0')

@app.post("/analyze")
async def analyze(file: UploadFile = File(...), filename: str = Form(""), contentType: str = Form("")):
    content = await file.read()
    size = len(content)
    sha = hashlib.sha256(content).hexdigest()
    kind = (contentType or file.content_type or "").lower()
    name = filename or file.filename or "upload"
    result = {
        "status": "ok",
        "filename": name,
        "contentType": kind,
        "sizeBytes": size,
        "sha256": sha,
        "disclaimer": DISCLAIMER
    }
    if kind.startswith("image/"):
        try:
            img = Image.open(io.BytesIO(content))
            w, h = img.size
            result.update({
                "mediaKind": "image",
                "width": w,
                "height": h,
                "format": img.format,
                "mode": img.mode,
                "perceptualHash": _phash_like(img),
                "suggestedTags": ["image", f"{w}x{h}", (img.format or "unknown").lower()],
                "similarityNote": "Perceptual hash can be used for similarity-based discovery; not infringement proof."
            })
        except Exception as e:
            result.update({"mediaKind": "image", "error": f"Image parse failed: {type(e).__name__}"})
    elif kind.startswith("audio/"):
        result.update({"mediaKind": "audio", "suggestedTags": ["audio"], "metadataNote": "Basic audio metadata extraction placeholder; full waveform analysis can be added."})
    elif kind.startswith("video/"):
        result.update({"mediaKind": "video", "suggestedTags": ["video"], "metadataNote": "Basic video metadata extraction placeholder; frame sampling can be added."})
    else:
        result.update({"mediaKind": "document", "suggestedTags": ["document"]})
    return result
