// 图片搜索测试文件
import axios from 'axios';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

const SERPER_API_URL = 'https://google.serper.dev/search';
const SERPER_API_KEY = process.env.VITE_SERPER_API_KEY || '';

/**
 * 测试图片搜索功能
 * @param query 搜索关键词
 * @returns 搜索结果
 */
async function testImageSearch(query: string): Promise<any> {
  try {
    console.log(`正在搜索图片: ${query}...`);
    
    const response = await axios.post(
      SERPER_API_URL + '/images',
      { 
        q: query, 
        gl: 'cn', 
        hl: 'zh-cn', 
        searchType: 'images', 
        num: 5 
      },
      { 
        headers: { 'X-API-KEY': SERPER_API_KEY } 
      }
    );
    
    console.log('搜索结果状态码:', response.status);
    
    // 输出前5张图片的URL
    if (response.data && response.data.images && response.data.images.length > 0) {
      console.log(`找到 ${response.data.images.length} 张图片`);
      response.data.images.forEach((image: any, index: number) => {
        console.log(`图片 ${index + 1}: ${image.imageUrl}`);
      });
      
      return response.data.images;
    } else {
      console.log('没有找到任何图片');
      return [];
    }
  } catch (error) {
    console.error('图片搜索失败:', error);
    throw error;
  }
}

// 测试执行函数
async function runTests() {
  try {
    // 测试用例1: 搜索人物照片
    console.log('===== 测试1: 搜索人物照片 =====');
    const results1 = await testImageSearch('马云 高清照片');
    if (results1.length > 0) {
      console.log('第一张图片URL:', results1[0].imageUrl);
    }
    console.log('测试1完成\n');

    // 测试用例2: 搜索产品图片
    console.log('===== 测试2: 搜索产品图片 =====');
    const results2 = await testImageSearch('iPhone 16 图片');
    if (results2.length > 0) {
      console.log('第一张图片URL:', results2[0].imageUrl);
    }
    console.log('测试2完成\n');

    // 测试用例3: 搜索风景图片
    console.log('===== 测试3: 搜索风景图片 =====');
    const results3 = await testImageSearch('杭州西湖风景');
    if (results3.length > 0) {
      console.log('第一张图片URL:', results3[0].imageUrl);
    }
    console.log('测试3完成\n');

    console.log('所有测试完成!');
  } catch (error) {
    console.error('测试过程中出现错误:', error);
  }
}

// 执行测试
runTests(); 