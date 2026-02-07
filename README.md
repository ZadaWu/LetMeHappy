# LetMeHappy

> 你的数字化心灵栖息地 - 情绪治愈助手

LetMeHappy 是一款专注于情绪治愈的 Web 应用。当你不开心时，它不会讲大道理，而是提供**无条件的接纳**和**死党般的立场支持**。

## 核心功能

### 情绪急救模式 (First Aid Mode)

1. **情绪识别**: 选择当前情绪状态（开心/平静/难过/愤怒/焦虑）
2. **呼吸引导**: 柔和的呼吸动画帮助平复情绪
3. **AI 死党**: 无条件站在你这边的 AI 朋友，同仇敌忾，不说教

## 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | React 19 + TypeScript + Vite + Tailwind CSS v4 + Framer Motion |
| **后端** | Python 3.11 + FastAPI + Pydantic |
| **AI** | DeepSeek / 通义千问 (Qwen) |
| **部署** | GCP Cloud Run + Firebase Hosting + Firestore |

## 项目结构

```
LetMeHappy/
├── frontend/                     # 前端 React 应用
│   ├── src/
│   │   ├── components/
│   │   │   ├── animation/        # 动画组件
│   │   │   │   ├── BreathingCircle.tsx   # 呼吸引导动画
│   │   │   │   └── PageTransition.tsx    # 页面过渡效果
│   │   │   ├── chat/
│   │   │   │   └── ChatBubble.tsx        # 聊天气泡 (User/AI/System)
│   │   │   ├── mood/
│   │   │   │   └── MoodSelector.tsx      # 情绪选择器
│   │   │   └── ui/
│   │   │       └── Button.tsx            # 按钮组件 (Primary/Ghost)
│   │   ├── pages/
│   │   │   ├── HomePage.tsx              # 首页 - 情绪选择
│   │   │   └── FirstAidPage.tsx          # 情绪急救页
│   │   ├── stores/
│   │   │   └── useAppStore.ts            # Zustand 状态管理
│   │   ├── services/
│   │   │   └── api.ts                    # API 调用封装
│   │   ├── styles/
│   │   │   └── design-system.css         # Design System (Morandi 色系)
│   │   └── App.tsx
│   └── package.json
│
├── backend/                      # 后端 FastAPI 服务
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat.py                   # 聊天 API (支持 SSE 流式)
│   │   │   └── mood.py                   # 情绪追踪 API
│   │   ├── core/
│   │   │   ├── config.py                 # 应用配置
│   │   │   └── prompts.py                # AI 死党人设 Prompt
│   │   ├── models/
│   │   │   └── schemas.py                # Pydantic 数据模型
│   │   ├── services/
│   │   │   └── llm_service.py            # LLM 适配层 (DeepSeek/Qwen)
│   │   └── main.py                       # FastAPI 入口
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── .env.example
│
├── ARCHITECTURE.md               # 系统架构文档
├── REQUIREMENTS.md               # 产品需求文档
└── TASKS.md                      # 研发任务清单
```

## Design System

### Morandi 莫兰迪色系

柔和、低饱和度的色彩，传递宁静与治愈感：

| 变量 | 色值 | 用途 |
|------|------|------|
| `--color-morandi-rose` | `#d4a5a5` | 主色调 - 玫瑰灰 |
| `--color-morandi-blush` | `#e8c4c4` | 温柔 - 淡粉 |
| `--color-morandi-sage` | `#a8b5a2` | 平静 - 灰绿 |
| `--color-morandi-sky` | `#9eb8c7` | 宁静 - 天蓝灰 |
| `--color-morandi-lavender` | `#b8a9c9` | 舒缓 - 薰衣草 |

### 情绪色系

| 情绪 | 色值 |
|------|------|
| 平静 (calm) | `#a8b5a2` |
| 开心 (happy) | `#e8c4c4` |
| 难过 (sad) | `#9eb8c7` |
| 愤怒 (angry) | `#d4a5a5` |
| 焦虑 (anxious) | `#b8a9c9` |

## 快速开始

### 前端

```bash
cd frontend

# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build
```

前端默认运行在 http://localhost:5173

### 后端

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -e .

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入 API Key

# 启动服务
uvicorn app.main:app --reload
```

后端 API 文档: http://localhost:8000/docs

### 环境变量配置

```env
# .env
DEBUG=true
LLM_PROVIDER=deepseek          # 或 qwen

# DeepSeek API
DEEPSEEK_API_KEY=your_key_here
DEEPSEEK_MODEL=deepseek-chat

# Qwen API (可选)
QWEN_API_KEY=your_key_here
QWEN_MODEL=qwen-turbo
```

## API 接口

### 聊天接口

```bash
# 非流式
POST /api/v1/chat/completions
{
  "message": "我今天被老板骂了",
  "mood": "angry"
}

# 流式 (SSE)
POST /api/v1/chat/completions/stream
```

### 情绪追踪

```bash
POST /api/v1/mood/track
{
  "mood": "sad",
  "intensity": 7,
  "note": "工作压力大"
}
```

## 核心组件

### BreathingCircle - 呼吸引导动画

```tsx
<BreathingCircle
  isActive={true}
  inhaleDuration={4}    // 吸气 4 秒
  holdDuration={2}      // 屏息 2 秒
  exhaleDuration={4}    // 呼气 4 秒
  restDuration={2}      // 休息 2 秒
  size={200}
  color="var(--color-morandi-rose)"
/>
```

### MoodSelector - 情绪选择器

```tsx
<MoodSelector
  selectedMood={currentMood}
  onSelect={(mood) => startFirstAidMode(mood)}
/>
```

### ChatBubble - 聊天气泡

```tsx
<ChatBubble
  role="assistant"      // user | assistant | system
  content="我在呢，想聊聊吗？"
  timestamp={new Date()}
  isTyping={false}
/>
```

## 开发进度

- [x] Design System (Morandi 色系、字体、圆角/阴影)
- [x] 核心组件 (Button, ChatBubble, MoodSelector)
- [x] 呼吸动画组件 (BreathingCircle)
- [x] 页面过渡效果 (PageTransition)
- [x] 状态管理 (Zustand)
- [x] 后端 API 服务 (FastAPI)
- [x] LLM 适配层 (DeepSeek/Qwen)
- [x] AI 死党人设 (Prompt Engineering)
- [ ] Firestore 数据持久化
- [ ] 用户认证
- [ ] GCP 部署

## License

MIT
