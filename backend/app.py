"""
RealityGuard AI — FastAPI entry point.
Mounts all analysis routers and configures CORS for frontend access.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

from backend.routes.image_routes import router as image_router
from backend.routes.text_routes import router as text_router
from backend.routes.url_routes import router as url_router

app = FastAPI(
    title="RealityGuard AI",
    description="Media authenticity detection API",
    version="1.0.0",
)

# ── CORS ─────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Mount routers ────────────────────────────────────────────
app.include_router(image_router, tags=["Image Analysis"])
app.include_router(text_router, tags=["Text Analysis"])
app.include_router(url_router, tags=["URL Analysis"])


@app.get("/api/health")
async def health():
    return {"status": "healthy"}

# ── Mount Frontend ───────────────────────────────────────────
# Serve the React app from the dist directory
frontend_dist = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.isdir(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        index_path = os.path.join(frontend_dist, "index.html")
        # Ensure we always return index.html for React Router to handle
        return FileResponse(index_path)
