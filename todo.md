# iOS 上线技术实施 Todo

## 一、后端改造（必须）
- [ ] 新增订阅提供方抽象层
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/backend/app/services/subscription_service.py`
  - 目标：统一返回 `free/premium_monthly/premium_yearly`、到期时间、状态。
  - 备注：先支持 `apple_iap`，保留 `manual` 兜底。

- [ ] 新增苹果订阅校验入口（服务端）
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/backend/app/api/iap.py`
  - 接口：
    - `POST /api/v1/iap/apple/verify`（客户端上传 receipt / transaction）
    - `POST /api/v1/iap/apple/notifications`（App Store Server Notifications V2）
  - 结果：写入订阅状态到 Firestore（替代 Wise 手动激活主路径）。

- [ ] 改造现有 billing 状态来源
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/backend/app/api/billing.py`
  - 目标：`/billing/me` 优先读苹果订阅状态，`/subscribe` 在 iOS 场景下不再返回 Wise 链接。
  - 建议：按平台控制（`X-Client-Platform: ios`）。

- [ ] 保留并强化聊天额度门控
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/backend/app/api/chat.py`
  - 规则：`300/月 + 超额后10/天`。
  - 增补：返回更完整额度信息，便于前端实时展示。

- [ ] 账号删除合规接口
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/backend/app/api/account.py`
  - 接口：`DELETE /api/v1/account/me`
  - 行为：删除/匿名化用户档案、聊天记录、日记、目标、统计缓存。

- [ ] 配置项补充
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/backend/app/core/config.py`
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/backend/.env.example`
  - 新增：Apple IAP 相关密钥与环境（sandbox/prod）、通知验签配置。

## 二、前端改造（Web + iOS 壳共用）
- [ ] 计费能力统一 API
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/frontend/src/services/api.ts`
  - 新增：
    - `getSubscriptionStatus()`
    - `verifyApplePurchase()`
    - `restoreApplePurchase()`（如用 RevenueCat/StoreKit SDK 则调用桥接）

- [ ] Paywall 文案和按钮分平台
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/frontend/src/pages/FirstAidPage.tsx`
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/frontend/src/pages/HomePage.tsx`
  - 逻辑：
    - Web：可显示 Wise（若保留）
    - iOS：只显示 Apple 订阅购买与恢复购买

- [ ] Profile 增加订阅中心
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/frontend/src/pages/HomePage.tsx`（当前已有 profile sheet）
  - 新增入口：
    - 当前套餐
    - 到期时间
    - 管理订阅（跳系统订阅页）
    - Restore Purchases

- [ ] 账号删除 UI
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/frontend/src/pages/HomePage.tsx`（或新建设置页）
  - 新增：`Delete account` 二次确认并调用后端删除接口。

- [ ] 危机帮助与免责声明
  - 文件：`/Users/zada/Documents/project/AI/LetMeHappy/frontend/src/pages/FirstAidPage.tsx`
  - 增加固定入口：紧急求助资源 + 非医疗声明。

## 三、iOS 工程（Capacitor 路线）
- [ ] 创建 iOS 壳工程
  - 在前端目录执行 Capacitor 初始化并生成 iOS 工程。
  - 产物：`/Users/zada/Documents/project/AI/LetMeHappy/frontend/ios/`

- [ ] 接入 Apple 登录（如保留第三方登录）
  - iOS 工程启用 `Sign in with Apple` capability。
  - 前端认证流程补 Apple 登录按钮和回调。

- [ ] 接入 IAP SDK（二选一）
  - 推荐：RevenueCat（实现快）
  - 或原生 StoreKit 2（控制力高）
  - 目标：购买、恢复、订阅状态同步。

- [ ] App Store 配置
  - Bundle ID、证书、Provisioning、环境切换（sandbox/prod）。

## 四、数据与状态设计（Firestore）
- [ ] 新集合建议：`subscriptions`
  - 字段：`user_id, provider, plan, status, period_ends_at, original_transaction_id, updated_at`

- [ ] 现有集合保留：`billing_profiles`, `usage_chat`
  - `usage_chat` 继续做额度计数。
  - `billing_profiles` 可逐步转为“缓存视图”（由 `subscriptions` 派生）。

- [ ] 幂等处理
  - 苹果通知多次到达时，按 transaction id 幂等更新。

## 五、测试清单（技术验收）
- [ ] 免费用户：300 内可聊，超额后每天 10 条，超出返回限额。
- [ ] 购买月付/年付：立刻解除限额并去广告。
- [ ] 过期/取消：自动回落免费策略。
- [ ] Restore Purchases：卸载重装后可恢复。
- [ ] 账号删除：数据删除后不可再读。
- [ ] 异常场景：苹果通知延迟、重复通知、网络失败。

## 六、优先执行（先做这 3 件）
- [ ] 把 Wise 路径改成 “Web-only”，iOS 分支走 Apple IAP。
- [ ] 落地 `subscriptions` + `iap verify` 接口。
- [ ] 把前端 paywall 的购买按钮抽象成 `purchasePremium()`，底层按平台实现。
