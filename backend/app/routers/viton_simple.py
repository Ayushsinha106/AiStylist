from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from pathlib import Path
import hashlib

router = APIRouter(prefix="/api/viton", tags=["VITON-HD"])

# Adjust .parents[n] depending on where this router file is located
# Example: if file is app/api/viton.py, parents[2] is the project root containing app/
BASE_DIR = Path(__file__).resolve().parents[1]
STATIC_DIR = BASE_DIR  / "static"
TEST_DATA_PATH = STATIC_DIR  / "datasets" /"test"
DUMMY_RESULTS_DIR = STATIC_DIR / "datasets" / "results"

DUMMY_RESULTS_DIR.mkdir(parents=True, exist_ok=True)
DEFAULT_DUMMY_IMAGE = "00891_01430_00.jpg"


def _resolve_dummy_filename(person_id: str | None, cloth_id: str | None) -> str:
    """Return a matching dummy image if present, otherwise fall back to DEFAULT_DUMMY_IMAGE."""
    if person_id and cloth_id:
        person_base = person_id.split("_")[0]
        cloth_stem = Path(cloth_id).stem
        pair_filename = f"{person_base}_{cloth_stem}.jpg"
        if (DUMMY_RESULTS_DIR / pair_filename).exists():
            return pair_filename

    if (DUMMY_RESULTS_DIR / DEFAULT_DUMMY_IMAGE).exists():
        return DEFAULT_DUMMY_IMAGE

    # Fallback to any .jpg inside dummy_results if dummy_result.jpg wasn't named that
    jpgs = sorted(DUMMY_RESULTS_DIR.glob("*.jpg"))
    if jpgs:
        return jpgs[0].name

    raise HTTPException(
        status_code=404,
        detail=f"No dummy result image found in {DUMMY_RESULTS_DIR}",
    )


@router.get("/test-image/{image_id}")
async def get_test_image(image_id: str):
    """Get test person image"""
    image_path = TEST_DATA_PATH / "image" / f"{image_id}.jpg"
    if not image_path.exists():
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(
        str(image_path),
        media_type="image/jpeg",
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Access-Control-Allow-Headers": "*",
        },
    )


@router.get("/test-cloth/{cloth_id}")
async def get_test_cloth(cloth_id: str):
    """Get test cloth image"""
    cloth_path = TEST_DATA_PATH / "cloth" / f"{cloth_id}.jpg"
    if not cloth_path.exists():
        raise HTTPException(status_code=404, detail="Cloth not found")
    return FileResponse(
        str(cloth_path),
        media_type="image/jpeg",
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Access-Control-Allow-Headers": "*",
        },
    )


@router.post("/try-on")
async def try_on(data: dict):
    """Return a dummy try-on result from app/static/viton/dummy_results"""
    person_id = data.get("person_id")
    cloth_id = data.get("cloth_id")

    if not person_id or not cloth_id:
        raise HTTPException(status_code=400, detail="Missing person_id or cloth_id")

    result_filename = _resolve_dummy_filename(person_id, cloth_id)
    return {
        "success": True,
        "dummy": True,
        "result_url": f"/api/viton/result/{result_filename}",
        "static_url": f"/static/viton/dummy_results/{result_filename}",
    }


@router.post("/upload-try-on")
async def upload_try_on(
    person_image: UploadFile = File(...),
    cloth_image: UploadFile = File(...),
):
    """Accept uploaded images and return a dummy try-on result without requiring dataset match"""
    person_content = await person_image.read()
    cloth_content = await cloth_image.read()

    person_id = None
    cloth_id = None

    # Optional: still detect IDs if the uploaded files match test images
    person_hash = hashlib.md5(person_content).hexdigest()
    image_dir = TEST_DATA_PATH / "image"
    if image_dir.exists():
        for img_file in image_dir.glob("*.jpg"):
            if hashlib.md5(img_file.read_bytes()).hexdigest() == person_hash:
                person_id = img_file.stem
                break

    cloth_hash = hashlib.md5(cloth_content).hexdigest()
    cloth_dir = TEST_DATA_PATH / "cloth"
    if cloth_dir.exists():
        for cloth_file in cloth_dir.glob("*.jpg"):
            if hashlib.md5(cloth_file.read_bytes()).hexdigest() == cloth_hash:
                cloth_id = cloth_file.stem
                break

    result_filename = _resolve_dummy_filename(person_id, cloth_id)
    return {
        "success": True,
        "dummy": True,
        "result_url": f"/api/viton/result/{result_filename}",
        "static_url": f"/static/viton/dummy_results/{result_filename}",
    }


@router.get("/result/{filename}")
async def get_result(filename: str):
    """Serve result image from app/static/viton/dummy_results"""
    safe_name = Path(filename).name  # prevent path traversal
    file_path = DUMMY_RESULTS_DIR / safe_name
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Result not found")
    return FileResponse(
        str(file_path),
        media_type="image/jpeg",
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Access-Control-Allow-Headers": "*",
        },
    )