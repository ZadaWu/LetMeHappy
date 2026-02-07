# Backend Smoke Report

- Date: 2026-02-07 16:25:06 +0800

## Health
- GET /health -> 200
  - body: {"status":"ok","version":"0.1.0","timestamp":"2026-02-07T16:25:06.954223"}
## Public Chat
- POST /api/v1/chat/completions -> 200
  - body: {"message":"唉...听到你这么说，我的心也跟着揪了一下。来，先抱抱你，我在这儿呢。","sentiment_label":null,"created_at":"2026-02-07T16:25:09.786268"}

## Stream Chat
- POST /api/v1/chat/completions/stream -> 200
  - body: event: message data: （  event: message data: 轻轻  event: message data: 拍拍  event: message data: 你的  event: message data: 背  event: message data: ）  event: message data: 唉  event: message data: ...  event: message data: 看你  event: message data: 这样  event: message data: 我也  event: message data: 跟着  event: message data: 难受  event: message data: 了  event: message data: 。  event: message data: 没事  event: me
## Mood Greeting
- GET /api/v1/mood/greeting/sad -> 200
  - body: {"mood":"sad","greeting":"宝，看你好像不太开心的样子... 没关系，我在呢。想跟我说说吗？不想说也可以，我就陪着你。"}
## Auth Required Endpoints
- GET /api/v1/users/me -> 401
  - body: {"detail":"Not authenticated"}- POST /api/v1/mood/track -> 401
  - body: {"detail":"Not authenticated"}