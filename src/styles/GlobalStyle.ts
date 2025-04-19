import { createGlobalStyle } from 'styled-components';

const GlobalStyle = createGlobalStyle`
  :root {
    // 主色调 - 专业、科技感
    --primary: #2E5BFF;
    --primary-light: #4C7DFF;
    --primary-dark: #1A3AA0;
    
    // 背景色 - 简约、清爽
    --background: #F5F6FA;
    --background-light: #FFFFFF;
    --background-dark: #E8E9F0;
    
    // 文字颜色
    --text: #1A1F36;
    --text-secondary: #6B7280;
    --text-disabled: #9CA3AF;
    
    // 功能色
    --success: #10B981;
    --warning: #F59E0B;
    --error: #EF4444;
    --info: #3B82F6;
    
    // 边框和分割线
    --border: #E5E7EB;
    --border-light: #F3F4F6;
    
    // 阴影
    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    --shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
    --shadow-lg: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB',
      'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
    background-color: var(--background);
    color: var(--text);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  // 按钮样式
  button {
    cursor: pointer;
    border: none;
    background: none;
    font-family: inherit;
    
    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }
  }

  // 链接样式
  a {
    color: var(--primary);
    text-decoration: none;
    
    &:hover {
      color: var(--primary-light);
    }
  }

  // 滚动条样式
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  ::-webkit-scrollbar-track {
    background: var(--background-dark);
    border-radius: 3px;
  }

  ::-webkit-scrollbar-thumb {
    background: var(--primary);
    border-radius: 3px;
    
    &:hover {
      background: var(--primary-light);
    }
  }

  // 表单元素样式
  input, textarea, select {
    font-family: inherit;
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 8px 12px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    
    &:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 2px rgba(46, 91, 255, 0.1);
    }
  }

  // 卡片样式
  .card {
    background: var(--background-light);
    border-radius: 8px;
    box-shadow: var(--shadow);
    padding: 24px;
  }
`;

export default GlobalStyle;
