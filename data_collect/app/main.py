from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Any
from sqlalchemy.orm import Session
from models import SearchCache
from utils.db import DatabaseManager
from config import DB_CONFIG

app = FastAPI()

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 数据库连接
db_url = f"mysql+mysqlconnector://{DB_CONFIG['user']}:{DB_CONFIG['password']}@{DB_CONFIG['host']}/{DB_CONFIG['database']}"
db = DatabaseManager(db_url)

class SearchCacheRequest(BaseModel):
    query: str
    company_name: str
    search_type: str
    result_data: dict

@app.get("/search/cache")
async def get_cache(company_name: str, search_type: str):
    session: Session = db.get_session()
    try:
        cache = session.query(SearchCache).filter(
            SearchCache.company_name == company_name,
            SearchCache.search_type == search_type
        ).first()
        
        if cache:
            return cache
        return None
    finally:
        session.close()

@app.post("/search/cache")
async def create_cache(cache_request: SearchCacheRequest):
    session: Session = db.get_session()
    try:
        # 检查是否已存在
        existing_cache = session.query(SearchCache).filter(
            SearchCache.company_name == cache_request.company_name,
            SearchCache.search_type == cache_request.search_type
        ).first()
        
        if existing_cache:
            # 更新现有缓存
            existing_cache.result_data = cache_request.result_data
            existing_cache.updated_at = datetime.utcnow()
        else:
            # 创建新缓存
            new_cache = SearchCache(
                query=cache_request.query,
                company_name=cache_request.company_name,
                search_type=cache_request.search_type,
                result_data=cache_request.result_data
            )
            session.add(new_cache)
        
        session.commit()
        return {"message": "Cache updated successfully"}
    except Exception as e:
        session.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        session.close()