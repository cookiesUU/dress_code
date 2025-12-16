# DressCode 待办清单（按优先级）

## 📌 当前完成度：约40%

---

## 🔥 P0级 - 核心必做（3-4天）

### 第1天：登录+首页基础

#### 上午：登录页 (`pages/login/login.vue`)
- [ ] UI布局重构（垂直居中，Logo 120px）
- [ ] 昵称输入框（placeholder）
- [ ] 微信登录按钮（#1AAD19，圆角8px）
- [ ] 匿名登录链接
- [ ] `uni.login()` + `authLogin` 云函数调用
- [ ] 登录态持久化（storage）
- [ ] 跳转逻辑（→ home）

#### 下午：首页导航+天气
- [ ] 创建 `components/NavBar.vue`（56px高度）
  - 左：菜单图标
  - 中：DressCode标题
  - 右：旅行模式按钮
- [ ] 增强 `components/WeatherCard.vue`（140-180px）
  - 左40%：城市+天气图标+温度28px+风级
  - 右60%：推荐卡+刷新按钮
  - 底部：小贴士+切换城市
  - 接入天气API（或mock）

#### 晚上：首页布局
- [ ] 调整 `pages/home/home.vue` 布局顺序
  - NavBar → WeatherCard → SearchBar → FilterPanel → MasonryGrid
- [ ] 测试搜索+筛选联动
- [ ] 测试上拉加载+下拉刷新

---

### 第2天：首页完整功能

#### 上午：筛选面板
- [ ] 完善 `components/FilterPanel.vue`
  - 默认显示6-8个常用标签
  - 三条杠展开详细modal
  - 限制：场合≤2，风格≤3
  - 根据性别显示默认风格（男性/女性不同）
- [ ] 风格预置标签
  - 男性：运动系/商务风/日系工装/港风复古/极简
  - 女性：Clean fit/Y2K/轻奢干练/法式风情/韩系简约

#### 下午：旅行模式
- [ ] 创建 `components/TravelPlannerModal.vue`
  - 旅行日期选择
  - 城市/地标输入
  - 关键节点（可添加多个）
  - 希望风格/活动强度/天气偏好
  - 生成按钮
- [ ] 在 home.vue 添加右下角浮动按钮（56px直径）
- [ ] 点击弹出modal

#### 晚上：穿搭卡片交互
- [ ] 完善 `components/OutfitCard.vue`
  - 图片+半透明overlay(56px)
  - Title+收藏❤+试穿按钮
  - 点击图片→详情页
  - 点击收藏→optimistic UI更新
  - 调用 `api.toggleFavorite()`
- [ ] 测试完整首页流程

---

### 第3天：试穿核心功能

#### 上午：手势变换组件
- [ ] 创建 `components/GestureTransform.vue`
  - Props: initialTransform
  - 单指拖拽（dx, dy）
  - 双指缩放（scale）
  - 双指旋转（rotation）
  - Emit: transformChange, selected
- [ ] 测试多点触控

#### 下午：试穿Canvas
- [ ] 重构 `pages/tryon/tryon.vue`
  - 顶部工具栏（返回/保存/上传/分类）
  - 左侧操作区
    - 选择照片（拍照/相册/模板）
    - 抠图进度条+状态文本
    - 选择衣物（收藏/衣橱）
    - 分类过滤（上衣/裤子/外套/连体/配饰/鞋）
  - 中间Canvas画布
    - 多图层管理（person + clothing layers）
    - 集成 GestureTransform
    - 实时显示transform数值
  - 底部操作区
    - 保存/重置/上传/分享
    - "加入衣橱"按钮

#### 晚上：抠图功能
- [ ] 完善 `cloudfunctions/doSegment`
  - 接入 remove.bg API
  - 环境变量：`REMOVE_BG_KEY`
  - 上传PNG到云存储
  - 返回 transparentUrl
  - Rate limiting（防滥用）
- [ ] 测试完整试穿流程

---

### 第4天：衣橱管理

#### 上午：衣橱网格
- [ ] 创建 `components/WardrobeGrid.vue`
  - 网格布局（缩略图+meta）
  - 显示：分类tag+价格+穿着次数
  - 点击编辑
  - 删除操作
- [ ] 创建 `components/WardrobeItemEditor.vue`
  - 表单：分类/标签/价格/备注
  - "待处理"/"收藏"标记
  - 保存/删除按钮

#### 下午：统计仪表盘
- [ ] 创建 `components/StatsDashboard.vue`
  - 4个统计卡片
    - 衣物总数
    - 近3月新增
    - 利用率（穿着次数/可穿天数）
    - 平均价格/穿着比
  - Top5榜单
  - 待处理清单
  - 优化建议列表（3-5条）
- [ ] 在 `pages/wardrobeStats/wardrobeStats.vue` 集成

#### 晚上：完善衣橱页
- [ ] 增强 `pages/wardrobe/wardrobe.vue`
  - Tab1：虚拟试穿（跳转到tryon.vue）
  - Tab2：虚拟衣橱
    - 统计卡片+右上角统计图标
    - 分类筛选
    - WardrobeGrid展示
    - 底部固定按钮（添加/上传）
  - 拍平铺上传模板
    - 6类模板引导
    - 拍摄提示（自然光/白背景）
    - 调用doSegment
    - 保存为衣橱单品

---

## ⚡ P1级 - 强烈建议（1-2天）

### 第5天：风格测评+上传

#### 上午：风格测评
- [ ] 完善 `pages/styleTest/styleTest.vue`
  - 顶部进度条（step indicator）
  - 问题设计（5-7道）
    - 职业类型
    - 预算区间
    - 主要场合
    - 身高/体重/围度
    - 上传站立全身照（可选）
    - 肤色拍照（可选）
  - 统一卡片式UI
  - 每步保存到stores/user
- [ ] 生成风格画像页面
  - 标签云/图表展示
  - 3个推荐风格
  - "设为默认偏好"按钮

#### 下午：上传功能
- [ ] 创建 `components/ImageUploader.vue`
  - 选择图片（acceptTypes, maxSizeMB=8）
  - 压缩（imageUtil.js）
  - 预览
  - 上传进度条
  - Emit: uploaded, error
- [ ] 完善 `pages/upload/upload.vue`
  - ImageUploader集成
  - Metadata表单
    - title/tags/season/scene/style/gender
  - 提交保存

#### 晚上：个人中心
- [ ] 增强 `pages/profile/profile.vue`
  - Tabs切换（收藏/我的上传/衣橱/试穿历史/设置）
  - 编辑资料功能
    - 性别/风格偏好≤3/生日/联系方式
  - 收藏列表（网格）
  - 我的上传（管理）
  - 试穿历史（缩略列表）

---

### 第6天：云函数开发

#### 上午：完善现有云函数
- [ ] `cloudfunctions/authLogin`
  - 完善微信 jscode2session
  - 查找或创建 users 文档
  - 返回完整 user 对象
- [ ] `cloudfunctions/listOutfits`
  - 完善 filters 筛选逻辑
  - 分页功能
  - 文本搜索（title/tags）
- [ ] `cloudfunctions/doSegment`
  - 按上述完善

#### 下午：新建云函数
- [ ] `cloudfunctions/saveOutfitMeta`
  - 接收图片+meta
  - 存入 outfits collection
  - 返回 outfitId
- [ ] `cloudfunctions/toggleFavorite`
  - create/delete favorites doc
  - userId + outfitId
- [ ] `cloudfunctions/listFavorites`
  - 根据 userId 查询
  - 返回 outfit 列表
- [ ] `cloudfunctions/getUploadToken`（可选）
  - 生成云存储上传token

#### 晚上：部署测试
- [ ] 部署所有云函数
- [ ] 配置环境变量
  - WX_APPID / WX_SECRET
  - REMOVE_BG_KEY
  - WEATHER_API_KEY
- [ ] 测试云函数调用

---

## 🌟 P2级 - 可选增强（弹性安排）

### AI接口对接（可用Mock替代）

- [ ] **天气API**（强烈建议）
  - 和风天气 or OpenWeather
  - 环境变量：WEATHER_API_KEY
  - Mock：返回固定天气数据

- [ ] **身材识别**（建议）
  - `cloudfunctions/analyzeBodyAndSkin`
  - 输入：站立全身照
  - 输出：{bodyShape, measurements}
  - Mock：返回 hourglass + 默认尺码

- [ ] **肤色识别**（建议）
  - 同上云函数
  - 输入：面部照片
  - 输出：{skinTone: 'warm'|'cool'|'neutral'}
  - Mock：返回 neutral

- [ ] **旅行计划生成**（可选）
  - `cloudfunctions/generateTravelPlan`
  - 调用LLM API（OpenAI/Claude/国产）
  - 环境变量：LLM_API_KEY
  - Mock：返回预设行程列表

- [ ] **衣橱优化建议**（可选）
  - `cloudfunctions/optimizeWardrobe`
  - 调用LLM
  - Mock：返回3-5条预设建议

- [ ] **高质量试穿合成**（可选）
  - `cloudfunctions/composeTryOn`
  - 调用VITON/CP-VTON API
  - Mock：返回前端Canvas合成结果

---

## 📝 测试与文档（第7-8天）

### 测试用例（至少10个）

- [ ] **登录测试**
  - 微信登录成功
  - 匿名登录成功
  - stores/user 有 user.id
  - storage 持久化
  - 刷新后登录态保留

- [ ] **天气推荐测试**
  - 显示当前城市天气
  - 生成今日推荐
  - 点击刷新换一套
  - 切换城市后推荐变化

- [ ] **搜索测试**
  - 输入"蓬蓬裙"
  - 展示包含关键词的outfits
  - 清空搜索恢复全部

- [ ] **筛选测试**
  - 性别筛选（male/female/unisex）
  - 季节筛选（春夏秋冬）
  - 场合多选≤2
  - 风格多选≤3
  - 组合筛选生效

- [ ] **收藏测试**
  - 点击❤立即UI更新
  - 刷新后依然存在
  - 个人中心查看收藏列表
  - 取消收藏生效

- [ ] **上传衣服到衣橱**
  - 拍摄平铺照片
  - 调用doSegment抠图
  - 进度条显示
  - 成功加入衣橱
  - WardrobeGrid中可见

- [ ] **TryOn流程**
  - 选择人物照片
  - doSegment返回透明图
  - 选择衣物图层
  - 拖拽/缩放/旋转
  - 保存到本地相册
  - 保存到试穿历史

- [ ] **旅行计划**
  - 填写旅行参数
  - 点击生成
  - 显示每日穿搭计划
  - 可编辑每一天
  - 保存计划

- [ ] **风格测评**
  - 完成5道问卷
  - 上传照片（可选）
  - 生成风格画像
  - 保存到user.stylePrefs
  - 首页推荐根据风格变化

- [ ] **衣橱统计**
  - 显示衣物总数
  - 计算利用率
  - Top5榜单正确
  - 优化建议显示
  - 待处理清单可操作

---

### 文档编写

- [ ] **README.md**
  - 项目介绍
  - 快速开始
  - 本地运行（H5预览）
  - 微信开发者工具运行
  - Mock模式说明

- [ ] **DEPLOYMENT.md**
  - 云函数部署步骤
  - 环境变量配置
  - 数据库初始化
  - 域名配置
  - 第三方服务配置

- [ ] **API_GUIDE.md**
  - 所有云函数API文档
  - 请求参数
  - 返回结构
  - Mock模式切换
  - 示例代码

- [ ] **TEST_CASES.md**
  - 10个测试用例详细步骤
  - 预期结果
  - 通过标准

- [ ] **CHANGELOG.md**
  - 版本更新记录
  - 功能变更
  - Bug修复

---

## 📊 完成度检查表

### 页面完整度
- [ ] login.vue（UI+逻辑+测试）
- [ ] home.vue（NavBar+Weather+Filter+Grid+Travel）
- [ ] styleTest.vue（问卷+画像+保存）
- [ ] tryon.vue（Canvas+手势+抠图+保存）
- [ ] wardrobe.vue（网格+统计+编辑+平铺上传）
- [ ] wardrobeStats.vue（仪表盘+建议）
- [ ] upload.vue（ImageUploader+表单+提交）
- [ ] profile.vue（Tabs+编辑+收藏+历史）
- [ ] outfitDetail.vue（大图+收藏+试穿）
- [ ] admin.vue（审核列表+操作）

### 组件完整度
- [ ] NavBar.vue（自定义导航）
- [ ] WeatherCard.vue（天气+推荐+API）
- [ ] SearchBar.vue ✅（已有）
- [ ] FilterPanel.vue（标签+modal+限制）
- [ ] MasonryGrid.vue ✅（已有）
- [ ] OutfitCard.vue（交互增强）
- [ ] TravelPlannerModal.vue（表单+生成+展示）
- [ ] GestureTransform.vue（手势变换）
- [ ] ImageUploader.vue（上传组件）
- [ ] WardrobeGrid.vue（网格展示）
- [ ] WardrobeItemEditor.vue（编辑表单）
- [ ] StatsDashboard.vue（统计仪表盘）

### 云函数完整度
- [ ] authLogin（微信登录）
- [ ] listOutfits（穿搭列表+筛选）
- [ ] doSegment（抠图+remove.bg）
- [ ] saveOutfitMeta（保存穿搭）
- [ ] toggleFavorite（收藏操作）
- [ ] listFavorites（收藏列表）
- [ ] getUploadToken（上传签名）
- [ ] generateTravelPlan（旅行计划，可选）
- [ ] analyzeBodyAndSkin（身材肤色，可选）
- [ ] optimizeWardrobe（优化建议，可选）

### Store完整度
- [ ] user.js（登录+资料+风格）
- [ ] outfit.js（列表+筛选+收藏）
- [ ] wardrobe.js（单品+试穿+统计）
- [ ] settings.js（设置+mock模式）

### 工具函数完整度
- [ ] imageUtil.js ✅（压缩+裁剪）
- [ ] recommend.js ✅（推荐算法）
- [ ] transformMath.js ✅（变换计算）

---

## 🎯 每日进度检查

### Day 1 完成标准
- ✅ 登录页可以微信登录或匿名登录
- ✅ 登录后跳转首页
- ✅ 首页有NavBar和WeatherCard
- ✅ 天气API接入（或mock）

### Day 2 完成标准
- ✅ 筛选面板可以筛选
- ✅ 旅行模式弹窗可以打开
- ✅ OutfitCard收藏功能工作
- ✅ 上拉加载更多

### Day 3 完成标准
- ✅ 可以选择照片并抠图
- ✅ Canvas可以添加衣物图层
- ✅ 可以拖拽/缩放/旋转
- ✅ 可以保存到相册

### Day 4 完成标准
- ✅ 衣橱可以显示单品列表
- ✅ 可以编辑单品信息
- ✅ 统计仪表盘显示数据
- ✅ 可以添加新单品

### Day 5 完成标准
- ✅ 风格测评可以完成并保存
- ✅ 可以上传穿搭图片
- ✅ 个人中心显示完整信息

### Day 6 完成标准
- ✅ 所有云函数部署成功
- ✅ 环境变量配置完成
- ✅ 前端可以调用云函数

### Day 7-8 完成标准
- ✅ 10个测试用例全部通过
- ✅ 5份文档编写完成
- ✅ 可以在微信开发者工具运行
- ✅ 可以真机预览

---

## 📌 关键注意事项

### TabBar调整
当前4个tab，需求要求5个：
```
现在：首页 | 风格测评 | 试穿/衣橱 | 我的
需求：首页 | 风格测评 | 试穿/衣橱 | 上传 | 我的
```
建议：保持4个tab，将"上传"作为衣橱页的快捷入口

### SVG图标
- static/icons/ 已有107个SVG
- SVG_STYLES_GUIDE.md 有使用说明
- 需要时参考文档使用SVG替换表情

### Mock模式
- 所有AI接口初期用Mock
- Mock返回结构与真实API一致
- 通过 `api.setMockMode(true)` 切换
- 在README中说明切换方法

### 性能优化
- 图片懒加载（MasonryGrid）
- Canvas高清导出（devicePixelRatio）
- 分页加载（pageSize=20）
- 防抖节流（搜索/筛选）

### 错误处理
- 所有API调用try-catch
- 友好错误提示（uni.showToast）
- 网络异常重试
- 登录态过期处理

---

**总预计工时**：5-7天（40-56小时）
**当前进度**：~40%
**剩余工作**：~60%

**建议**：先完成P0级（3-4天），确保核心功能可用，再根据时间安排P1和P2级功能。
