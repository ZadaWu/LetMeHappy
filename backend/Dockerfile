# LetMeHappy Backend Dockerfile
# 多阶段构建，优化镜像体积

# Stage 1: 构建阶段
FROM python:3.11-slim as builder

WORKDIR /app

# 安装构建依赖
RUN pip install --no-cache-dir --upgrade pip

# 复制依赖文件
COPY pyproject.toml .

# 安装依赖到 wheels
RUN pip wheel --no-cache-dir --wheel-dir /app/wheels .

# Stage 2: 运行阶段
FROM python:3.11-slim as runtime

WORKDIR /app

# 创建非 root 用户
RUN adduser --disabled-password --gecos "" appuser

# 从构建阶段复制 wheels
COPY --from=builder /app/wheels /app/wheels

# 安装依赖
RUN pip install --no-cache-dir --find-links=/app/wheels letmehappy-backend && \
    rm -rf /app/wheels

# 复制应用代码
COPY app ./app

# 切换到非 root 用户
USER appuser

# 暴露端口
EXPOSE 8000

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python -c "import httpx; httpx.get('http://localhost:8000/health')" || exit 1

# 启动命令
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
