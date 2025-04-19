// 后端服务入口点
// 如果TypeScript编译失败，Render会尝试运行这个文件

console.log('开始加载后端服务...');
console.log('当前工作目录:', process.cwd());
console.log('Node.js版本:', process.version);
console.log('系统环境:', process.env.NODE_ENV || '未设置');

// 列出文件
try {
  const fs = require('fs');
  const path = require('path');
  
  console.log('检查dist目录:');
  const distPath = path.join(__dirname, 'dist');
  
  if (fs.existsSync(distPath)) {
    const files = fs.readdirSync(distPath);
    console.log('dist目录文件列表:', files);
  } else {
    console.log('警告: dist目录不存在');
  }
} catch (fsError) {
  console.error('文件系统操作失败:', fsError);
}

// 尝试运行编译脚本
try {
  console.log('尝试运行编译脚本...');
  require('./compile.js');
} catch (compileError) {
  console.error('编译脚本执行失败:', compileError);
}

try {
  // 尝试加载index.js
  console.log('尝试加载 dist/index.js');
  require('./dist/index.js');
} catch (error) {
  console.error('加载 dist/index.js 失败:', error);
  console.error('错误详情:', error.stack);
  
  try {
    // 备用方案：尝试加载app.js
    console.log('尝试备用方案: 加载 dist/app.js');
    require('./dist/app.js');
  } catch (appError) {
    console.error('加载 dist/app.js 也失败:', appError);
    console.error('错误详情:', appError.stack);
    
    // 最后的备用方案：启动一个简单的Express服务器
    console.log('启动最小化Express服务...');
    try {
      const express = require('express');
      const cors = require('cors');
      const app = express();
      const port = process.env.PORT || 10000;
      
      app.use(cors());
      app.use(express.json());
      
      app.get('/', (req, res) => {
        res.json({
          status: 'emergency',
          message: '应急模式 - 主服务加载失败',
          serverTime: new Date().toISOString(),
          nodeVersion: process.version,
          environment: process.env.NODE_ENV || '未设置'
        });
      });
      
      // 添加健康检查端点
      app.get('/health', (req, res) => {
        res.status(200).json({ status: 'up' });
      });
      
      // 添加调试端点
      app.get('/debug', (req, res) => {
        res.json({
          env: process.env,
          cwd: process.cwd(),
          dirname: __dirname,
          nodeVersion: process.version,
          platform: process.platform,
          arch: process.arch,
          time: new Date().toISOString()
        });
      });
      
      app.listen(port, '0.0.0.0', () => {
        console.log(`应急服务在端口 ${port} 启动成功`);
      });
    } catch (expressError) {
      console.error('启动应急Express服务也失败:', expressError);
      console.error('错误详情:', expressError.stack);
      console.log('无法启动任何服务，程序将退出');
    }
  }
} 