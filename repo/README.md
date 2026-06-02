# 🌟 个人形象设计咨询系统

一个完整的全栈应用，用于个人形象设计咨询会的风格诊断纪要管理。集成了语音转写、说话人识别、AI风格分析和邮件发送功能。

## ✨ 功能特性

### 🎙️ 音频处理
- **Whisper 语音转写**: 自动将咨询对话转换为文字
- **Pyannote 说话人识别**: 智能区分顾问和客户的发言
- 支持多种音频格式上传

### 🤖 AI 风格分析
- **色彩季型诊断**: 自动判断春季型/夏季型/秋季型/冬季型
- **风格 Archetype 定位**: 识别客户的风格类型
- **体型分析**: 根据对话内容分析体型特点
- **智能推荐**: 生成服装、配饰、妆容建议
- **购物清单**: 自动生成个性化购物清单

### 📧 邮件服务
- 自动生成精美的 Markdown 格式报告
- HTML 富文本邮件发送
- 报告附件下载

### 🎨 前端展示
- **虚拟试衣间**: 在线预览不同搭配效果
- **色彩分析面板**: 展示各季型色板和妆容建议
- **客户管理**: 完整的客户信息管理
- **咨询记录**: 全流程状态跟踪

## 🏗️ 技术栈

### 后端
- **FastAPI**: 高性能 Python Web 框架
- **SQLAlchemy**: ORM 数据库操作
- **OpenAI Whisper**: 语音识别
- **Pyannote Audio**: 说话人分角
- **OpenAI GPT-4**: 风格分析和内容生成
- **Aiosmtplib**: 异步邮件发送

### 前端
- **React 18**: 现代化前端框架
- **Vite**: 快速构建工具
- **Tailwind CSS**: 原子化 CSS 框架
- **Headless UI**: 无样式组件库
- **Lucide React**: 精美图标库
- **React Markdown**: Markdown 渲染

## 📁 项目结构

```
auto83/
├── backend/
│   ├── main.py                 # FastAPI 主入口
│   ├── config.py               # 配置管理
│   ├── database.py             # 数据库连接
│   ├── models.py               # 数据模型
│   ├── schemas.py              # Pydantic 模式
│   ├── routers/
│   │   ├── auth.py             # 认证路由
│   │   ├── clients.py          # 客户管理路由
│   │   └── consultations.py    # 咨询管理路由
│   └── services/
│       ├── audio_transcriber.py    # Whisper 转写服务
│       ├── speaker_diarizer.py     # Pyannote 说话人识别
│       ├── style_analyzer.py       # OpenAI 风格分析
│       └── email_service.py        # 邮件发送服务
├── src/
│   ├── main.jsx              # React 入口
│   ├── App.jsx               # 主应用组件
│   ├── index.css             # 全局样式
│   ├── services/
│   │   └── api.js            # API 封装
│   ├── components/
│   │   └── Navbar.jsx        # 导航栏组件
│   └── pages/
│       ├── Login.jsx             # 登录页面
│       ├── Dashboard.jsx         # 仪表盘
│       ├── Clients.jsx           # 客户列表
│       ├── ClientDetail.jsx      # 客户详情
│       ├── Consultations.jsx     # 咨询列表
│       ├── ConsultationDetail.jsx # 咨询详情
│       ├── VirtualFitting.jsx    # 虚拟试衣
│       └── ColorPalette.jsx      # 色彩分析
├── requirements.txt          # Python 依赖
├── package.json              # Node 依赖
├── vite.config.js            # Vite 配置
├── tailwind.config.js        # Tailwind 配置
└── .env.example              # 环境变量示例
```

## 🚀 快速开始

### 1. 环境配置

复制环境变量示例文件并填写配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下信息：

```env
# 数据库
DATABASE_URL=sqlite:///./image_consulting.db

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Pyannote (需要在 Hugging Face 申请)
PYANNOTE_AUTH_TOKEN=your_pyannote_hf_token

# Whisper 模型大小 (tiny, base, small, medium, large)
WHISPER_MODEL=base

# 邮件配置
MAIL_USERNAME=your_email@example.com
MAIL_PASSWORD=your_email_app_password
MAIL_FROM=your_email@example.com
MAIL_PORT=587
MAIL_SERVER=smtp.gmail.com

# 顾问的说话人标签 (根据实际情况调整)
CONSULTANT_SPEAKER_LABEL=SPEAKER_00
```

### 2. 后端启动

```bash
# 创建虚拟环境
python -m venv venv
venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt

# 启动服务
python -m uvicorn backend.main:app --reload --port 8000
```

API 文档将在 http://localhost:8000/docs 可用。

### 3. 前端启动

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端将在 http://localhost:3000 可用。

## 📖 使用流程

### 1. 注册与登录
1. 访问前端页面
2. 注册形象顾问账号
3. 登录系统

### 2. 创建咨询
1. 进入「客户管理」添加客户信息
2. 进入「咨询记录」新建咨询
3. 关联客户和顾问

### 3. 处理音频
1. 上传咨询会录音文件
2. 点击「一键处理」或分步操作：
   - 转写音频 (Whisper)
   - 说话人识别 (Pyannote)
   - AI 风格分析 (GPT-4)

### 4. 查看结果
1. 查看转写的对话内容
2. 查看 AI 生成的风格分析报告
3. 浏览色彩季型、风格建议、购物清单

### 5. 发送报告
1. 点击「发送邮件」将报告发送给客户
2. 客户收到包含完整报告的邮件和 Markdown 附件

### 6. 虚拟试衣
1. 进入「虚拟试衣间」
2. 选择客户的色彩季型
3. 浏览不同场合的穿搭推荐
4. 实时调整单品颜色

## 🎯 核心 API 端点

### 认证
- `POST /api/auth/register` - 注册顾问
- `POST /api/auth/token` - 登录获取 token
- `GET /api/auth/me` - 获取当前用户信息

### 客户管理
- `GET /api/clients` - 获取客户列表
- `POST /api/clients` - 创建客户
- `GET /api/clients/{id}` - 获取客户详情
- `PUT /api/clients/{id}` - 更新客户信息

### 咨询管理
- `GET /api/consultations` - 获取咨询列表
- `POST /api/consultations` - 创建咨询
- `POST /api/consultations/{id}/upload-audio` - 上传音频
- `POST /api/consultations/{id}/transcribe` - 转写音频
- `POST /api/consultations/{id}/analyze` - AI 风格分析
- `POST /api/consultations/{id}/send-email` - 发送报告邮件
- `POST /api/consultations/{id}/process-full` - 一键全流程处理

## 🧠 AI 分析能力

### 色彩季型判断
系统根据客户的肤色、发色、眼色以及对话中提到的偏好，自动判断所属的色彩季型：
- 🌸 **春季型**: 温暖明亮，适合暖色调鲜艳颜色
- 🌊 **夏季型**: 柔和冷调，适合淡雅雾面颜色
- 🍂 **秋季型**: 温暖浓郁，适合大地色系
- ❄️ **冬季型**: 冷白深邃，适合高对比纯正颜色

### 风格 Archetype
- 优雅型、自然型、戏剧型、浪漫型、古典型、前卫型等

### 场合穿搭建议
- 💼 职场穿搭
- 👕 休闲穿搭
- 👔 正式场合穿搭
- 🎉 社交场合穿搭

## 🔧 配置说明

### Pyannote 访问令牌
1. 访问 https://huggingface.co/pyannote/speaker-diarization-3.1
2. 接受使用条款
3. 在 https://huggingface.co/settings/tokens 创建访问令牌
4. 将令牌填入 `PYANNOTE_AUTH_TOKEN`

### Whisper 模型选择
- `tiny`: 最快，准确率最低
- `base`: 速度与准确率平衡（推荐）
- `small`: 更准确，速度较慢
- `medium`: 高准确率，速度慢
- `large`: 最高准确率，速度最慢

## 📝 注意事项

1. 首次运行会自动下载 Whisper 和 Pyannote 模型，需要较长时间
2. 音频文件建议使用常见格式 (MP3, WAV, M4A 等)
3. 说话人识别默认假设第一个说话人是顾问，可通过 `CONSULTANT_SPEAKER_LABEL` 调整
4. 建议使用 GPU 加速音频处理（需要安装 CUDA 版本的 PyTorch）

## 📄 许可证

MIT License
