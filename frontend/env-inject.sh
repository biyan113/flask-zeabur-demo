#!/bin/sh

# 环境变量注入脚本
# 在容器启动时将环境变量注入到前端静态文件中

# 获取后端 API 地址环境变量，如果没有则使用默认值
API_BASE_URL=${API_BASE_URL:-"http://localhost:5000"}

# 创建包含环境变量的 JavaScript 文件
cat > /usr/share/nginx/html/env.js << EOF
// 运行时环境变量配置
window.ENV = {
    API_BASE_URL: "${API_BASE_URL}"
};

console.log('Environment loaded:', window.ENV);
EOF

# 更新 index.html 以包含环境变量脚本
sed -i 's|<script src="config.js"></script>|<script src="env.js"></script>\n    <script src="config.js"></script>|g' /usr/share/nginx/html/index.html

echo "Environment variables injected:"
echo "API_BASE_URL=${API_BASE_URL}"

# 启动 nginx
exec nginx -g 'daemon off;'