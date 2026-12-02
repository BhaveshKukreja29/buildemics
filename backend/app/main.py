import logging
import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.db import init_db
from app.embeddings import warm_up
from app.routers import admin, auth, me, public

logging.basicConfig(level=logging.INFO)
logging.getLogger("httpx").setLevel(logging.WARNING)


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    # Load the embedding model in the background so the first search is fast.
    threading.Thread(target=warm_up, daemon=True).start()
    yield


app = FastAPI(title="Buildemics Directory API", lifespan=lifespan)

for router in (auth.router, me.router, public.router, admin.router):
    app.include_router(router)


@app.get("/health")
def health():
    return {"ok": True}
