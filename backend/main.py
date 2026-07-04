from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routes.dashboard import router as dashboard_router
from backend.routes.insight import router as insight_router
from backend.routes.recommendation import router as recommendation_router

app = FastAPI(title="Recommendation Engine API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
    ],

    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recommendation_router)
app.include_router(insight_router)
app.include_router(dashboard_router)


@app.get("/")
def read_root():
    return {"message": "Recommendation Engine API is running"}
