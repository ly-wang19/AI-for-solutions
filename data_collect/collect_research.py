import asyncio
from utils.db import DatabaseManager
from services.research_service import ResearchService
from config import DB_CONFIG

async def main():
    # 初始化数据库连接
    db_url = f"mysql+mysqlconnector://{DB_CONFIG['user']}:{DB_CONFIG['password']}@{DB_CONFIG['host']}/{DB_CONFIG['database']}"
    db_manager = DatabaseManager(db_url)
    session = db_manager.get_session()
    
    
    # 初始化研报服务
    research_service = ResearchService(session)
    
    # 收集所有公司研报
    await research_service.collect_all_companies()
    
    session.close()

if __name__ == "__main__":
    asyncio.run(main())