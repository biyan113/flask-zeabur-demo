# Flask 用户管理系统 - Zeabur 部署演示

[![Deployed on Zeabur](https://zeabur.com/deployed-on-zeabur-dark.svg)](https://zeabur.com/referral?referralCode=biyan113&utm_source=biyan113)

这是一个完整的 Flask 全栈应用示例，演示如何使用 Dockerfile 部署到 Zeabur 平台，支持单体部署和前后端分离部署两种方式。

## 项目功能

- ✅ Flask 后端 API（用户 CRUD 操作）
- ✅ SQLite 数据库
- ✅ 响应式前端界面（HTML/CSS/JS）
- ✅ Docker 容器化部署
- ✅ 前后端分离架构
- ✅ Zeabur 平台优化配置
- ✅ 环境变量动态注入

## 项目结构

### 前后端分离结构
```
flask-zeabur-demo/
├── backend/                    # 后端服务目录
│   ├── app.py                 # Flask API 应用
│   ├── requirements.txt       # Python 依赖
│   ├── zbpack.json           # 后端 Zeabur 配置
│   └── .dockerignore         # 后端 Docker 忽略文件
├── frontend/                   # 前端服务目录
│   ├── index.html            # 主页面
│   ├── styles.css            # 样式文件
│   ├── app.js                # 前端逻辑
│   ├── config.js             # 配置文件
│   ├── nginx.conf            # Nginx 配置
│   ├── env-inject.sh         # 环境变量注入脚本
│   ├── zbpack.json           # 前端 Zeabur 配置
│   └── .dockerignore         # 前端 Docker 忽略文件
├── Dockerfile.backend          # 后端 Dockerfile
├── Dockerfile.frontend         # 前端 Dockerfile
├── Dockerfile                 # 单体应用 Dockerfile（兼容）
├── .dockerignore             # 项目根 Docker 忽略文件
├── zbpack.json               # 项目根 Zeabur 配置（兼容）
├── templates/                # 单体应用模板（兼容）
│   └── index.html
└── README.md                # 项目文档
```

## 本地运行

### 1. 安装依赖

```bash
pip install -r requirements.txt
```

### 2. 运行应用

```bash
python app.py
```

应用将在 http://localhost:5000 启动

### 3. 功能测试

- 访问 http://localhost:5000 查看前端界面
- 访问 http://localhost:5000/health 检查应用健康状态
- API 端点：
  - `GET /api/users` - 获取所有用户
  - `POST /api/users` - 创建用户
  - `GET /api/users/{id}` - 获取单个用户
  - `PUT /api/users/{id}` - 更新用户
  - `DELETE /api/users/{id}` - 删除用户

## Docker 本地测试

### 1. 构建镜像

```bash
docker build -t flask-zeabur-demo .
```

### 2. 运行容器

```bash
docker run -p 5000:5000 flask-zeabur-demo
```

## 部署到 Zeabur

### 方式一：单体应用部署

#### 使用 Dockerfile 部署（推荐）
1. 将项目推送到 Git 仓库（GitHub/GitLab 等）
2. 在 Zeabur 控制台导入项目
3. Zeabur 会自动检测根目录的 `Dockerfile` 并使用 Docker 部署
4. 等待部署完成即可访问

#### 不使用 Dockerfile 部署
如果想让 Zeabur 自动检测最佳部署方式：
```bash
# 在环境变量中添加
ZBPACK_IGNORE_DOCKERFILE=true
```
或修改根目录 `zbpack.json`：
```json
{
  "ignore_dockerfile": true
}
```

### 方式二：前后端分离部署（推荐用于生产环境）

前后端分离部署需要创建两个独立的 Zeabur 服务：

#### 1. 部署后端服务

1. 在 Zeabur 控制台创建新服务，命名为 `backend`
2. 导入相同的 Git 仓库
3. 在服务的环境变量中配置：
   ```
   ZBPACK_DOCKERFILE_NAME=backend
   ```
4. Zeabur 将使用 `Dockerfile.backend` 部署后端 API 服务
5. 部署完成后，记录后端服务的 URL（如：`https://your-backend.zeabur.app`）

#### 2. 部署前端服务

1. 在 Zeabur 控制台创建新服务，命名为 `frontend`
2. 导入相同的 Git 仓库
3. 在服务的环境变量中配置：
   ```
   ZBPACK_DOCKERFILE_NAME=frontend
   API_BASE_URL=https://your-backend.zeabur.app
   ```
4. Zeabur 将使用 `Dockerfile.frontend` 部署前端静态服务
5. 前端服务会自动通过环境变量连接到后端 API

#### 环境变量配置

**后端服务环境变量：**
- `PORT` - 应用端口（Zeabur 自动注入）
- `FLASK_ENV` - Flask 环境设置
- `DATABASE_URL` - 数据库连接（如使用外部数据库）

**前端服务环境变量：**
- `API_BASE_URL` - 后端 API 地址（必需）
- `PORT` - Nginx 端口（Zeabur 自动注入）

#### 服务间通信

前端通过 `API_BASE_URL` 环境变量动态连接后端服务：
```javascript
// 前端会自动读取环境变量
const API_BASE_URL = window.ENV?.API_BASE_URL || 'http://localhost:5000';
```

### 配置文件说明

- `ZBPACK_DOCKERFILE_NAME=backend` - 指定使用 `Dockerfile.backend`
- `ZBPACK_DOCKERFILE_NAME=frontend` - 指定使用 `Dockerfile.frontend`
- 环境变量可在 Zeabur 控制台的服务页面 → Environment Variables 中配置

## 核心文件说明

### Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app

# 安装依赖
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制应用
COPY . .

# 启动命令
EXPOSE 5000
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "app:app"]
```

### zbpack.json

```json
{
  "build_command": "pip install -r requirements.txt",
  "start_command": "gunicorn --bind 0.0.0.0:$PORT app:app",
  "python_version": "3.11",
  "framework": "flask"
}
```

## API 使用示例

### 创建用户

```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "张三", "email": "zhangsan@example.com"}'
```

### 获取所有用户

```bash
curl http://localhost:5000/api/users
```

### 更新用户

```bash
curl -X PUT http://localhost:5000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name": "李四", "email": "lisi@example.com"}'
```

### 删除用户

```bash
curl -X DELETE http://localhost:5000/api/users/1
```

## 技术栈

- **后端**: Flask, SQLAlchemy, Flask-CORS
- **数据库**: SQLite
- **前端**: HTML, CSS, JavaScript
- **部署**: Docker, Gunicorn
- **平台**: Zeabur

## 开发说明

- SQLite 数据库文件会在首次运行时自动创建
- 应用支持 CORS，便于前后端分离开发
- 使用 Gunicorn 作为生产环境 WSGI 服务器
- Docker 镜像基于 Python 3.11 slim 版本，体积较小

## 注意事项

1. **数据持久化**: 在生产环境中，建议使用外部数据库服务而不是 SQLite
2. **环境变量**: 敏感信息应通过环境变量配置，不要硬编码
3. **安全性**: 生产环境中应添加适当的身份验证和授权机制
4. **日志**: 可以添加日志记录功能便于调试和监控

## 许可证

MIT License