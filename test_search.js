// 测试Serper API搜索功能
import axios from 'axios';
import * as readline from 'readline';

// 从命令行读取或使用默认值
const API_KEY = process.argv[2] || 'b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e';
console.log(`使用API密钥: ${API_KEY.substring(0, 5)}...${API_KEY.substring(API_KEY.length - 5)}`);

const serperApiUrl = 'https://google.serper.dev/search';

// 创建读取命令行输入的接口
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// 搜索函数
async function search(query) {
  try {
    console.log(`正在搜索: "${query}"...`);
    
    const response = await axios.post(serperApiUrl, 
      { q: query },
      {
        headers: {
          'X-API-KEY': API_KEY,
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10秒超时
      }
    );
    
    if (response.data && response.data.organic) {
      console.log('\n===== 搜索结果 =====');
      response.data.organic.slice(0, 5).forEach((result, index) => {
        console.log(`\n[${index + 1}] ${result.title}`);
        console.log(`链接: ${result.link}`);
        console.log(`摘要: ${result.snippet}`);
      });
      
      console.log('\n===== 搜索状态 =====');
      console.log('状态: 成功');
      console.log(`结果数量: ${response.data.organic.length}`);
      
      if (response.data.relatedSearches) {
        console.log('\n===== 相关搜索 =====');
        response.data.relatedSearches.slice(0, 3).forEach((item, index) => {
          console.log(`- ${item.query}`);
        });
      }
      
      return true;
    } else {
      console.log('API返回了响应，但没有搜索结果数据');
      console.log('返回数据:', JSON.stringify(response.data, null, 2).substring(0, 500) + '...');
      return false;
    }
  } catch (error) {
    console.error('搜索失败:', error.message);
    if (error.response) {
      console.error('状态码:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    return false;
  }
}

// 主函数
async function main() {
  let continueTesting = true;
  
  // 如果有命令行参数，直接搜索
  if (process.argv.length > 3) {
    const query = process.argv.slice(3).join(' ');
    await search(query);
    process.exit(0);
  }
  
  console.log('==== Serper API 搜索测试工具 ====');
  console.log('输入搜索关键词测试API，输入"exit"退出\n');
  
  while (continueTesting) {
    const query = await new Promise(resolve => {
      rl.question('请输入搜索关键词: ', answer => resolve(answer));
    });
    
    if (query.toLowerCase() === 'exit') {
      continueTesting = false;
      break;
    }
    
    await search(query);
    console.log('\n');
  }
  
  rl.close();
  console.log('测试完成，再见!');
}

// 修改为ES模块的启动方式
main().catch(console.error); 