# LetMeHappy - 研发任务清单 (Role-Based Tasks)

---

## 🔐 用户认证模块 (Authentication) - 优先级最高

> 使用 Firebase Authentication + Google Sign-in 实现海外用户 Gmail 登录

### 前端任务 (Frontend Auth)

#### 阶段一：Firebase 集成
*   [ ] **安装 Firebase SDK**: `npm install firebase` 并创建 `src/lib/firebase.ts` 配置文件
*   [ ] **创建 AuthContext**: 使用 React Context 管理用户登录状态，包含 `user`, `loading`, `signIn`, `signOut`
*   [ ] **Google 登录组件**: 创建 `<GoogleSignInButton />` 组件，调用 `signInWithPopup(auth, googleProvider)`
*   [ ] **登录页面 UI**: 设计简洁的登录页 `/login`，包含 Google 登录按钮和品牌 Logo
*   [ ] **路由守卫**: 创建 `<ProtectedRoute />` 组件，未登录用户自动跳转到登录页

#### 阶段二：Token 管理
*   [ ] **API 请求拦截器**: 在 Axios/Fetch 中自动附加 `Authorization: Bearer <idToken>` 头
*   [ ] **Token 自动刷新**: 监听 `onIdTokenChanged` 事件，Token 过期前自动刷新
*   [ ] **登出流程**: 实现登出按钮，清除本地状态并调用 `signOut(auth)`

#### 阶段三：用户体验
*   [ ] **Loading 状态**: 登录/登出过程中显示加载动画
*   [ ] **错误处理**: 处理登录失败场景（网络错误、用户取消、账号被禁等）
*   [ ] **记住登录**: 配置 `browserLocalPersistence` 保持登录状态

---

### 后端任务 (Backend Auth)

#### 阶段一：Firebase Admin SDK 集成
*   [ ] **安装依赖**: `pip install firebase-admin`
*   [ ] **初始化 Admin SDK**: 创建 `app/core/firebase.py`，使用服务账号密钥初始化
*   [ ] **Token 验证中间件**: 创建 `app/middleware/auth.py`，验证请求头中的 Firebase ID Token
*   [ ] **获取当前用户**: 创建依赖注入 `get_current_user()`，解析 Token 提取 `uid`, `email`, `name`

#### 阶段二：用户管理 API
*   [ ] **用户自动创建**: 首次登录时自动在 Firestore 创建用户文档
*   [ ] **获取用户信息 API**: `GET /api/v1/users/me` 返回当前用户信息
*   [ ] **更新用户信息 API**: `PATCH /api/v1/users/me` 允许用户更新昵称等

#### 阶段三：安全加固
*   [ ] **关联聊天记录**: 所有 Chat API 添加用户鉴权，确保用户只能访问自己的数据
*   [ ] **限流保护**: 基于 UID 的请求限流，防止滥用
*   [ ] **日志审计**: 记录敏感操作的用户 UID 和 IP

---

### 数据库任务 (Database Auth)

#### Firestore 数据模型更新
*   [ ] **Users Collection 更新**:
    ```
    /users/{uid}
      - uid: string (Firebase Auth UID)
      - email: string
      - displayName: string
      - photoURL: string (头像)
      - createdAt: timestamp
      - lastLoginAt: timestamp
      - settings: { theme, language, ... }
    ```
*   [ ] **Chats Collection 关联**: 确保 `/users/{uid}/chats` 子集合结构
*   [ ] **Firestore Security Rules**: 配置规则确保用户只能读写自己的数据

#### Security Rules 示例
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /chats/{chatId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

---

## 0. 架构师 (Architect)
**核心职责**: 确保系统的高可用性、安全性及 GCP 成本效益（Free Tier 策略）。

### 阶段一：设计与规范
*   [ ] **API 契约定义**: 使用 OpenAPI (Swagger) 规范定义前端与后端交互接口，特别是 `/api/v1/chat/completions` (流式响应) 和 `/api/v1/mood/track`。
*   [ ] **Prompt Engineering 策略**: 设计 System Prompt 模板，确立 AI 的"死党/护短"人设，并在 Playground 中验证不同模型 (Qwen/DeepSeek) 的表现。
*   [ ] **技术选型决议**: 确定 Python (FastAPI) vs Node.js 的最终后端选型，并产出 `decision_log.md`。

### 阶段二：云架构与安全
*   [ ] **GCP 基础设施即代码 (IaC)**: (可选) 编写 Terraform 脚本或文档，定义 Cloud Run, Firestore, 和 Secret Manager 的配置。
*   [ ] **安全策略**: 设计 API Key 的轮换机制（在 Secret Manager 中），以及 Firestore 的安全规则 (Security Rules)，确保用户只能读写自己的数据。
*   [ ] **成本监控**: 设置 GCP 预算报警 (Budget Alert)，防止 AI Token 调用或流量超支。

---

## 1. UI 设计师 (UI Designer)
**核心职责**: 打造“治愈系”视觉语言，确保“情绪急救”模式的沉浸感。

### 阶段一：视觉与交互
*   [ ] **Design System 建立**: 定义颜色变量 (Morandi Palette)，字体栈，以及圆角/阴影规范。
*   [ ] **高保真原型 (Figma)**:
    *   **情绪急救页**: 重点设计背景色随情绪变化的过渡效果。
    *   **呼吸/拥抱动画**: 绘制关键帧，说明“吸气-放大-变亮”与“呼气-缩小-变暗”的物理节奏。
*   [ ] **组件库规范**: 设计 ChatBubble (区分 User/AI/System), MoodSelector, Button (Primary/Ghost) 的所有状态 (Hover, Active, Disabled)。

---

## 2. 前端工程师 (Frontend Engineer)
**核心职责**: 高性能、可访问性 (a11y)、极致的动画流畅度。

### 阶段一：核心体验 (Local)
*   [ ] **工程化搭建**: 初始化 Vite + React + TS 项目，配置 ESLint (Airbnb/Google 规范), Prettier, 和 Husky git hooks。
*   [ ] **动画引擎封装**: 基于 Framer Motion 封装 `<BreathingCircle />` 和 `<PageTransition />` 组件，确保在低端设备上也能达到 60fps。
*   [ ] **Chat 模块开发**: 实现打字机效果 (Typewriter Effect) 的渲染组件，处理 Markdown 格式的 AI 回复，并实现“自动滚动到底部”的平滑逻辑。
*   [ ] **状态管理**: 使用 Zustand 或 Context API 管理全局状态 (UserSession, CurrentMood)，避免 Props Drilling。

### 阶段二：集成与优化
*   [ ] **API 集成**: 封装 Axios/Fetch 拦截器，处理 Token 刷新、全局错误提示 (Toast) 及网络重试机制。
*   [ ] **PWA 适配**: 配置 manifest.json 和 Service Worker，支持离线打开 APP（显示缓存的静态资源）。

---

## 3. 后端工程师 (Backend Engineer)
**核心职责**: 业务逻辑健壮性、AI 上下文管理、接口响应速度。

### 阶段一：API 服务 (Local/Mock)
*   [ ] **服务脚手架**: 搭建 FastAPI (Python) 项目，配置 Pydantic 模型进行严格的请求/响应参数校验。
*   [ ] **LLM 适配层**: 编写 `LLMService` 抽象类，封装对 DeepSeek/Qwen 的调用，实现流式输出 (Server-Sent Events, SSE) 以降低用户感知的延迟。
*   [ ] **上下文引擎 (Context Engine)**: 实现逻辑：接收用户消息 -> 从 DB 拉取最近 5 条记录 -> 拼接 Prompt -> 发送给 AI。

### 阶段二：生产环境
*   [ ] **Docker 化**: 编写多阶段构建的 `Dockerfile`，优化镜像体积以加快 Cloud Run 冷启动速度。
*   [ ] **异常处理**: 实现全局异常捕获，针对 AI API 超时、限流 (Rate Limit) 等情况返回友好的降级响应（如预设的安抚话术）。

---

## 4. 数据工程师 (Data Engineer)
**核心职责**: 数据模型设计、隐私合规、情绪分析算法。

### 阶段一：模型与存储
*   [ ] **Firestore Schema 设计**: 设计 `Users` 和 `Chats` 的文档结构，重点优化索引 (Index) 策略，避免复杂的聚合查询导致成本激增。
*   [ ] **数据清洗 (Sanitization)**: 编写中间件，在存储用户输入前去除可能的敏感信息（如手机号、身份证号正则匹配）。

### 阶段二：分析与ETL
*   [ ] **情绪趋势算法**: 编写脚本或 Cloud Function，每天定时聚合用户的 `mood_score`，生成周报数据结构。
*   [ ] **遗忘机制**: 实现“物理删除”接口，当用户请求删除数据时，确保级联删除所有相关的聊天记录和分析数据（GDPR 合规基础）。
