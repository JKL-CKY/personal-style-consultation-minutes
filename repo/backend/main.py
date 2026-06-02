from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, clients, consultations

Base.metadata.create_all(bind=engine)

app = FastAPI(title="个人形象设计咨询系统", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(clients.router)
app.include_router(consultations.router)


@app.get("/")
def root():
    return {
        "message": "个人形象设计咨询系统 API",
        "version": "1.0.0",
        "endpoints": {
            "auth": "/api/auth",
            "clients": "/api/clients",
            "consultations": "/api/consultations"
        }
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
