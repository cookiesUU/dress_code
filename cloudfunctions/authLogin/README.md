# authLogin 云函数使用说明

## 功能描述

微信小程序用户登录认证云函数。自动获取用户的 `openid`，实现用户身份识别和注册/登录。

---

## 实现逻辑

```
用户打开小程序
    ↓
前端调用 wx.cloud.callFunction({name: 'authLogin'})
    ↓
云函数通过 wxContext 自动获取 openid
    ↓
查询 users 集合
    ├── 用户已存在 → 返回用户信息（isNewUser: false）
    └── 用户不存在 → 创建新记录 → 返回用户信息（isNewUser: true）
```

---

## 调用方式

### 前端调用（小程序端）

```javascript
// pages/login/login.vue
async onLogin() {
  try {
    const res = await wx.cloud.callFunction({
      name: 'authLogin',
      data: {}  // 无需传参，openid 由云函数自动获取
    })
    
    console.log('登录结果:', res.result)
    
    if (res.result.code === 0) {
      const { userId, openid, isNewUser, userInfo } = res.result.data
      
      // 保存用户信息到本地存储
      wx.setStorageSync('userId', userId)
      wx.setStorageSync('openid', openid)
      wx.setStorageSync('userInfo', userInfo)
      
      if (isNewUser) {
        console.log('新用户首次登录')
        // 可跳转到风格测评页面
        wx.navigateTo({ url: '/pages/styleTest/styleTest' })
      } else {
        console.log('老用户登录')
        // 跳转到首页
        wx.switchTab({ url: '/pages/home/home' })
      }
    } else {
      wx.showToast({
        title: res.result.message || '登录失败',
        icon: 'none'
      })
    }
    
  } catch (error) {
    console.error('调用 authLogin 失败:', error)
    wx.showToast({
      title: '登录失败',
      icon: 'none'
    })
  }
}
```

---

## 返回数据结构

### 成功返回

```javascript
{
  code: 0,
  data: {
    userId: "user_xxxx",           // 用户唯一ID
    openid: "oXXXXXXXXXXXXXXX",   // 微信 openid
    isNewUser: false,              // 是否为新用户
    userInfo: {                    // 用户详细信息
      _id: "user_xxxx",
      openid: "oXXXXXXXXXXXXXXX",
      nickname: "",                // 昵称（默认空）
      avatarUrl: "",               // 头像URL（默认空）
      gender: null,                // 性别（默认null）
      stylePreferences: [],        // 风格偏好（默认空数组）
      createdAt: 1700000000000     // 创建时间戳
    }
  }
}
```

### 失败返回

```javascript
{
  code: -1,
  message: "获取用户身份失败，请确保在微信小程序环境中调用",
  error: "..."  // 错误详情
}
```

---

## 数据库结构

### users 集合

云函数会自动创建 `users` 集合（如不存在），字段结构如下：

```javascript
{
  _id: "自动生成",                // 文档ID（作为 userId）
  openid: "oXXXXXXXXXXXXXXX",     // 微信 openid（唯一标识）
  nickname: "",                   // 用户昵称
  avatarUrl: "",                  // 头像URL
  gender: null,                   // 性别：null | 'male' | 'female' | 'unisex'
  stylePreferences: [],           // 风格偏好数组
  createdAt: Date,                // 创建时间（服务器时间）
  lastLoginAt: Date               // 最后登录时间（服务器时间）
}
```

### 索引建议

为提升查询性能，建议在 CloudBase 控制台为 `users` 集合创建索引：

```
字段名：openid
索引类型：唯一索引
```

---

## 部署步骤

### 1. 在微信开发者工具中

```bash
# 右键 cloudfunctions/authLogin 目录
# 选择：上传并部署：云端安装依赖
```

### 2. 在 HBuilderX 中

```bash
# 右键 cloudfunctions/authLogin 目录
# 选择：上传到云端
```

### 3. 使用 CLI 部署

```bash
# 进入云函数目录
cd cloudfunctions/authLogin

# 安装依赖
npm install

# 上传云函数
tcb fn deploy authLogin
```

---

## 测试方法

### 在云开发控制台测试

1. 打开 [腾讯云开发控制台](https://console.cloud.tencent.com/tcb)
2. 选择你的环境 → 云函数 → authLogin
3. 点击"测试"标签
4. 输入测试参数（留空即可）：
   ```json
   {}
   ```
5. 点击"运行测试"

**注意**：控制台测试无法获取真实 openid，会返回测试用的 openid。

### 在小程序真机测试

1. 部署云函数到云端
2. 在小程序中调用 `wx.cloud.callFunction({name: 'authLogin'})`
3. 查看返回结果和云函数日志

---

## 常见问题

### Q1: 返回 "获取用户身份失败"
**A**: 请确保：
- 云函数已正确部署
- 小程序已开通云开发
- 在小程序环境中调用（非云开发控制台）

### Q2: 无法创建 users 集合
**A**: 
- 在 CloudBase 控制台手动创建 `users` 集合
- 检查云函数权限配置

### Q3: openid 为 undefined
**A**: 
- 确保使用 `wx.cloud.callFunction()` 调用
- 检查云开发环境是否正确初始化

### Q4: 如何获取用户昵称和头像？
**A**: 
微信小程序已不支持自动获取。需要前端调用：
```javascript
// 获取用户信息（需用户授权）
wx.getUserProfile({
  desc: '用于完善个人资料',
  success: async (res) => {
    const { nickName, avatarUrl } = res.userInfo
    // 调用另一个云函数 updateUserProfile 更新昵称和头像
  }
})
```

---

## 扩展功能

### 支持匿名登录

如需支持匿名登录（无需微信授权），可在云函数中添加：

```javascript
exports.main = async (event, context) => {
  const { type } = event  // type: 'wechat' | 'anonymous'
  
  if (type === 'anonymous') {
    // 生成临时用户
    const tempUserId = 'temp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
    // ... 创建临时用户逻辑
  } else {
    // 微信登录逻辑（现有代码）
  }
}
```

### 更新用户信息

配合使用另一个云函数 `updateUserProfile`：

```javascript
// cloudfunctions/updateUserProfile/index.js
exports.main = async (event, context) => {
  const { userId, nickname, avatarUrl, gender, stylePreferences } = event
  
  await db.collection('users').doc(userId).update({
    data: {
      nickname,
      avatarUrl,
      gender,
      stylePreferences
    }
  })
  
  return { code: 0, message: '更新成功' }
}
```

---

## 日志查看

部署后可在云开发控制台查看日志：

1. 云开发控制台 → 云函数 → authLogin
2. 点击"日志"标签
3. 查看调用记录、错误信息、console.log 输出

---

## 安全建议

1. ✅ 已使用 openid 作为唯一标识（安全可靠）
2. ✅ 所有数据库操作在云函数中完成（不暴露给前端）
3. ⚠️ 建议添加调用频率限制（防止恶意调用）
4. ⚠️ 敏感字段（如手机号）应加密存储

---

## 版本历史

- **v1.0.0** (2024-12-16): 初始版本，实现基础登录功能
