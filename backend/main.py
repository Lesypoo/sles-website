from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import auth, tracks, store, early_access

app = FastAPI(title="$les API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://sles.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,         prefix="/auth",         tags=["auth"])
app.include_router(tracks.router,       prefix="/tracks",       tags=["tracks"])
app.include_router(store.router,        prefix="/store",        tags=["store"])
app.include_router(early_access.router, prefix="/early-access", tags=["early-access"])

@app.get("/")
def root():
    return {"status": "ok", "message": "// $les api online"}
