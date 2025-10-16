// 前端应用主逻辑
class UserManager {
    constructor() {
        this.apiBaseUrl = window.APP_CONFIG.API_BASE_URL;
        this.isEditing = false;
        this.init();
    }

    init() {
        // 绑定事件监听器
        document.getElementById('user-form').addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // 页面加载时获取用户列表
        this.loadUsers();
    }

    // 处理表单提交
    handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim()
        };

        if (!formData.name || !formData.email) {
            this.showMessage('请填写所有必要字段', 'error');
            return;
        }

        if (this.isEditing) {
            this.updateUser();
        } else {
            this.createUser(formData);
        }
    }

    // 创建用户
    async createUser(userData) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/api/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();
            
            if (data.error) {
                this.showMessage(data.error, 'error');
            } else {
                this.showMessage('用户创建成功!', 'success');
                document.getElementById('user-form').reset();
                this.loadUsers();
            }
        } catch (error) {
            console.error('Error:', error);
            this.showMessage('创建用户时发生错误，请检查网络连接和后端服务', 'error');
        }
    }

    // 加载用户列表
    async loadUsers() {
        document.getElementById('loading').style.display = 'block';
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/api/users`);
            const users = await response.json();
            this.displayUsers(users);
        } catch (error) {
            console.error('Error:', error);
            this.showMessage('加载用户列表时发生错误，请检查网络连接和后端服务', 'error');
        } finally {
            document.getElementById('loading').style.display = 'none';
        }
    }

    // 显示用户列表
    displayUsers(users) {
        const tbody = document.getElementById('users-tbody');
        tbody.innerHTML = '';

        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #666;">暂无用户数据</td></tr>';
            return;
        }

        users.forEach(user => {
            const row = document.createElement('tr');
            const createdAt = new Date(user.created_at).toLocaleString('zh-CN');
            
            row.innerHTML = `
                <td>${user.id}</td>
                <td>${this.escapeHtml(user.name)}</td>
                <td>${this.escapeHtml(user.email)}</td>
                <td>${createdAt}</td>
                <td>
                    <button class="edit" onclick="userManager.editUser(${user.id})">编辑</button>
                    <button class="delete" onclick="userManager.deleteUser(${user.id})">删除</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    // 编辑用户
    async editUser(userId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/api/users/${userId}`);
            const user = await response.json();
            
            document.getElementById('user-id').value = user.id;
            document.getElementById('name').value = user.name;
            document.getElementById('email').value = user.email;
            document.getElementById('form-title').textContent = '编辑用户';
            document.getElementById('submit-btn').textContent = '更新用户';
            document.getElementById('cancel-btn').style.display = 'inline-block';
            this.isEditing = true;
        } catch (error) {
            console.error('Error:', error);
            this.showMessage('获取用户信息时发生错误', 'error');
        }
    }

    // 更新用户
    async updateUser() {
        const userId = document.getElementById('user-id').value;
        const userData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim()
        };

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/users/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();
            
            if (data.error) {
                this.showMessage(data.error, 'error');
            } else {
                this.showMessage('用户更新成功!', 'success');
                this.cancelEdit();
                this.loadUsers();
            }
        } catch (error) {
            console.error('Error:', error);
            this.showMessage('更新用户时发生错误', 'error');
        }
    }

    // 删除用户
    async deleteUser(userId) {
        if (!confirm('确定要删除这个用户吗？')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/users/${userId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.showMessage('用户删除成功!', 'success');
                this.loadUsers();
            } else {
                this.showMessage('删除用户时发生错误', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            this.showMessage('删除用户时发生错误', 'error');
        }
    }

    // 取消编辑
    cancelEdit() {
        document.getElementById('user-form').reset();
        document.getElementById('user-id').value = '';
        document.getElementById('form-title').textContent = '添加新用户';
        document.getElementById('submit-btn').textContent = '添加用户';
        document.getElementById('cancel-btn').style.display = 'none';
        this.isEditing = false;
    }

    // 显示消息
    showMessage(message, type) {
        const messageDiv = document.getElementById('message');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;
        messageDiv.style.display = 'block';
        
        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 5000);
    }

    // HTML 转义函数，防止 XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 取消编辑的全局函数（供 HTML 中的 onclick 调用）
function cancelEdit() {
    if (window.userManager) {
        window.userManager.cancelEdit();
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', function() {
    window.userManager = new UserManager();
});