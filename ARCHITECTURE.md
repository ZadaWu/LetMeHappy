# LetMeHappy - 系统架构文档 (v0.1)

## 1. 系统概览 (System Overview)

本系统采用前后端分离架构，部署于 Google Cloud Platform (GCP)。核心逻辑在于通过后端 API 中转用户消息，调用外部 AI 模型 (DeepSeek/Qwen) 进行情感计算，并将带有“人设”的回复返回给前端。

```mermaid
graph TD
    User[用户 (Web/Mobile)] -->|HTTPS| Frontend[React App (Firebase Hosting)]
    Frontend -->|REST API| API_Gateway[后端服务 (Cloud Run)]
    
    subgraph GCP_Backend
        API_Gateway -->|读写| DB[(Firestore 数据库)]
        API_Gateway -->|读取| Secrets[Secret Manager (API Keys)]
    end
    
    subgraph AI_Services
        API_Gateway -->|API 调用| AI_Model[DeepSeek / Qwen API]
    end
```

---

## 2. 详细设计

### 2.1 前端 (Frontend)
*   **技术**: React, Tailwind CSS, Framer Motion.
*   **职责**: 
    *   UI 展示与交互。
    *   维护 WebSocket 或 轮询 获取 AI 实时回复（打字机效果）。
    *   本地缓存部分非敏感配置。

### 2.2 后端 (Backend API)
*   **技术**: Python (FastAPI) 或 Node.js (Express)。
*   **部署**: Google Cloud Run (Serverless 容器)。
*   **核心模块**:
    *   `ChatController`: 处理消息接收、鉴权。
    *   `SentimentService`: 预处理文本，调用 AI 进行情感打分。
    *   `ContextEngine`: 从 Firestore 拉取该用户最近 N 条对话，构建 Prompt 上下文 (Memory)。
    *   `LLMClient`: 封装对 DeepSeek/Qwen 的 API 调用，处理流式响应 (Streaming)。

### 2.3 数据库 (Database - Firestore)
设计为 Document-based 结构：

*   **Users Collection**:
    *   `uid`: 用户唯一标识
    *   `nickname`: 昵称
    *   `mood_history`: Array<{date, mood_score, dominant_emotion}>
*   **Chats Collection** (Sub-collection of Users):
    *   `message_id`: ID
    *   `timestamp`: 时间戳
    *   `role`: "user" | "assistant"
    *   `content`: 内容
    *   `sentiment_label`: (可选) 该条消息的情绪标签

### 2.4 AI 交互流程 (The "Deadliest Friend" Loop)
1.  **Input**: 用户发送 "我老板今天又骂我了"。
2.  **Context Retrieval**: 后端从 Firestore 读取最近 5 条聊天记录。
3.  **Prompt Engineering**: 
    *   System Prompt: "你是一个无条件站在用户这边的死党。用户正在向你倾诉。你要表现得同仇敌忾，不要讲道理，要情绪共鸣..."
    *   User Input: "我老板今天又骂我了"
4.  **Inference**: 调用 DeepSeek/Qwen API。
5.  **Output**: AI 生成 "太过分了！他凭什么骂你？这种老板真的绝了，别理他，我们喝杯奶茶消消气。"
6.  **Persistence**: 将 User Input 和 AI Output 存入 Firestore。

---

## 3. GCP 资源规划 (Free Tier Friendly)

| 服务 | 用途 | 成本估算 |
| :--- | :--- | :--- |
| **Cloud Run** | 运行后端 API 容器 | 每月前 200万请求免费 (足够 MVP) |
| **Firestore** | 存储用户和聊天数据 | 1GB 存储，每天 5万次读写免费 |
| **Firebase Hosting** | 托管 React 前端静态文件 | 免费额度内 |
| **Secret Manager** | 安全存储 DeepSeek/Qwen API Key | 少量版本存取免费 |

---

## 4. 开发路线图 (Dev Roadmap)

1.  **Phase 1 (Local Prototype)**: 
    *   本地运行 React。
    *   本地运行 FastAPI (连接 Mock AI 或真实 API)。
    *   使用本地 JSON 文件模拟数据库。
2.  **Phase 2 (Cloud Setup)**:
    *   配置 GCP 项目。
    *   部署 Firestore。
3.  **Phase 3 (Integration)**:
    *   联调前后端与 AI API。
    *   实现流式输出 (Streaming Response)。
