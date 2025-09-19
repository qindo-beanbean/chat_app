# Discord风格聊天应用

一个类似Discord的私域用户互动功能，支持用户管理、群聊创建和实时消息功能。

## 🚀 功能特点

### 核心功能
- **用户管理**: 用户选择登录、在线状态显示
- **频道管理**: 创建群聊频道、频道成员管理
- **实时聊天**: WebSocket实时消息传输
- **@用户功能**: 支持@提及用户，智能自动完成
- **输入状态**: 实时显示用户输入状态
- **消息历史**: 频道消息历史记录

### UI/UX特色
- **Discord风格设计**: 深色主题，现代化界面
- **响应式布局**: 适配不同屏幕尺寸
- **流畅动画**: 平滑的用户交互体验
- **智能提示**: @用户时的智能下拉选择
- **状态指示**: 用户在线状态、输入状态等

## 🛠 技术栈

### 前端
- **React 18**: 现代化前端框架
- **Styled Components**: CSS-in-JS样式解决方案
- **Socket.io Client**: 实时通信客户端
- **Axios**: HTTP请求库

### 后端
- **Node.js + Express**: 服务器框架
- **Socket.io**: 实时WebSocket通信
- **CORS**: 跨域资源共享
- **UUID**: 唯一标识符生成

## 📦 安装和运行

### 环境要求
- Node.js 14.0 或更高版本
- npm 或 yarn

### 快速开始

1. **安装所有依赖**
```bash
npm run install-all
```

2. **同时启动前端和后端**
```bash
npm run dev
```

3. **单独启动**
```bash
# 只启动后端 (端口 5000)
npm run server

# 只启动前端 (端口 3000)
npm run client
```

### 访问应用
- 前端: http://localhost:3000
- 后端API: http://localhost:5000

## 🎮 使用说明

### 1. 用户登录
- 打开应用后，选择一个用户身份登录
- 系统预设了5个模拟用户可供选择

### 2. 频道操作
- **查看频道**: 左侧栏显示所有可用频道
- **加入频道**: 点击频道名称进入聊天
- **创建频道**: 点击"文字频道"旁边的"+"按钮
- **邀请成员**: 创建频道时可选择成员

### 3. 聊天功能
- **发送消息**: 在输入框中输入消息，按Enter发送
- **@用户**: 输入"@"符号会弹出用户选择列表
  - 使用方向键选择用户
  - 按Enter或Tab确认选择
  - 按Esc取消选择
- **多行消息**: Shift+Enter换行
- **实时更新**: 消息实时同步到所有在线用户

### 4. 状态显示
- **在线状态**: 用户头像旁的彩色圆点
  - 🟢 绿色: 在线
  - 🟡 黄色: 离开
  - 🔴 红色: 忙碌
  - ⚫ 灰色: 离线
- **输入提示**: 其他用户输入时会显示"正在输入..."

## 🏗 项目结构

```
chat-app/
├── package.json                 # 根项目配置
├── README.md                   # 项目说明
├── backend/                    # 后端代码
│   ├── package.json           # 后端依赖
│   └── server.js              # Express服务器 + Socket.io
└── frontend/                   # 前端代码
    ├── package.json           # 前端依赖
    ├── public/
    │   └── index.html         # HTML模板
    └── src/
        ├── App.js             # 主应用组件
        ├── index.js           # React入口
        └── components/        # React组件
            ├── UserLogin.js       # 用户登录选择
            ├── Sidebar.js         # 左侧栏
            ├── CreateChannelModal.js  # 创建频道模态框
            ├── ChatArea.js        # 聊天区域
            ├── MessageList.js     # 消息列表
            └── MessageInput.js    # 消息输入框
```

## 🎨 设计特色

### 颜色主题 (Discord风格)
- **背景色**: #36393f (深灰)
- **侧边栏**: #2f3136 (更深灰)
- **主色调**: #5865f2 (Discord蓝)
- **文字色**: #dcddde (浅灰白)
- **次要文字**: #8e9297 (中灰)

### 交互设计
- **悬浮效果**: 按钮和列表项的悬浮状态
- **焦点状态**: 输入框聚焦时的边框高亮
- **动画过渡**: 平滑的状态切换动画
- **响应式**: 移动端友好的布局

## 🔧 开发说明

### Mock数据
应用使用内存数据库模拟真实的聊天服务，包括:
- 预设用户数据
- 默认频道
- 示例消息

### API接口
- `GET /api/users` - 获取用户列表
- `GET /api/channels` - 获取频道列表
- `POST /api/channels` - 创建新频道
- `GET /api/channels/:id/messages` - 获取频道消息
- `POST /api/channels/:id/messages` - 发送消息

### WebSocket事件
- `join_channel` - 加入频道
- `leave_channel` - 离开频道
- `typing` - 开始输入
- `stop_typing` - 停止输入
- `new_message` - 新消息广播
- `channel_created` - 频道创建通知

## 🚀 部署

### 生产构建
```bash
cd frontend
npm run build
```

### 环境变量
```bash
# 后端端口 (默认: 5000)
PORT=5000

# 前端构建目录
BUILD_PATH=../frontend/build
```

## 📝 未来改进

- [ ] 数据持久化 (数据库集成)
- [ ] 用户认证系统
- [ ] 文件上传功能
- [ ] 消息搜索
- [ ] 表情符号支持
- [ ] 音视频通话
- [ ] 推送通知
- [ ] 主题自定义

## 📄 许可证

MIT License - 可自由使用和修改 