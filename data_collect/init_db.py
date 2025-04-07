from models import Base
from utils.db import DatabaseManager
from config import DB_CONFIG
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from models import Company

def create_database():
    # Create engine without database name
    engine_url = f"mysql+mysqlconnector://{DB_CONFIG['user']}:{DB_CONFIG['password']}@{DB_CONFIG['host']}"
    engine = create_engine(engine_url)
    
    # Create database if it doesn't exist
    with engine.connect() as conn:
        conn.execute(text(f"CREATE DATABASE IF NOT EXISTS {DB_CONFIG['database']}"))
        print(f"Database '{DB_CONFIG['database']}' created successfully!")

def init_tables():
    # Create database URL with database name
    db_url = f"mysql+mysqlconnector://{DB_CONFIG['user']}:{DB_CONFIG['password']}@{DB_CONFIG['host']}/{DB_CONFIG['database']}"
    
    # Initialize database
    db_manager = DatabaseManager(db_url)
    db_manager.init_db()
    
    # 创建session
    engine = create_engine(db_url)
    Session = sessionmaker(bind=engine)
    session = Session()
    
    # 添加测试数据
    test_companies = [
        Company(
            stock_code="600519",
            company_name="贵州茅台",
            industry="白酒",
            business_scope="白酒生产和销售"
        ),
        Company(
            stock_code="000858",
            company_name="五粮液",
            industry="白酒",
            business_scope="白酒生产和销售"
        ),
        Company(
            stock_code="000001",
            company_name="平安银行",
            industry="银行",
            business_scope="银行业务"
        )
    ]
    
    # 检查并添加公司数据
    for company in test_companies:
        existing = session.query(Company).filter_by(stock_code=company.stock_code).first()
        if not existing:
            session.add(company)
    
    session.commit()
    session.close()
    print("Database tables created successfully!")

if __name__ == "__main__":
    try:
        create_database()
        init_tables()
        print("Database initialization completed!")
    except Exception as e:
        print(f"Error during database initialization: {e}")