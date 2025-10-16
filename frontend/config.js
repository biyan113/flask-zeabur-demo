// 前端配置文件
const CONFIG = {
    // 后端 API 基础地址
    // 在 Zeabur 部署时，这些环境变量会被注入
    API_BASE_URL: window.ENV?.API_BASE_URL || 'http://localhost:5000',
    
    // 本地开发时的默认设置
    DEFAULT_LOCAL_API: 'http://localhost:5000',
    
    // API 端点配置
    ENDPOINTS: {
        USERS: '/api/users',
        HEALTH: '/health'
    }
};

// 动态获取 API 基础地址
function getApiBaseUrl() {
    // 1. 优先使用环境变量（生产环境）
    if (window.ENV?.API_BASE_URL) {
        return window.ENV.API_BASE_URL;
    }
    
    // 2. 检查是否有全局配置
    if (window.API_BASE_URL) {
        return window.API_BASE_URL;
    }
    
    // 3. 使用默认本地地址（开发环境）
    return CONFIG.DEFAULT_LOCAL_API;
}

// 导出配置
window.APP_CONFIG = {
    ...CONFIG,
    API_BASE_URL: getApiBaseUrl()
};

// 在页面上显示当前使用的 API 地址
document.addEventListener('DOMContentLoaded', function() {
    const apiUrlElement = document.getElementById('api-url');
    if (apiUrlElement) {
        apiUrlElement.textContent = window.APP_CONFIG.API_BASE_URL;
    }
});