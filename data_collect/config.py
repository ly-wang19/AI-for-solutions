import os
from dotenv import load_dotenv

load_dotenv()

# Database configuration
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_NAME', 'research_reports'),
}

# Crawler configuration
CRAWLER_CONFIG = {
    'retry_times': 3,
    'min_delay': 1,
    'max_delay': 3,
    'timeout': 10,
}

# Proxy list (add your proxy servers here)
PROXY_LIST = []