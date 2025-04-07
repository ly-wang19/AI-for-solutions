import aiohttp
import asyncio
from bs4 import BeautifulSoup
from datetime import datetime
from fake_useragent import UserAgent
from pathlib import Path
import os
import ssl
from tqdm import tqdm

class ResearchCrawler:
    def __init__(self, db_session):
        self.session = db_session
        self.ua = UserAgent()
        self.base_path = Path("data/pdfs")
        self.base_path.mkdir(parents=True, exist_ok=True)
        # 创建SSL上下文
        self.ssl_context = ssl.create_default_context()
        self.ssl_context.check_hostname = False
        self.ssl_context.verify_mode = ssl.CERT_NONE

    async def fetch_page(self, url):
        """获取页面内容"""
        headers = {'User-Agent': self.ua.random}
        async with aiohttp.ClientSession() as session:
            try:
                async with session.get(url, headers=headers, ssl=self.ssl_context) as response:
                    if response.status == 200:
                        # 对于同花顺网站使用GBK编码
                        if "10jqka.com.cn" in url:
                            content = await response.read()
                            return content.decode('gbk', errors='ignore')
                        return await response.text()
                    return None
            except Exception as e:
                print(f"Error fetching {url}: {e}")
                return None

    async def download_pdf(self, url, stock_code):
        """下载PDF文件"""
        file_name = f"{stock_code}_{datetime.now().strftime('%Y%m%d%H%M%S')}.pdf"
        file_path = self.base_path / stock_code / file_name
        file_path.parent.mkdir(exist_ok=True)
        
        headers = {'User-Agent': self.ua.random}
        async with aiohttp.ClientSession() as session:
            try:
                async with session.get(url, headers=headers, ssl=self.ssl_context) as response:
                    if response.status == 200:
                        with open(file_path, 'wb') as f:
                            while True:
                                chunk = await response.content.read(8192)
                                if not chunk:
                                    break
                                f.write(chunk)
                        return str(file_path)
            except Exception as e:
                print(f"Error downloading PDF from {url}: {e}")
        return None

    async def crawl_eastmoney(self, stock_code):
        """爬取东方财富研报"""
        # 使用东方财富研报API
        api_url = f"https://data.eastmoney.com/report/api/info/list?code={stock_code}&pageSize=50&pageNo=1"
        print(f"正在访问东方财富研报API: {api_url}")
        
        headers = {
            'User-Agent': self.ua.random,
            'Referer': f'http://data.eastmoney.com/report/{stock_code}.html',
            'Accept': 'application/json',
            'Origin': 'http://data.eastmoney.com',
            'Host': 'data.eastmoney.com',
            'Connection': 'keep-alive'
        }
        
        async with aiohttp.ClientSession() as session:
            try:
                async with session.get(api_url, headers=headers, ssl=self.ssl_context) as response:
                    if response.status == 200:
                        data = await response.json()
                        if isinstance(data, dict) and 'data' in data:
                            reports = data['data']
                            print(f"东方财富找到 {len(reports)} 份研报")
                            
                            for report in reports:
                                try:
                                    title = report.get('title', '')
                                    publish_date = report.get('publishDate', '')[:10]  # 只取日期部分
                                    institution = report.get('orgName', '')
                                    rating = report.get('rate', '')
                                    pdf_url = report.get('attachUrl', '')
                                    
                                    if not pdf_url:
                                        print(f"未找到PDF链接: {title}")
                                        continue
                                    
                                    print(f"处理研报: {title}")
                                    
                                    # 下载PDF
                                    pdf_path = await self.download_pdf(pdf_url, stock_code)
                                    if not pdf_path:
                                        print(f"PDF下载失败: {pdf_url}")
                                        continue
                                    
                                    # 保存到数据库
                                    research_report = ResearchReport(
                                        stock_code=stock_code,
                                        title=title,
                                        publish_date=datetime.strptime(publish_date, '%Y-%m-%d'),
                                        institution=institution,
                                        rating=rating,
                                        pdf_url=pdf_url,
                                        pdf_path=pdf_path
                                    )
                                    self.session.add(research_report)
                                    self.session.commit()
                                    print(f"成功保存研报: {title}")
                                    
                                except Exception as e:
                                    print(f"处理研报时出错: {e}")
                                    continue
                        else:
                            print("API返回数据格式不正确")
                    else:
                        print(f"API请求失败: {response.status}")
            except Exception as e:
                print(f"访问API出错: {e}")
    
    async def crawl_10jqka(self, stock_code):
        """爬取同花顺研报"""
        # 使用同花顺研报页面
        base_url = f"http://basic.10jqka.com.cn/{stock_code}/research.html"
        print(f"正在访问同花顺研报页面: {base_url}")
        
        headers = {
            'User-Agent': self.ua.random,
            'Referer': f'http://basic.10jqka.com.cn/{stock_code}/',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            'Connection': 'keep-alive',
            'Host': 'basic.10jqka.com.cn'
        }
        
        async with aiohttp.ClientSession() as session:
            try:
                async with session.get(base_url, headers=headers, ssl=self.ssl_context) as response:
                    if response.status == 200:
                        content = await response.read()
                        html = content.decode('gbk', errors='ignore')
                        
                        soup = BeautifulSoup(html, 'html.parser')
                        
                        # 尝试多个可能的选择器
                        report_items = []
                        selectors = [
                            'div.research-report-list',
                            'div.worth_list',
                            'div#research',
                            'table.tableTab'
                        ]
                        
                        for selector in selectors:
                            report_div = soup.select_one(selector)
                            if report_div:
                                if selector == 'table.tableTab':
                                    report_items = report_div.find_all('tr')[1:]  # 跳过表头
                                else:
                                    report_items = report_div.find_all('div', class_='item')
                                if report_items:
                                    break
                        
                        if not report_items:
                            print("未找到研报列表，页面内容：")
                            print(html[:500])  # 只打印前500个字符
                            return
                        
                        print(f"同花顺找到 {len(report_items)} 份研报")
                        
                        for item in report_items:
                            try:
                                # 根据不同的页面结构解析数据
                                if isinstance(item, dict):  # API返回的JSON数据
                                    title = item.get('title', '')
                                    publish_date = item.get('date', '')
                                    institution = item.get('org', '')
                                    pdf_url = item.get('url', '')
                                else:  # HTML页面解析
                                    title_elem = item.find('a') or item.find('td', class_='title')
                                    if not title_elem:
                                        continue
                                        
                                    title = title_elem.get_text(strip=True)
                                    pdf_url = title_elem.get('href', '')
                                    
                                    # 尝试获取发布日期
                                    date_elem = item.find('span', class_='date') or item.find('td', class_='time')
                                    publish_date = date_elem.get_text(strip=True) if date_elem else datetime.now().strftime('%Y-%m-%d')
                                    
                                    # 尝试获取机构名称
                                    org_elem = item.find('span', class_='org') or item.find('td', class_='org')
                                    institution = org_elem.get_text(strip=True) if org_elem else ''
                                
                                if not pdf_url:
                                    print(f"未找到PDF链接: {title}")
                                    continue
                                
                                # 确保PDF URL是完整的
                                if not pdf_url.startswith('http'):
                                    pdf_url = f"http://basic.10jqka.com.cn{pdf_url}"
                                
                                print(f"处理研报: {title}")
                                
                                # 下载PDF
                                pdf_path = await self.download_pdf(pdf_url, stock_code)
                                if not pdf_path:
                                    print(f"PDF下载失败: {pdf_url}")
                                    continue
                                
                                # 保存到数据库
                                research_report = ResearchReport(
                                    stock_code=stock_code,
                                    title=title,
                                    publish_date=datetime.strptime(publish_date, '%Y-%m-%d'),
                                    institution=institution,
                                    rating='',  # 同花顺页面通常没有评级信息
                                    pdf_url=pdf_url,
                                    pdf_path=pdf_path
                                )
                                self.session.add(research_report)
                                self.session.commit()
                                print(f"成功保存研报: {title}")
                                
                            except Exception as e:
                                print(f"处理研报时出错: {e}")
                                continue
                    else:
                        print(f"页面请求失败: {response.status}")
            except Exception as e:
                print(f"访问页面出错: {e}")