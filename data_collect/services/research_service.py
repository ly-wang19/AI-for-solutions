from models import ResearchReport, Company
from sqlalchemy.orm import Session
from crawlers.research_crawler import ResearchCrawler
import asyncio
from typing import List
from tqdm import tqdm

class ResearchService:
    def __init__(self, db_session: Session):
        self.session = db_session
        self.crawler = ResearchCrawler(db_session)
    
    async def collect_company_research(self, stock_code: str):
        """收集单个公司的研报"""
        try:
            print(f"\n开始收集公司 {stock_code} 的研报...")
            # 从多个数据源收集研报
            await asyncio.gather(
                self.crawler.crawl_eastmoney(stock_code),
                self.crawler.crawl_10jqka(stock_code)
            )
            # 统计该公司的研报数量
            report_count = self.session.query(ResearchReport).filter_by(stock_code=stock_code).count()
            print(f"公司 {stock_code} 的研报收集完成，共获取 {report_count} 份研报")
            return True
        except Exception as e:
            print(f"Error collecting research for {stock_code}: {e}")
            return False
    
    async def collect_all_companies(self):
        """收集所有上市公司的研报"""
        companies = self.session.query(Company).all()
        print(f"\n开始收集 {len(companies)} 家公司的研报...")
        
        total_reports_before = self.session.query(ResearchReport).count()
        for company in tqdm(companies):
            await self.collect_company_research(company.stock_code)
        
        total_reports_after = self.session.query(ResearchReport).count()
        new_reports = total_reports_after - total_reports_before
        print(f"\n本次共新增 {new_reports} 份研报")