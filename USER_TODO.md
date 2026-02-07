# 用户配合清单 - GCP/Firebase 配置

> 认证功能代码已完成，以下是配置状态和后续待办事项。

---

## ✅ 已完成的配置

### 1. Firebase 项目 - 已完成
- 项目 ID: `letmehappy`

### 2. Firebase Authentication - 已完成
- Google 登录已启用

### 3. Web 应用配置 - 已完成
- 配置已写入 `frontend/src/lib/firebase.ts`

### 4. 服务账号密钥 - 已完成
- 已保存到 `backend/firebase-credentials.json`
- ⚠️ 该文件已加入 `.gitignore`，不会被提交到 Git

---

## ⏳ 待完成的配置

### 5. 启用 Firestore 数据库

### 步骤：
1. 在 Firebase Console，点击 **Build → Firestore Database**
2. 点击 **Create database**
3. 选择 **生产模式 (Production mode)** - 我们会配置安全规则
4. 选择数据库位置：
   - 海外用户建议：`us-central1` (美国) 或 `europe-west1` (欧洲)
   - 选择后无法更改，请慎重选择
5. 点击 **Enable**

---

## 6. 配置 Firestore 安全规则

### 步骤：
1. 在 Firestore Database 页面，点击 **Rules** 标签
2. 替换默认规则为以下内容：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 用户只能读写自己的数据
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // 聊天记录子集合
      match /chats/{chatId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

3. 点击 **Publish**

---

## 7. （后续）Cloud Run 部署时需要

> 这些在本地开发阶段不需要，部署时再配置

### 需要启用的 GCP API：
- Cloud Run API
- Secret Manager API
- Cloud Build API (如果使用自动部署)

### Secret Manager 中存储：
- `DEEPSEEK_API_KEY` - DeepSeek API 密钥
- `FIREBASE_CREDENTIALS` - 服务账号 JSON（或挂载为文件）

---

## 8. （后续）Firebase Hosting 部署时需要

### 步骤：
1. 安装 Firebase CLI：`npm install -g firebase-tools`
2. 登录：`firebase login`
3. 初始化：`firebase init hosting`
4. 选择你的项目
5. 设置 public 目录为 `dist`（Vite 构建输出）
6. 配置为 SPA（single-page app）：Yes

---

## 📦 汇总：你需要提供给我的信息

| 序号 | 信息 | 用途 |
|------|------|------|
| 1 | Firebase Web Config (firebaseConfig 对象) | 前端 SDK 初始化 |
| 2 | 服务账号 JSON 文件 | 后端 Token 验证 |
| 3 | Firestore 数据库位置 | 文档记录 |
| 4 | GCP 项目 ID | 部署配置 |

---

## ⏱️ 预计耗时

| 步骤 | 时间 |
|------|------|
| 创建 Firebase 项目 | 2 分钟 |
| 启用 Google 登录 | 1 分钟 |
| 获取 Web 配置 | 1 分钟 |
| 生成服务账号密钥 | 1 分钟 |
| 启用 Firestore | 2 分钟 |
| 配置安全规则 | 1 分钟 |
| **总计** | **约 10 分钟** |

---

完成以上步骤后，把信息发给我，我就可以开始编写代码了！
