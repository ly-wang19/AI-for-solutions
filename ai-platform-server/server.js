// 后端服务入口点
// 如果TypeScript编译失败，Render会尝试运行这个文件

console.log('开始加载后端服务...');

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
  
  try {
    // 备用方案：尝试加载app.js
    console.log('尝试备用方案: 加载 dist/app.js');
    require('./dist/app.js');
  } catch (appError) {
    console.error('加载 dist/app.js 也失败:', appError);
    
    // 最后的备用方案：启动一个简单的Express服务器
    console.log('启动最小化Express服务...');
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
        serverTime: new Date().toISOString()
      });
    });
    
    app.listen(port, '0.0.0.0', () => {
      console.log(`应急服务在端口 ${port} 启动成功`);
    });
  }
} 