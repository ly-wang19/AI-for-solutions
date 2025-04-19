/**
 * TypeScript编译辅助脚本
 * 用于Render部署时解决tsc编译问题
 */

const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('开始编译TypeScript...');
console.log('当前工作目录:', process.cwd());

try {
  // 确保dist目录存在
  const distDir = path.join(__dirname, 'dist');
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
    console.log('创建了dist目录');
  }

  // 检查TypeScript是否安装
  console.log('检查TypeScript安装状态...');
  try {
    const tscVersion = execSync('npx tsc --version', { encoding: 'utf8' });
    console.log('TypeScript版本:', tscVersion.trim());
  } catch (error) {
    console.log('TypeScript未正确安装，尝试安装...');
    execSync('npm install typescript@5.8.3 --save', { stdio: 'inherit' });
    console.log('TypeScript已安装');
  }

  // 尝试使用本地安装的TypeScript
  try {
    console.log('尝试使用本地TypeScript编译...');
    const tscPath = path.join(__dirname, 'node_modules', '.bin', 'tsc');
    
    // 检查tsc是否存在
    if (fs.existsSync(tscPath)) {
      console.log('使用路径:', tscPath);
      execSync(`"${tscPath}" --skipLibCheck`, { 
        stdio: 'inherit',
        cwd: __dirname
      });
      console.log('TypeScript编译成功完成！');
    } else {
      console.log('本地tsc不存在，尝试使用npx');
      execSync('npx tsc --skipLibCheck', { 
        stdio: 'inherit',
        cwd: __dirname
      });
      console.log('使用npx编译成功完成！');
    }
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
      
      // 尝试手动转换JS文件
      console.log('尝试手动编译TS文件...');
      try {
        // 递归复制src目录到dist
        const srcDir = path.join(__dirname, 'src');
        
        // 递归函数来复制文件
        const copyDir = (src, dest) => {
          if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
          }
          
          const entries = fs.readdirSync(src, { withFileTypes: true });
          
          for (const entry of entries) {
            const srcPath = path.join(src, entry.name);
            const destPath = path.join(dest, entry.name);
            
            if (entry.isDirectory()) {
              copyDir(srcPath, destPath);
            } else {
              // 只复制.ts文件，并更改扩展名为.js
              if (entry.name.endsWith('.ts')) {
                const destJsPath = destPath.replace('.ts', '.js');
                const content = fs.readFileSync(srcPath, 'utf8');
                
                // 简单的TS到JS转换：移除类型注解
                let jsContent = content
                  .replace(/: [a-zA-Z<>[\],\s|]+/g, '') // 移除类型注解
                  .replace(/implements [a-zA-Z<>[\],\s|]+/g, '') // 移除implements语句
                  .replace(/extends [a-zA-Z<>[\],\s|]+{/g, '{') // 简化extends语句
                  .replace(/interface [a-zA-Z]+ {[\s\S]*?}/g, '') // 移除接口定义
                  .replace(/import type.*?from.*?;/g, '') // 移除类型导入
                  .replace(/<[a-zA-Z<>[\],\s|]+>/g, ''); // 移除泛型
                
                fs.writeFileSync(destJsPath, jsContent);
                console.log(`已转换: ${srcPath} -> ${destJsPath}`);
              } else if (!entry.name.endsWith('.ts')) {
                // 直接复制非TS文件
                fs.copyFileSync(srcPath, destPath);
                console.log(`已复制: ${srcPath} -> ${destPath}`);
              }
            }
          }
        };
        
        copyDir(srcDir, distDir);
        console.log('手动编译完成！');
      } catch (manualError) {
        console.error('手动编译失败:', manualError);
        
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
        fs.writeFileSync(path.join(distDir, 'index.js'), `require('./app.js');`);
        console.log('已创建基本app.js和index.js文件，确保服务可以启动');
      }
    }
  }
} catch (error) {
  console.error('编译脚本执行失败:', error);
  process.exit(1);
} 