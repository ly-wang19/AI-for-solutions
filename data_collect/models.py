from sqlalchemy import create_engine, Column, Integer, String, Date, Text, DateTime, Float, JSON
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class ResearchReport(Base):
    __tablename__ = 'research_reports'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    stock_code = Column(String(10), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    publish_date = Column(Date, nullable=False)
    institution = Column(String(100), nullable=False)
    rating = Column(String(50))
    content = Column(Text)
    pdf_url = Column(String(255))
    pdf_path = Column(String(255))  # 本地PDF存储路径
    summary = Column(Text)          # 研报摘要
    target_price = Column(Float)    # 目标价格
    industry = Column(String(100))  # 行业分类
    created_at = Column(DateTime, default=datetime.utcnow)

class Company(Base):
    __tablename__ = 'companies'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    stock_code = Column(String(10), nullable=False, unique=True)
    company_name = Column(String(100), nullable=False)
    industry = Column(String(100))
    business_scope = Column(Text)
    listing_date = Column(Date)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class SearchCache(Base):
    __tablename__ = 'search_cache'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    query = Column(String(255), nullable=False, index=True)  # 搜索关键词
    company_name = Column(String(100), index=True)          # 公司名称
    search_type = Column(String(50))                        # 搜索类型
    result_data = Column(JSON)                              # 搜索结果JSON
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    class Config:
        orm_mode = True