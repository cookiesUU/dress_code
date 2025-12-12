# DressCode 穿搭推荐小程序 - 项目文档

## 📋 项目概述

DressCode是一个基于微信小程序的AI穿搭推荐应用，提供个性化穿搭推荐、风格测评、虚拟试穿、虚拟衣橱管理等功能。

**技术栈**：
- uni-app框架（支持跨平台）
- Vue 2
- SCSS样式预处理
- 微信云开发（云函数、云数据库、云存储）
- 自定义简化版Store（不依赖Vuex）

---

## 📁 项目结构与文件说明

```
dresscode-miniapp/
├── cloudfunctions/          # 云函数目录
│   ├── authLogin/          # 用户认证登录
│   ├── doSegment/          # 图片抠图处理
│   ├── listOutfits/        # 获取穿搭列表
│   └── README.md           # 云函数使用说明
├── components/             # 通用组件
│   ├── WeatherCard.vue     # 天气卡片组件
│   ├── SearchBar.vue       # 搜索框组件
│   ├── FilterPanel.vue     # 筛选面板组件
│   ├── OutfitCard.vue      # 穿搭卡片组件
│   └── MasonryGrid.vue     # 瀑布流布局组件
├── pages/                  # 页面目录
│   ├── login/              # 登录页
│   ├── home/               # 首页（穿搭瀑布流）
│   ├── styleTest/          # 风格测评页
│   ├── wardrobe/           # 试穿/虚拟衣橱页
│   ├── wardrobeStats/      # 衣橱统计仪表盘
│   ├── profile/            # 个人中心页
│   ├── outfitDetail/       # 穿搭详情页
│   ├── settings/           # 设置页
│   ├── upload/             # 上传照片页
│   ├── tryon/              # 虚拟试穿页（已合并到wardrobe）
│   ├── admin/              # 管理后台页
│   └── test/               # 系统诊断页
├── services/               # API服务层
│   └── api.js              # 云函数调用封装
├── static/                 # 静态资源
│   ├── tabbar/             # TabBar图标
│   ├── logo.png            # 应用Logo
│   └── sample-outfits.json # 示例穿搭数据
├── store/                  # 状态管理
│   ├── index.js            # Store入口
│   └── modules/            # Store模块
│       ├── user.js         # 用户状态模块
│       ├── outfit.js       # 穿搭状态模块
│       ├── wardrobe.js     # 衣橱状态模块
│       └── settings.js     # 设置状态模块
├── utils/                  # 工具函数
│   ├── imageUtil.js        # 图片处理工具
│   ├── recommend.js        # 推荐算法
│   └── transformMath.js    # 变换矩阵计算
├── App.vue                 # 应用入口组件
├── main.js                 # 应用入口文件
├── pages.json              # 页面配置文件
├── manifest.json           # 应用配置清单
├── uni.scss                # 全局样式变量
└── package.json            # 依赖配置

```

---

## 🗂️ 核心文件详解

### 一、入口文件

#### 1. `main.js`
**作用**：应用的主入口文件
- 引入Vue和App组件
- 引入并挂载Store到Vue原型
- 初始化uni-app应用

**关联文件**：
- → `App.vue` （应用根组件）
- → `store/index.js` （状态管理）

#### 2. `App.vue`
**作用**：应用根组件
- 定义全局生命周期（onLaunch, onShow, onHide）
- 全局样式定义
- 初始化应用配置

**关联文件**：
- ← `main.js` （被main.js引入）
- → `store/index.js` （访问全局状态）

#### 3. `pages.json`
**作用**：页面路由和窗口样式配置
- 定义所有页面路径
- 配置导航栏样式
- 配置TabBar（4个tab）
- 定义页面跳转权限

**关联文件**：
- → 所有pages下的页面文件
- → `static/tabbar/` （TabBar图标）

---

### 二、状态管理（Store）

#### 1. `store/index.js`
**作用**：状态管理中心（简化版Vuex实现）
- 整合所有模块的state、getters、mutations、actions
- 提供dispatch和commit方法
- 导出store实例供全局使用

**核心方法**：
- `dispatch(action, payload)` - 触发异步操作
- `commit(mutation, payload)` - 同步更新状态
- `getState(moduleName)` - 获取模块状态

**关联文件**：
- → `store/modules/user.js`
- → `store/modules/outfit.js`
- → `store/modules/wardrobe.js`
- → `store/modules/settings.js`
- ← `main.js` （被挂载到Vue原型）

#### 2. `store/modules/user.js`
**作用**：用户信息状态管理
- **state**：用户ID、昵称、头像、性别、风格偏好等
- **mutations**：更新用户信息、登录状态
- **actions**：
  - `loginAnonymously()` - 匿名登录
  - `loginWithWeChat()` - 微信登录
  - `logout()` - 退出登录
  - `updateProfile()` - 更新个人资料

**关联文件**：
- ← `pages/login/login.vue` （登录页调用）
- ← `pages/profile/profile.vue` （个人中心读取）
- ← `pages/styleTest/styleTest.vue` （保存风格偏好）

#### 3. `store/modules/outfit.js`
**作用**：穿搭数据状态管理
- **state**：穿搭列表、筛选条件、收藏列表
- **mutations**：更新穿搭列表、更新筛选条件、收藏/取消收藏
- **actions**：
  - `fetchOutfits()` - 获取穿搭列表
  - `toggleFavorite()` - 切换收藏状态
  - `filterOutfits()` - 筛选穿搭

**关联文件**：
- ← `pages/home/home.vue` （首页展示穿搭）
- ← `pages/outfitDetail/outfitDetail.vue` （详情页）
- → `services/api.js` （调用云函数）

#### 4. `store/modules/wardrobe.js`
**作用**：虚拟衣橱状态管理
- **state**：衣橱单品列表、分类、统计数据
- **mutations**：添加/删除单品、更新穿着记录
- **actions**：
  - `addItem()` - 添加衣橱单品
  - `removeItem()` - 删除单品
  - `markWorn()` - 标记已穿
  - `getStats()` - 获取统计数据

**关联文件**：
- ← `pages/wardrobe/wardrobe.vue` （衣橱页面）
- ← `pages/wardrobeStats/wardrobeStats.vue` （统计页面）

#### 5. `store/modules/settings.js`
**作用**：应用设置状态管理
- **state**：主题、语言、通知设置等
- **mutations**：更新设置
- **actions**：保存设置到本地

**关联文件**：
- ← `pages/settings/settings.vue` （设置页）

---

### 三、通用组件（Components）

#### 1. `components/WeatherCard.vue`
**作用**：天气卡片和每日穿搭推荐
- 显示当前城市天气信息
- 根据天气和星座推荐穿搭
- 支持城市切换和刷新推荐

**使用页面**：
- `pages/home/home.vue`

**依赖**：
- 天气API（待接入）
- 用户星座信息（从store获取）

#### 2. `components/SearchBar.vue`
**作用**：搜索框组件
- 输入关键词搜索穿搭
- 支持清空搜索
- 向父组件emit搜索事件

**使用页面**：
- `pages/home/home.vue`

**事件**：
- `@search` - 搜索事件
- `@clear` - 清空事件

#### 3. `components/FilterPanel.vue`
**作用**：穿搭筛选面板
- 快捷筛选标签（性别、季节、场合、风格）
- 高级筛选面板（可展开/收起）
- 限制多选数量（场合≤2，风格≤3）
- 根据性别动态显示风格选项

**使用页面**：
- `pages/home/home.vue`

**事件**：
- `@filter-change` - 筛选条件变化

**关联文件**：
- → `store/modules/user.js` （读取用户性别）
- → `store/modules/outfit.js` （更新筛选条件）

#### 4. `components/OutfitCard.vue`
**作用**：穿搭卡片组件
- 显示穿搭图片、标题、标签
- 收藏按钮交互
- 点击跳转详情页

**使用页面**：
- `pages/home/home.vue` （配合MasonryGrid使用）

**事件**：
- `@favorite` - 收藏事件
- `@click` - 点击事件

#### 5. `components/MasonryGrid.vue`
**作用**：瀑布流布局容器
- 将items分配到2列
- 自动平衡列高度
- 响应式布局

**使用页面**：
- `pages/home/home.vue`

**Props**：
- `items` - 要展示的数据数组

---

### 四、核心页面（Pages）

#### 1. `pages/login/login.vue`
**作用**：用户登录页
- 微信授权登录
- 匿名登录
- 跳过登录直接进入

**关联**：
- → `store/modules/user.js` （调用登录actions）
- → `services/api.js` （调用authLogin云函数）
- → `pages/home/home.vue` （登录成功后跳转）

#### 2. `pages/home/home.vue`
**作用**：应用首页，展示穿搭推荐
- 集成WeatherCard、SearchBar、FilterPanel
- 瀑布流展示穿搭列表
- 搜索和筛选功能
- 触底加载更多

**关联**：
- → `components/WeatherCard.vue`
- → `components/SearchBar.vue`
- → `components/FilterPanel.vue`
- → `components/MasonryGrid.vue`
- → `components/OutfitCard.vue`
- → `store/modules/outfit.js` （获取穿搭数据）
- → `store/modules/user.js` （获取用户偏好）
- → `pages/outfitDetail/outfitDetail.vue` （点击跳转）

#### 3. `pages/styleTest/styleTest.vue`
**作用**：风格测评问卷
- 5道多选题
- 进度条显示
- 计算主导风格类型（7种风格）
- 展示测评结果
- 保存风格偏好到用户信息

**风格类型**：
- 极简主义、运动休闲、Y2K潮流、优雅知性、经典永恒、商务专业、休闲随性

**关联**：
- → `store/modules/user.js` （保存风格偏好）
- → `pages/home/home.vue` （完成后跳转）

#### 4. `pages/wardrobe/wardrobe.vue`
**作用**：试穿/虚拟衣橱（2个tab切换）

**Tab1 - 虚拟试穿**：
- 上传照片（拍照/相册）
- 拍摄小贴士
- 试穿效果预览

**Tab2 - 虚拟衣橱**：
- 衣橱统计卡片（总单品、利用率、待处理）
- 右上角统计图标按钮
- 分类筛选（全部、上衣、裤子、外套等）
- 衣物网格展示
- 标记已穿/待处理
- 底部固定按钮（添加单品、上传穿搭）

**关联**：
- → `store/modules/wardrobe.js` （衣橱数据）
- → `pages/wardrobeStats/wardrobeStats.vue` （点击统计图标跳转）
- → `services/api.js` （调用doSegment云函数抠图）

#### 5. `pages/wardrobeStats/wardrobeStats.vue`
**作用**：衣橱统计仪表盘
- 4个统计卡片（衣物总数、新增单品、利用率、单次成本）
- 最常穿Top 5排行榜
- 待处理单品提示
- 衣橱优化建议

**关联**：
- ← `pages/wardrobe/wardrobe.vue` （从衣橱页跳转）
- → `store/modules/wardrobe.js` （获取统计数据）

#### 6. `pages/profile/profile.vue`
**作用**：个人中心页
- 用户信息头部（头像、昵称、ID）
- 统计数据（收藏、衣橱、上传）
- 个人资料展示（性别、风格偏好）
- 功能菜单（我的收藏、设置）
- 退出登录

**关联**：
- → `store/modules/user.js` （获取用户信息、退出登录）
- → `pages/settings/settings.vue` （跳转设置）

#### 7. `pages/outfitDetail/outfitDetail.vue`
**作用**：穿搭详情页
- 穿搭大图展示
- 标题、标签、单品标签
- 互动数据（喜欢、收藏、试穿数）
- 收藏和试穿按钮

**关联**：
- ← `pages/home/home.vue` （从首页点击进入）
- → `store/modules/outfit.js` （收藏操作）
- → `pages/wardrobe/wardrobe.vue` （点击试穿跳转）

#### 8. `pages/settings/settings.vue`
**作用**：应用设置页
- 通知设置
- 隐私设置
- 关于我们
- 清除缓存

**关联**：
- → `store/modules/settings.js`

---

### 五、服务层（Services）

#### `services/api.js`
**作用**：云函数调用封装
- 统一云函数调用接口
- 错误处理
- 请求响应拦截

**封装的云函数**：
- `callAuthLogin()` - 用户认证登录
- `callListOutfits()` - 获取穿搭列表
- `callDoSegment()` - 图片抠图处理

**关联文件**：
- → `cloudfunctions/` （调用云函数）
- ← 各个页面和store modules （被调用）

---

### 六、云函数（Cloud Functions）

#### 1. `cloudfunctions/authLogin/`
**作用**：用户认证和登录
- 微信登录授权
- 匿名登录
- 生成/更新用户信息
- 返回openid和用户数据

**调用方**：
- `pages/login/login.vue`
- `store/modules/user.js`

#### 2. `cloudfunctions/doSegment/`
**作用**：AI图片分割（抠图）
- 接收用户上传的照片
- 调用腾讯云AI接口
- 返回抠图后的图片

**调用方**：
- `pages/wardrobe/wardrobe.vue`（虚拟试穿）

#### 3. `cloudfunctions/listOutfits/`
**作用**：获取穿搭列表
- 根据筛选条件查询数据库
- 分页返回穿搭数据
- 支持搜索关键词

**调用方**：
- `pages/home/home.vue`
- `store/modules/outfit.js`

---

### 七、工具函数（Utils）

#### 1. `utils/imageUtil.js`
**作用**：图片处理工具
- 图片压缩
- 图片裁剪
- Base64编码/解码

**使用场景**：
- 上传照片前压缩
- 图片预览处理

#### 2. `utils/recommend.js`
**作用**：推荐算法
- 根据用户风格偏好推荐穿搭
- 根据天气推荐穿搭
- 协同过滤算法

**使用场景**：
- 首页推荐
- 天气推荐

#### 3. `utils/transformMath.js`
**作用**：变换矩阵计算
- 虚拟试穿时的图像变换
- 坐标转换
- 透视变换

**使用场景**：
- 虚拟试穿功能

---

## 🔄 数据流与页面关联

### 登录流程
```
用户打开应用
  ↓
pages/login/login.vue
  ↓
点击登录按钮
  ↓
store/modules/user.js (dispatch 'user/loginWithWeChat')
  ↓
services/api.js (callAuthLogin)
  ↓
cloudfunctions/authLogin
  ↓
返回用户信息
  ↓
store更新用户状态
  ↓
跳转到 pages/home/home.vue
```

### 首页穿搭浏览流程
```
pages/home/home.vue 加载
  ↓
从 store/modules/user.js 获取用户性别和风格偏好
  ↓
从 store/modules/outfit.js 获取穿搭列表
  ↓
services/api.js 调用 cloudfunctions/listOutfits
  ↓
展示在 components/MasonryGrid.vue 中
  ↓
每个穿搭使用 components/OutfitCard.vue 渲染
  ↓
点击穿搭卡片
  ↓
跳转到 pages/outfitDetail/outfitDetail.vue
```

### 风格测评流程
```
pages/styleTest/styleTest.vue 开始测评
  ↓
用户回答5道题
  ↓
计算主导风格
  ↓
展示测评结果
  ↓
store/modules/user.js (commit 'user/SET_STYLE_PREFS')
  ↓
更新用户风格偏好
  ↓
跳转到首页，看到个性化推荐
```

### 虚拟衣橱流程
```
pages/wardrobe/wardrobe.vue (虚拟衣橱tab)
  ↓
从 store/modules/wardrobe.js 获取衣橱数据
  ↓
显示衣橱统计卡片
  ↓
点击右上角统计图标
  ↓
跳转到 pages/wardrobeStats/wardrobeStats.vue
  ↓
展示详细统计数据和优化建议
```

---

## 🎨 UI设计规范

### 颜色主题
- **主色**：紫色 `#7C3AED`
- **辅色**：粉紫色 `#C364F9`
- **渐变**：`linear-gradient(135deg, #7C3AED 0%, #C364F9 100%)`
- **背景**：`#F8F8F8`
- **文本**：
  - 主要文本：`#333`
  - 次要文本：`#666`
  - 辅助文本：`#999`

### 尺寸规范
- **圆角**：20-40rpx（卡片）、8-16rpx（小元素）
- **间距**：20-40rpx
- **按钮高度**：88rpx
- **字体大小**：
  - 标题：40-48rpx
  - 正文：28-30rpx
  - 辅助：24-26rpx

---

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置微信云开发
- 在微信开发者工具中创建云开发环境
- 复制环境ID到 `manifest.json`

### 3. 部署云函数
```bash
# 在微信开发者工具中右键每个云函数
# 选择"上传并部署：云端安装依赖"
```

### 4. 运行项目
```bash
# 使用HBuilderX或微信开发者工具打开项目
# 点击运行 → 运行到小程序模拟器
```

---

## 📝 待实现功能

### 高优先级
1. 天气API接入（WeatherCard组件）
2. 穿搭列表云函数对接（home页面）
3. 图片抠图云函数完善（虚拟试穿）
4. 用户登录流程完善

### 中优先级
1. 收藏列表页面（pages/favorites/favorites.vue）
2. 我的上传页面（pages/myUploads/myUploads.vue）
3. 编辑个人资料页面（pages/editProfile/editProfile.vue）
4. 添加衣橱单品页面（pages/addWardrobeItem/addWardrobeItem.vue）

### 低优先级
1. TabBar自定义图标设计
2. 动画效果优化
3. 性能优化（图片懒加载、虚拟滚动）
4. 错误边界处理

---

## 📦 依赖说明

### 核心依赖
- `vue`: ^2.6.11 - Vue框架
- `uni-app`: 最新版 - uni-app框架

### 开发依赖
- `@dcloudio/uni-cli`: 最新版 - uni-app命令行工具
- `sass`: ^1.x - SCSS预处理器

---

## 🐛 已知问题

1. **TabBar图标缺失**：风格测评tab的图标文件缺失，当前临时使用其他图标
2. **Vue类型警告**：IDE显示Vue全局类型警告，但不影响运行（uni-app项目正常现象）

---

## 📞 技术支持

如有问题，请查看：
- [uni-app官方文档](https://uniapp.dcloud.io/)
- [微信小程序官方文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [微信云开发文档](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html)

---

## 📄 License

MIT License

---

**最后更新**：2025-12-09
