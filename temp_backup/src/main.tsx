import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'  
import App from './App'
import { reportApi } from './api/reportApi'

// 初始化API服务
reportApi.init().catch(error => {
  console.error('API初始化失败:', error)
})

// 添加全局错误处理
window.onerror = function(message, source, lineno, colno, error) {
  console.error('全局错误:', { message, source, lineno, colno, error })
  return false
}

// 添加未处理的Promise错误处理
window.onunhandledrejection = function(event) {
  console.error('未处理的Promise错误:', event.reason)
}

console.log('开始执行main.tsx')

try {
  const rootElement = document.getElementById('root')
  console.log('获取到root元素:', rootElement)

  if (!rootElement) {
    console.error('找不到根元素 #root')
    throw new Error('Root element not found')
  }

  console.log('准备创建React根元素')
  const root = createRoot(rootElement)
  console.log('React根元素创建成功，准备渲染App组件')

  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  )
  console.log('React渲染调用完成')
} catch (error) {
  console.error('渲染应用时发生错误:', error)
  // 在页面上显示错误信息
  document.body.innerHTML = `
    <div style="color: red; padding: 20px; font-family: sans-serif;">
      <h1>应用加载出错</h1>
      <pre>${error instanceof Error ? error.stack : String(error)}</pre>
      <p>请检查控制台获取更多信息</p>
    </div>
  `
}

