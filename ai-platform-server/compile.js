/**
 * TypeScript编译辅助脚本
 * 用于Render部署时解决tsc编译问题
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('开始编译TypeScript...');

try {
  // 确保dist目录存在
  const distDir = path.join(__dirname, 'dist');
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
    console.log('创建了dist目录');
  }

  // 尝试使用本地安装的TypeScript
  try {
    console.log('尝试使用本地TypeScript编译...');
    execSync('npx tsc --skipLibCheck', { 
      stdio: 'inherit',
      cwd: __dirname
    });
    console.log('TypeScript编译成功完成！');
  } catch (localTscError) {
    console.error('本地TypeScript编译失败:', localTscError.message);
    
    // 尝试全局安装的TypeScript
    console.log('尝试使用全局TypeScript...');
    try {
      execSync('npm install -g typescript', { stdio: 'inherit' });
      execSync('tsc --skipLibCheck', { 
        stdio: 'inherit',
        cwd: __dirname
      });
      console.log('使用全局TypeScript编译成功！');
    } catch (globalTscError) {
      console.error('全局TypeScript编译也失败:', globalTscError.message);
      
      // 创建一个基本index.js以确保服务器能启动
      console.log('创建基本app.js文件...');
      const basicAppJs = `
const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    status: 'running',
    message: '应急模式 - TypeScript编译失败，使用基本Express服务',
    serverTime: new Date().toISOString()
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(\`应急服务在端口 \${port} 启动\`);
});
      `;
      
      fs.writeFileSync(path.join(distDir, 'app.js'), basicAppJs);
      console.log('已创建基本app.js文件，确保服务可以启动');
    }
  }
} catch (error) {
  console.error('编译脚本执行失败:', error);
  process.exit(1);
} 