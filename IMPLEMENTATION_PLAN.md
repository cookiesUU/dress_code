# DressCode 项目实施计划 - 完整对比与待办清单

## 📊 当前状态 vs 需求对比分析

### ✅ 已完成的部分（约40%）

#### 1. 基础架构 ✅
- [x] uni-app Vue2 项目搭建完成
- [x] 简化版 Store 状态管理（不依赖Vuex）
- [x] 云函数基础架构（已有3个云函数）
- [x] 目录结构基本符合要求
- [x] TabBar配置（4个tab，需调整为5个）

#### 2. 核心页面（部分完成）
- [x] `pages/login/login.vue` - 登录页（需增强）
- [x] `pages/home/home.vue` - 首页（需增强）
- [x] `pages/styleTest/styleTest.vue` - 风格测评（已有基础）
- [x] `pages/wardrobe/wardrobe.vue` - 衣橱（需大幅增强）
- [x] `pages/upload/upload.vue` - 上传页（基础实现）
- [x] `pages/profile/profile.vue` - 个人中心（需增强）
- [x] `pages/outfitDetail/outfitDetail.vue` - 详情页
- [x] `pages/admin/admin.vue` - 管理后台（基础）

#### 3. 已有组件
- [x] `WeatherCard.vue` - 天气卡片（需接入真实API）
- [x] `SearchBar.vue` - 搜索框 ✅
- [x] `FilterPanel.vue` - 筛选面板 ✅
- [x] `MasonryGrid.vue` - 瀑布流 ✅
- [x] `OutfitCard.vue` - 穿搭卡片 ✅

#### 4. 已有云函数
- [x] `authLogin` - 用户认证（需完善微信登录）
- [x] `listOutfits` - 穿搭列表（需完善筛选）
- [x] `doSegment` - 抠图功能（需接入remove.bg）

#### 5. 已有工具函数
- [x] `utils/imageUtil.js` - 图片工具
- [x] `utils/recommend.js` - 推荐算法
- [x] `utils/transformMath.js` - 变换计算

---

### ❌ 缺失的部分（约60%）

## 🎯 待实现功能分类

### 一、【高优先级】核心功能完善（2-3天）

#### 1.1 登录页增强 (`pages/login/login.vue`)
**当前状态**：基础登录页面存在，但缺少详细布局
**待实现**：
- [ ] 完整UI布局（垂直居中，Logo 120px高度）
- [ ] 昵称输入框（可选）
- [ ] 微信登录按钮（全宽，圆角8px，#1AAD19）
- [ ] 匿名登录链接
- [ ] 真实微信登录流程（uni.login + authLogin云函数）
- [ ] 登录成功后跳转逻辑
- [ ] 登录态持久化（uni.setStorageSync）

**实现方式**：
```vue
// 增强现有 login.vue
- 优化UI布局（参考需求第三章-1）
- 实现微信授权流程
- 调用 store.dispatch('user/loginWithWeChat')
- 保存登录态到storage
```

---

#### 1.2 首页完整布局 (`pages/home/home.vue`)
**当前状态**：基础首页，有组件但布局不完整
**待实现**：
- [ ] **NavBar** 自定义导航栏（56px高度）
  - 左侧菜单/个人入口图标
  - 中间"DressCode"标题
  - 右侧"旅行模式"按钮
  
- [ ] **WeatherCard** 详细布局（140-180px）
  - 左40%：城市+天气图标+温度(28px)+风级
  - 右60%：今日推荐穿搭卡+刷新按钮
  - 底部：小贴士+切换城市图标
  - 接入真实天气API（和风/OpenWeather）
  
- [ ] **SearchBar** 下方放置（48px高度）
  - 搜索功能联动 store.setQuery()
  
- [ ] **FilterPanel** 折叠式筛选
  - 默认显示6-8个常用标签
  - 三条杠展开详细筛选modal
  - 限制：场合≤2，风格≤3
  - 根据性别显示不同默认风格
  
- [ ] **MasonryGrid** 瀑布流主内容
  - 2列布局，距边12px，gap 8px
  - 图片按原比例，max height 420px
  - 上拉加载更多（分页）
  - 下拉刷新
  
- [ ] **Floating Travel Button** 右下角（56px直径）
  - 点击弹出 TravelPlannerModal
  
- [ ] **OutfitCard** 详细交互
  - 图片+半透明overlay(56px高度)
  - Title + 收藏按钮 + 试穿按钮
  - 点击图片→详情页
  - 点击收藏→optimistic UI更新
  
**实现方式**：
```vue
// 在现有 home.vue 基础上
1. 添加自定义 NavBar 组件
2. 增强 WeatherCard 布局和天气API接入
3. 调整各组件布局顺序和样式
4. 实现 TravelPlannerModal 组件
5. 完善 OutfitCard 交互逻辑
```

---

#### 1.3 风格测评完整流程 (`pages/styleTest/styleTest.vue`)
**当前状态**：基础测评页面存在
**待实现**：
- [ ] 进度条（step indicator）
- [ ] 问题详细设计：
  - 职业类型（单选/多选）
  - 预算区间（滑动选择）
  - 主要穿搭场合（多选）
  - 身高/体重/围度输入
  - **上传站立全身照**（调用身材识别模型）
  - **肤色拍照**（调用肤色识别模型）
- [ ] 每步保存到 stores/user
- [ ] 调用 `api.analyzeStyle(userProfile)` 云函数
- [ ] 最终页面显示风格画像（标签云/图表）
- [ ] 3个推荐风格+"设为默认偏好"按钮
- [ ] 进度条实时更新
- [ ] 图片上传进度条

**实现方式**：
```vue
// 增强现有 styleTest.vue
1. 添加步骤进度条组件
2. 设计每个问题的UI（统一卡片式）
3. 实现图片上传组件（ImageUploader）
4. 调用身材/肤色识别API（或mock）
5. 生成风格画像展示页
6. 保存结果到 store.user.stylePrefs
```

---

#### 1.4 试穿/虚拟衣橱核心功能 (`pages/wardrobe/wardrobe.vue` + `pages/tryon/tryon.vue`)
**当前状态**：基础衣橱页面，试穿功能未完整实现
**待实现**：

##### 方案选择：
由于需求要求 `tryon/tryon.vue` 独立存在，建议：
- **保留** `pages/wardrobe/wardrobe.vue` 作为衣橱管理页
- **独立** `pages/tryon/tryon.vue` 作为试穿Canvas页面

##### `pages/tryon/tryon.vue` 完整实现：
- [ ] **顶部工具栏**
  - 返回/保存/上传/切换衣橱/分类选择
  
- [ ] **左侧/上方操作区**
  - 选择照片：拍照/相册/模板导入
  - 抠图进度指示（progress bar + 状态文本）
  - 手动触发重抠图/回退
  - 选择衣物：收藏穿搭 or 虚拟衣橱单品
  - 分类过滤：上衣/裤子/外套/连体/配饰/鞋子
  
- [ ] **中间Canvas画布**
  - 底层：已抠人像（透明背景）
  - 上层：多个衣物图层（可独立控制）
  - 每个图层支持：拖拽/缩放/旋转/z-index
  - 手势支持：GestureTransform组件
  - 实时显示transform数值（dx,dy,scale,rotation）
  - 设备像素比处理（高清导出）
  
- [ ] **底部操作区**
  - 保存：本地+云端+相册
  - 重置
  - 上传
  - 分享
  - "加入衣橱"按钮（裁剪单件并保存）
  
- [ ] **智能匹配按钮**
  - 调用 `api.composeTryOnServer()` 后端合成

##### `pages/wardrobe/wardrobe.vue` 增强：
- [ ] **WardrobeGrid 网格展示**
  - 缩略图+分类tag+价格+穿着次数
  - 支持分类筛选
  - 编辑/删除操作
  
- [ ] **WardrobeItemEditor 编辑组件**
  - 分类/标签/价格/备注
  - 放入"待处理"/"收藏"
  
- [ ] **StatsDashboard 统计仪表盘**
  - 衣物总数
  - 近3月新增
  - 利用率计算
  - Top5榜单
  - 平均价格/穿着比
  - 待处理清单
  
- [ ] **衣橱优化建议**
  - 调用后端大模型/规则引擎
  - 显示3-5条建议
  - 一键生成二手清单（导出CSV）
  
- [ ] **拍平铺上传模板**
  - 6类模板引导
  - 拍摄提示（自然光/白背景/平铺）
  - 调用 doSegment 抠图
  - 保存为衣橱单品

**实现方式**：
```
1. 创建 GestureTransform.vue 组件（手势控制）
2. 创建 WardrobeGrid.vue 组件
3. 创建 WardrobeItemEditor.vue 组件
4. 创建 StatsDashboard.vue 组件
5. 在 tryon.vue 实现 Canvas 多图层管理
6. 实现图层控制逻辑（transformMath.js）
7. 集成 doSegment 云函数
8. 实现保存到本地相册逻辑
9. 实现衣橱CRUD操作
```

---

### 二、【中优先级】辅助功能（1-2天）

#### 2.1 旅行模式功能
**当前状态**：未实现
**待实现**：
- [ ] **TravelPlannerModal 组件**
  - 旅行开始/结束日期
  - 城市/地标输入
  - 关键节点（可添加多个）
  - 希望风格（单选/多选）
  - 每日活动强度（低/中/高）
  - 天气偏好（保暖/清凉/防雨）
  
- [ ] **云函数 generateTravelPlan**
  - 接收参数
  - 调用LLM/规则引擎
  - 返回每日穿搭计划
  
- [ ] **首页日历视图**
  - 替代"今日推荐"区块
  - 显示每日穿搭
  - 可编辑/保存/取消/导出

**实现方式**：
```vue
// 新建 components/TravelPlannerModal.vue
// 新建 cloudfunctions/generateTravelPlan
// 在 home.vue 中集成旅行计划展示
```

---

#### 2.2 上传穿搭完整流程 (`pages/upload/upload.vue`)
**当前状态**：基础上传页面
**待实现**：
- [ ] **ImageUploader 组件**
  - 选择图片
  - 压缩预览
  - 上传进度条
  
- [ ] **Metadata 表单**
  - title（文本输入）
  - tags（多选+可新建）
  - season（单选）
  - scene（单选）
  - style（多选）
  - gender（单选）
  
- [ ] **云函数 uploadImageAndSave**
  - 图片上传到云存储
  - 保存 outfit meta 到数据库
  - 返回 outfitId
  
- [ ] **审核流程**
  - 自动上架 or 等待审核
  - 管理员审核界面（admin页面）

**实现方式**：
```vue
// 新建 components/ImageUploader.vue
// 增强 upload.vue 表单
// 新建 cloudfunctions/uploadImageAndSave
// 在 admin.vue 增加审核列表
```

---

#### 2.3 个人中心完善 (`pages/profile/profile.vue`)
**当前状态**：基础个人中心
**待实现**：
- [ ] **Tabs切换**
  - 收藏
  - 我的上传
  - 衣橱
  - 试穿历史
  - 设置
  
- [ ] **编辑资料**
  - 性别、风格偏好（≤3）
  - 生日（星座推荐）
  - 联系方式（可选）
  
- [ ] **收藏列表**
  - 网格展示
  - 点击跳转试穿/详情
  
- [ ] **我的上传**
  - 管理自己上传的outfits
  - 修改/删除
  
- [ ] **试穿历史**
  - 缩略列表
  - 查看大图/重新编辑

**实现方式**：
```vue
// 在 profile.vue 添加 tab 切换
// 新建子组件：FavoritesList, MyUploadsList, TryonHistory
// 调用对应云函数获取数据
```

---

### 三、【必需】云函数与AI接口（2-3天）

#### 3.1 必需云函数（7个）

##### ✅ 已有（需完善）
1. **authLogin** - 用户认证
   - [x] 基础实现存在
   - [ ] 完善微信 jscode2session 调用
   - [ ] 查找或创建 users 文档
   - [ ] 返回完整 user 对象

2. **listOutfits** - 穿搭列表
   - [x] 基础实现存在
   - [ ] 完善 filters 筛选逻辑
   - [ ] 分页功能
   - [ ] 文本搜索（title/tags）

3. **doSegment** - 图片抠图
   - [x] 基础实现存在
   - [ ] 接入 remove.bg API
   - [ ] 上传PNG到云存储
   - [ ] 返回 transparentUrl
   - [ ] per-user rate limiting

##### ❌ 待新建
4. **saveOutfitMeta** - 保存穿搭元数据
   - [ ] 接收图片+meta
   - [ ] 存入 outfits collection
   - [ ] 返回 outfitId

5. **toggleFavorite** - 收藏/取消收藏
   - [ ] create/delete favorites doc
   - [ ] userId + outfitId

6. **listFavorites** - 获取收藏列表
   - [ ] 根据 userId 查询
   - [ ] 返回 outfit 列表

7. **getUploadToken** - 获取上传签名（可选）
   - [ ] 生成云存储上传token
   - [ ] 返回签名URL

##### 可选云函数（高级功能）
8. **composeTryOn** - 高质量合成
   - [ ] 使用 Sharp 或深度模型
   - [ ] 服务端合成试穿效果

9. **generateTravelPlan** - 旅行计划生成
   - [ ] 调用 LLM API
   - [ ] 返回行程穿搭计划

10. **analyzeBodyAndSkin** - 身材/肤色识别
    - [ ] 调用身材识别API
    - [ ] 返回 bodyShape + skinTone

11. **optimizeWardrobe** - 衣橱优化建议
    - [ ] 调用 LLM
    - [ ] 返回优化建议列表

---

#### 3.2 AI/大模型接口对接

##### 必需接口
1. **抠图服务**（必需）
   - 服务：remove.bg 或 腾讯人像抠图
   - 调用位置：`cloudfunctions/doSegment`
   - 环境变量：`REMOVE_BG_KEY`
   - Mock方式：返回原图URL

2. **天气API**（必需）
   - 服务：和风天气 或 OpenWeather
   - 调用位置：`components/WeatherCard.vue` 或新建云函数
   - 环境变量：`WEATHER_API_KEY`
   - Mock方式：返回固定天气数据

##### 强烈建议
3. **身材识别模型**
   - 服务：腾讯云AI 或 自建模型
   - 输入：站立正面图+侧面图
   - 输出：`{bodyShape, measurements}`
   - 调用位置：`cloudfunctions/analyzeBodyAndSkin`
   - Mock方式：返回 `{bodyShape: 'hourglass', measurements: {...}}`

4. **肤色识别模型**
   - 服务：腾讯云AI 或 自建模型
   - 输入：面部照片
   - 输出：`{skinTone: 'warm'|'cool'|'neutral'}`
   - 调用位置：`cloudfunctions/analyzeBodyAndSkin`
   - Mock方式：返回 `{skinTone: 'neutral'}`

##### 可选
5. **试穿合成大模型**
   - 服务：VITON / CP-VTON API
   - 调用位置：`cloudfunctions/composeTryOn`
   - Mock方式：前端Canvas合成

6. **智能穿搭建议（LLM）**
   - 服务：OpenAI GPT / Claude / 国产大模型
   - 调用位置：`cloudfunctions/generateTravelPlan`, `optimizeWardrobe`
   - 环境变量：`LLM_API_KEY`
   - Mock方式：返回预设文本建议

---

### 四、【关键】缺失组件（1天）

#### 4.1 必需新建组件（8个）

1. **NavBar.vue** - 自定义导航栏
   - Props: title, showBack, rightButton
   - 高度56px
   - 左中右布局

2. **BottomTab.vue** - 自定义TabBar（可选，pages.json已有）
   - 5个tab（需调整pages.json）

3. **TravelPlannerModal.vue** - 旅行计划弹窗
   - 表单输入
   - 生成按钮
   - 结果展示

4. **GestureTransform.vue** - 手势变换组件
   - 多点触控
   - 拖拽/缩放/旋转
   - emit transform事件

5. **ImageUploader.vue** - 图片上传组件
   - 选择图片
   - 压缩
   - 上传进度
   - emit uploaded事件

6. **WardrobeGrid.vue** - 衣橱网格
   - 网格布局
   - 缩略图展示
   - 点击编辑

7. **WardrobeItemEditor.vue** - 衣物编辑器
   - 表单输入
   - 分类/标签/价格
   - 保存/删除

8. **StatsDashboard.vue** - 统计仪表盘
   - 4个统计卡片
   - Top5榜单
   - 优化建议列表

---

### 五、【配套】数据与测试（1天）

#### 5.1 样例数据完善
- [ ] `static/sample-outfits.json` 扩展到50+条
- [ ] 新建 `static/sample-wardrobe.json`（衣橱示例）
- [ ] 新建 `static/sample-users.json`（用户示例）
- [ ] 数据库初始化脚本

#### 5.2 测试用例（至少10个）
1. [ ] 登录测试：微信登录+匿名登录
2. [ ] 天气推荐测试：不同城市返回不同推荐
3. [ ] 搜索测试：关键词搜索
4. [ ] 筛选测试：性别/季节/场合/风格筛选
5. [ ] 收藏测试：收藏/取消收藏+UI更新
6. [ ] 上传衣服到衣橱：拍照→抠图→加入衣橱
7. [ ] TryOn流程：选照片→抠图→选衣物→调整→保存
8. [ ] 旅行计划：填写参数→生成→编辑
9. [ ] 风格测评：完成问卷→生成画像→保存
10. [ ] 衣橱统计：查看数据+优化建议

---

## 📋 完整实施计划（5-7天）

### 第一阶段：核心页面与组件（3天）

#### Day 1：登录+首页基础
- [ ] 上午：完善 `login.vue` UI和逻辑
- [ ] 下午：增强 `home.vue` NavBar + WeatherCard
- [ ] 晚上：接入天气API（或mock）

#### Day 2：首页完整功能
- [ ] 上午：完善 FilterPanel + MasonryGrid
- [ ] 下午：OutfitCard交互 + TravelPlannerModal组件
- [ ] 晚上：测试首页完整流程

#### Day 3：试穿核心功能
- [ ] 上午：实现 GestureTransform 组件
- [ ] 下午：完善 `tryon.vue` Canvas多图层
- [ ] 晚上：接入 doSegment 云函数+测试

---

### 第二阶段：衣橱与测评（2天）

#### Day 4：衣橱管理
- [ ] 上午：WardrobeGrid + WardrobeItemEditor 组件
- [ ] 下午：StatsDashboard 组件
- [ ] 晚上：完善 `wardrobe.vue` 功能

#### Day 5：风格测评+上传
- [ ] 上午：完善 `styleTest.vue` 问卷流程
- [ ] 下午：ImageUploader + `upload.vue` 完整实现
- [ ] 晚上：测试测评+上传流程

---

### 第三阶段：云函数与AI接口（1-2天）

#### Day 6：云函数开发
- [ ] 上午：完善现有3个云函数
- [ ] 下午：新建4个必需云函数
- [ ] 晚上：部署+测试

#### Day 7：AI接口对接（可选）
- [ ] 上午：对接remove.bg抠图
- [ ] 下午：对接身材/肤色识别（或mock）
- [ ] 晚上：对接LLM（旅行计划/衣橱优化）或mock

---

### 第四阶段：完善与测试（1天）

#### Day 8：测试与交付
- [ ] 上午：完整功能测试（10个测试用例）
- [ ] 下午：优化UI+修复bug
- [ ] 晚上：编写文档+部署说明

---

## 🎯 各文件实现方式总结

### 新建文件列表（按优先级）

#### 高优先级（必须）
```
/components
  ├── NavBar.vue ⭐⭐⭐⭐⭐
  ├── TravelPlannerModal.vue ⭐⭐⭐⭐
  ├── GestureTransform.vue ⭐⭐⭐⭐⭐
  ├── ImageUploader.vue ⭐⭐⭐⭐
  ├── WardrobeGrid.vue ⭐⭐⭐⭐⭐
  ├── WardrobeItemEditor.vue ⭐⭐⭐⭐
  └── StatsDashboard.vue ⭐⭐⭐⭐

/cloudfunctions
  ├── saveOutfitMeta/ ⭐⭐⭐⭐
  ├── toggleFavorite/ ⭐⭐⭐⭐
  ├── listFavorites/ ⭐⭐⭐⭐
  ├── getUploadToken/ ⭐⭐⭐
  ├── generateTravelPlan/ ⭐⭐⭐ (可选)
  ├── analyzeBodyAndSkin/ ⭐⭐⭐ (可选)
  └── optimizeWardrobe/ ⭐⭐ (可选)

/static
  ├── sample-wardrobe.json ⭐⭐⭐
  └── sample-users.json ⭐⭐⭐
```

#### 增强现有文件
```
pages/login/login.vue ⭐⭐⭐⭐⭐ (重点增强)
pages/home/home.vue ⭐⭐⭐⭐⭐ (重点增强)
pages/tryon/tryon.vue ⭐⭐⭐⭐⭐ (几乎重写)
pages/wardrobe/wardrobe.vue ⭐⭐⭐⭐⭐ (重点增强)
pages/styleTest/styleTest.vue ⭐⭐⭐⭐ (增强)
pages/upload/upload.vue ⭐⭐⭐⭐ (增强)
pages/profile/profile.vue ⭐⭐⭐ (增强)
pages/outfitDetail/outfitDetail.vue ⭐⭐⭐ (增强)

components/WeatherCard.vue ⭐⭐⭐⭐⭐ (接入API)
components/FilterPanel.vue ⭐⭐⭐ (微调)

cloudfunctions/authLogin/ ⭐⭐⭐⭐ (完善微信登录)
cloudfunctions/listOutfits/ ⭐⭐⭐⭐ (完善筛选)
cloudfunctions/doSegment/ ⭐⭐⭐⭐⭐ (接入remove.bg)

services/api.js ⭐⭐⭐⭐⭐ (添加新方法)
store/modules/user.js ⭐⭐⭐ (完善)
store/modules/wardrobe.js ⭐⭐⭐⭐ (完善)
```

---

## 🔧 技术实现细节

### Canvas多图层管理（tryon.vue核心）
```javascript
// 数据结构
layers = [
  {
    id: 'layer_1',
    type: 'person' | 'clothing',
    imageUrl: '/temp/xxx.png',
    transform: {dx: 0, dy: 0, scale: 1, rotation: 0},
    zIndex: 0,
    visible: true
  }
]

// 渲染逻辑
renderCanvas() {
  const ctx = canvas.getContext('2d')
  layers.sort((a,b) => a.zIndex - b.zIndex)
  layers.forEach(layer => {
    if (layer.visible) {
      ctx.save()
      ctx.translate(layer.transform.dx, layer.transform.dy)
      ctx.rotate(layer.transform.rotation)
      ctx.scale(layer.transform.scale, layer.transform.scale)
      ctx.drawImage(layer.image, 0, 0)
      ctx.restore()
    }
  })
}

// 手势处理（GestureTransform.vue）
onTouchMove(e) {
  if (e.touches.length === 1) {
    // 单指拖拽
    updateTransform({dx: ..., dy: ...})
  } else if (e.touches.length === 2) {
    // 双指缩放+旋转
    const distance = getDistance(touch1, touch2)
    const angle = getAngle(touch1, touch2)
    updateTransform({scale: ..., rotation: ...})
  }
}
```

### 天气API接入（WeatherCard.vue）
```javascript
// 选项1：和风天气
async getWeather(lat, lon) {
  const res = await uniCloud.httpclient.request({
    url: 'https://devapi.qweather.com/v7/weather/now',
    data: {
      location: `${lon},${lat}`,
      key: process.env.WEATHER_API_KEY
    }
  })
  return res.data
}

// 选项2：OpenWeather
async getWeather(lat, lon) {
  const res = await uniCloud.httpclient.request({
    url: 'https://api.openweathermap.org/data/2.5/weather',
    data: {
      lat, lon,
      appid: process.env.WEATHER_API_KEY
    }
  })
  return res.data
}
```

### 抠图API接入（doSegment云函数）
```javascript
// remove.bg
const FormData = require('form-data')
const form = new FormData()
form.append('image_url', imageUrl)
form.append('size', 'auto')

const res = await axios.post('https://api.remove.bg/v1.0/removebg', form, {
  headers: {
    'X-Api-Key': process.env.REMOVE_BG_KEY,
    ...form.getHeaders()
  },
  responseType: 'arraybuffer'
})

// 上传到云存储
const result = await uniCloud.uploadFile({
  cloudPath: `segments/${userId}_${Date.now()}.png`,
  fileContent: Buffer.from(res.data)
})

return result.fileID
```

---

## 📦 环境变量配置

### CloudBase环境变量列表
```json
{
  "WX_APPID": "your_wx_appid",
  "WX_SECRET": "your_wx_secret",
  "REMOVE_BG_KEY": "your_removebg_api_key",
  "WEATHER_API_KEY": "your_weather_api_key",
  "LLM_API_KEY": "your_llm_api_key",  // 可选
  "VITON_API_URL": "your_viton_endpoint"  // 可选
}
```

### Mock模式切换
```javascript
// services/api.js
export function setMockMode(enabled) {
  mockMode = enabled
}

// App.vue onLaunch
this.$store.dispatch('settings/setMockMode', true) // 开发环境
```

---

## ✅ 验收标准清单

### 登录流程 ✅
- [ ] 微信登录成功后 stores/user 有 user.id
- [ ] 登录态写入 uni.setStorageSync
- [ ] 刷新/重启后登录态保留

### 首页 ✅
- [ ] WeatherCard 显示真实天气（或mock数据）
- [ ] 能生成"今日推荐"穿搭
- [ ] Search+FilterPanel 正确筛选 MasonryGrid
- [ ] OutfitCard 收藏/试穿/详情按钮工作
- [ ] 上拉加载更多

### 风格测评 ✅
- [ ] 完成问卷生成风格画像
- [ ] 保存到 user.profile.stylePrefs
- [ ] 上传照片能调用识别API（或mock）

### TryOn/Wardrobe ✅
- [ ] 上传照片→doSegment→返回透明图
- [ ] Canvas 多图层拖拽/缩放/旋转
- [ ] 保存合成图到相册
- [ ] 加入衣橱功能
- [ ] WardrobeGrid 显示衣橱单品
- [ ] StatsDashboard 统计正确

### Upload/Admin ✅
- [ ] 上传穿搭保存到数据库
- [ ] 管理员能看到待审核列表

### AI接口 ✅
- [ ] 若后端未接真实模型，必须有mock返回
- [ ] Mock返回结构与真实接口一致

### 测试 ✅
- [ ] 10个测试用例全部通过
- [ ] 微信开发者工具无JS error
- [ ] 真机预览正常

---

## 📝 交付文档清单

### 必交文档
1. [ ] **README.md** - 项目说明+快速开始
2. [ ] **DEPLOYMENT.md** - 部署指南（云函数+环境变量）
3. [ ] **API_GUIDE.md** - API接口文档+Mock说明
4. [ ] **TEST_CASES.md** - 测试用例详细步骤
5. [ ] **CHANGELOG.md** - 更新日志

### 代码交付
- [ ] 所有前端文件（pages/components/store/services/utils）
- [ ] 所有云函数（cloudfunctions/）
- [ ] 样例数据（static/*.json）
- [ ] 配置文件（pages.json/manifest.json）

---

## 🎯 总结：实施优先级

### P0 - 必须实现（核心功能）
1. 登录页完整实现
2. 首页NavBar + WeatherCard + 筛选
3. TryOn Canvas多图层+手势
4. Wardrobe衣橱管理
5. doSegment抠图功能
6. 基础云函数（authLogin, listOutfits, saveOutfitMeta, toggleFavorite）

### P1 - 强烈建议（增强体验）
1. 风格测评完整流程
2. 旅行模式
3. 衣橱统计仪表盘
4. 身材/肤色识别（可mock）
5. 真实天气API接入

### P2 - 可选（锦上添花）
1. 高质量试穿合成（服务端）
2. LLM智能建议
3. 管理员审核系统完善
4. 动画效果优化

---

**预计总工时**：5-7个工作日（按每天8小时计算）
- 核心功能（P0）：3-4天
- 增强功能（P1）：1-2天
- 测试与文档：1天
- 可选功能（P2）：根据时间弹性安排

---

**建议实施策略**：
1. **第一轮**：实现所有P0功能，确保核心流程可用（3-4天）
2. **第二轮**：补充P1功能，提升用户体验（1-2天）
3. **第三轮**：测试+文档+部署（1天）
4. **第四轮**：根据反馈迭代P2功能（弹性）

**Mock模式说明**：
- 所有AI接口（身材识别/肤色识别/试穿合成/LLM）初期均使用Mock
- Mock返回结构与真实API完全一致
- 通过环境变量或settings切换Mock/Real模式
- 在README中明确说明如何切换
