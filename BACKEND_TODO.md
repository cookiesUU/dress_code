# DressCode 后端核心任务清单（基于Android需求转uni-app）

## 📊 项目评估

**前端完成度**: ✅ 基本完成（页面框架、组件、UI已搭建）
**后端完成度**: ⚠️ 约30%（基础云函数存在，需完善+新增）
**数据库完成度**: ⚠️ 0%（未初始化）
**AI模型集成**: ❌ 0%（未对接）

---

## 🔥 P0级 - 必做核心功能（3-4天）

### 一、登录/注册模块 ⭐⭐⭐⭐⭐

#### 1.1 云函数完善 `cloudfunctions/authLogin`
- [ ] **微信一键登录**
  ```javascript
  // 小程序端调用
  uni.login() → code
  → 云函数 authLogin({code, nickname, avatar})
  → jscode2session获取openid
  → 查询/创建users表记录
  → 返回{userId, token, userInfo}
  ```

- [ ] **匿名登录**（无需微信授权）
  ```javascript
  authLogin({type: 'anonymous'})
  → 生成临时userId
  → 返回{userId, token, userInfo}
  ```

- [ ] **登录态管理**
  - 生成JWT token（7天有效期）
  - 前端存储：uni.setStorageSync('token')
  - 前端存储：uni.setStorageSync('userInfo')

**验收标准**：
- ✅ 点击微信登录按钮 → 获取openid → 跳转首页
- ✅ 点击匿名登录 → 生成临时ID → 跳转首页
- ✅ 刷新/重启小程序 → 自动登录（从storage读取）

---

### 二、数据库设计与初始化 ⭐⭐⭐⭐⭐

#### 2.1 数据库选择
**推荐方案**：腾讯云开发CloudBase（已集成uni-app）

#### 2.2 数据库表设计（6张核心表）

##### 表1: `users` - 用户表
```json
{
  "_id": "user_xxx",
  "openid": "wx_openid_xxx",
  "nickname": "张三",
  "avatar": "https://xxx.png",
  "gender": "male|female|unisex",  // 性别设置
  "stylePrefs": ["极简", "运动"],    // 风格偏好≤3
  "defaultFilter": {                 // 默认筛选设置
    "season": "spring",
    "scene": "casual",
    "style": "minimalist"
  },
  "bodyShape": "rectangle",          // 身材类型（AI识别）
  "skinTone": "warm",                // 肤色（AI识别）
  "location": "北京",                 // 定位城市
  "createdAt": 1702635600000,
  "updatedAt": 1702635600000
}
```

##### 表2: `outfits` - 穿搭图片表
```json
{
  "_id": "outfit_xxx",
  "title": "清新夏日穿搭",
  "imageUrl": "cloud://xxx.jpg",
  "thumbnailUrl": "cloud://xxx_thumb.jpg",
  "tags": ["夏季", "清新", "约会"],
  "gender": "female",
  "season": "summer",               // spring/summer/autumn/winter
  "scene": "date",                  // casual/work/sport/date/party
  "style": "fresh",                 // minimalist/sport/elegant/sweet/...
  "weather": "sunny",               // 适合天气
  "temperature": [20, 30],          // 适合温度范围
  "uploaderId": "user_xxx",
  "status": "approved",             // pending/approved/rejected
  "likeCount": 123,
  "collectCount": 45,
  "tryonCount": 78,
  "createdAt": 1702635600000
}
```

##### 表3: `favorites` - 收藏表
```json
{
  "_id": "fav_xxx",
  "userId": "user_xxx",
  "outfitId": "outfit_xxx",
  "createdAt": 1702635600000
}
// 索引: userId + outfitId（唯一）
```

##### 表4: `wardrobe` - 虚拟衣橱表
```json
{
  "_id": "wardrobe_xxx",
  "userId": "user_xxx",
  "imageUrl": "cloud://xxx.png",         // 抠图后的透明图
  "originalUrl": "cloud://xxx_orig.jpg", // 原图
  "category": "top",                     // top/bottom/dress/outer/accessory/shoes
  "tags": ["T恤", "白色", "休闲"],
  "price": 199,
  "brand": "优衣库",
  "purchaseDate": "2024-03-01",
  "wornCount": 5,                        // 穿着次数
  "lastWornDate": "2024-03-15",
  "status": "active",                    // active/pending/archived
  "createdAt": 1702635600000
}
```

##### 表5: `tryon_history` - 试穿历史表
```json
{
  "_id": "tryon_xxx",
  "userId": "user_xxx",
  "personImageUrl": "cloud://person.png",      // 人物抠图
  "outfitId": "outfit_xxx",                    // 收藏的穿搭
  "composedImageUrl": "cloud://composed.jpg",  // 合成结果
  "layers": [                                  // 图层信息
    {
      "type": "person",
      "imageUrl": "xxx",
      "transform": {dx: 0, dy: 0, scale: 1, rotation: 0},
      "zIndex": 0
    },
    {
      "type": "clothing",
      "imageUrl": "xxx",
      "transform": {dx: 10, dy: 20, scale: 1.2, rotation: 5},
      "zIndex": 1
    }
  ],
  "savedToAlbum": true,
  "createdAt": 1702635600000
}
```

##### 表6: `settings` - 设置表（可选，或存在users表中）
```json
{
  "_id": "setting_xxx",
  "userId": "user_xxx",
  "gender": "female",
  "defaultSeason": "summer",
  "defaultStyle": "minimalist",
  "location": "北京",
  "notificationEnabled": true,
  "updatedAt": 1702635600000
}
```

#### 2.3 数据库初始化脚本
- [ ] 创建数据库表（在CloudBase控制台）
- [ ] 创建索引
  - `outfits`: gender, season, style, status
  - `favorites`: userId, outfitId
  - `wardrobe`: userId, category
- [ ] 导入示例数据（50+条穿搭数据）

**验收标准**：
- ✅ CloudBase控制台可见6张表
- ✅ 示例数据导入成功
- ✅ 索引创建成功

---

### 三、天气模块 ⭐⭐⭐⭐⭐

#### 3.1 定位功能
- [ ] **前端获取位置**
  ```javascript
  // pages/home/home.vue
  uni.getLocation({
    type: 'gcj02',
    success: (res) => {
      const {latitude, longitude} = res
      // 调用云函数获取城市名称+天气
      this.$store.dispatch('weather/fetchWeather', {latitude, longitude})
    }
  })
  ```

- [ ] **逆地理编码**（坐标→城市名）
  - 调用高德地图API或腾讯位置服务API
  - 返回城市名称

#### 3.2 天气API接入
- [ ] **新建云函数** `cloudfunctions/getWeather`
  ```javascript
  // 输入: {latitude, longitude} 或 {city}
  // 调用: 和风天气API / OpenWeather API
  // 返回: {
  //   city: "北京",
  //   temperature: 25,
  //   weather: "晴",
  //   weatherIcon: "sunny",
  //   windLevel: "3级",
  //   humidity: "60%",
  //   suggestion: "适合穿轻薄衣物"
  // }
  ```

- [ ] **环境变量配置**
  - `WEATHER_API_KEY`: 和风天气key
  - 或 `AMAP_KEY`: 高德地图key

#### 3.3 WeatherCard组件增强
- [ ] 显示当前定位城市
- [ ] 显示实时天气信息
- [ ] 根据天气生成穿搭推荐
  - 规则：温度<10℃推荐外套，>25℃推荐短袖
- [ ] 切换城市功能
  - 点击城市名 → 弹出城市选择器
  - 手动输入城市名 → 获取该城市天气

**验收标准**：
- ✅ 打开小程序自动定位 → 显示当前城市天气
- ✅ 根据天气显示穿搭建议
- ✅ 可切换到其他城市查看天气

---

### 四、穿搭展示模块 ⭐⭐⭐⭐⭐

#### 4.1 穿搭列表云函数 `cloudfunctions/listOutfits`（已有，需完善）
- [ ] **筛选逻辑完善**
  ```javascript
  // 输入: {
  //   gender: 'female',        // 根据设置模块的性别
  //   season: 'summer',        // 季节筛选
  //   scene: 'casual',         // 场景筛选
  //   style: ['minimalist'],   // 风格筛选（多选）
  //   weather: 'sunny',        // 天气筛选
  //   temperature: 25,         // 温度筛选
  //   keyword: '蓬蓬裙',       // 搜索关键词
  //   page: 1,
  //   pageSize: 20
  // }
  // 
  // 查询逻辑:
  // 1. 如果gender未设置 → 查询所有性别
  // 2. 如果gender='female' → 只查询female的穿搭
  // 3. 组合筛选条件（AND关系）
  // 4. 搜索关键词匹配 title 或 tags
  ```

- [ ] **分页返回**
  ```javascript
  return {
    total: 100,
    page: 1,
    pageSize: 20,
    hasMore: true,
    list: [...]
  }
  ```

#### 4.2 首页展示（`pages/home/home.vue`）
- [ ] **从设置模块读取性别**
  ```javascript
  computed: {
    userGender() {
      return this.$store.state.user.user.gender || 'unisex'
    }
  },
  mounted() {
    // 根据性别筛选
    this.$store.dispatch('outfit/fetchOutfits', {
      gender: this.userGender
    })
  }
  ```

- [ ] **搜索功能**
  - SearchBar输入关键词
  - 调用 `listOutfits({keyword: '蓬蓬裙'})`
  - 显示搜索结果

- [ ] **高级筛选**
  - FilterPanel选择条件
  - 支持：风格、季节、场景、天气、温度范围
  - 调用 `listOutfits({...filters})`

- [ ] **瀑布流展示**
  - MasonryGrid组件（已有）
  - 上拉加载更多（分页）
  - 下拉刷新

#### 4.3 收藏功能
- [ ] **新建云函数** `cloudfunctions/toggleFavorite`
  ```javascript
  // 输入: {userId, outfitId, action: 'add'|'remove'}
  // 
  // action='add':
  //   - 插入 favorites 表
  //   - 更新 outfits.collectCount +1
  // 
  // action='remove':
  //   - 删除 favorites 表记录
  //   - 更新 outfits.collectCount -1
  ```

- [ ] **新建云函数** `cloudfunctions/listFavorites`
  ```javascript
  // 输入: {userId, page, pageSize}
  // 返回: 该用户收藏的穿搭列表
  ```

- [ ] **OutfitCard组件增强**
  - 显示收藏状态（❤已收藏 / 🤍未收藏）
  - 点击收藏按钮 → optimistic UI更新
  - 调用 toggleFavorite 云函数

**验收标准**：
- ✅ 设置性别为"女性" → 首页只显示女性穿搭
- ✅ 设置性别为"不设置" → 首页显示所有穿搭
- ✅ 搜索"蓬蓬裙" → 显示包含该关键词的穿搭
- ✅ 筛选"夏季+约会+甜美风格" → 显示符合条件的穿搭
- ✅ 点击收藏 → 个人中心可查看收藏列表
- ✅ 收藏的穿搭可在智能换装模块使用

---

### 五、智能换装模块 ⭐⭐⭐⭐⭐

#### 5.1 图片上传功能
- [ ] **拍照/选择图片**
  ```javascript
  // pages/tryon/tryon.vue
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera', 'album'],
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0]
      this.uploadAndSegment(tempFilePath)
    }
  })
  ```

- [ ] **重新拍摄替换**
  - 点击"重新拍摄"按钮
  - 清除当前人物图层
  - 重新选择图片

#### 5.2 AI抠图功能（大模型）
- [ ] **完善云函数** `cloudfunctions/doSegment`
  ```javascript
  // 输入: {imageUrl}
  // 
  // 步骤:
  // 1. 下载图片到临时文件
  // 2. 调用 remove.bg API 或 腾讯云人像分割API
  //    API: https://api.remove.bg/v1.0/removebg
  //    Headers: X-Api-Key: YOUR_API_KEY
  //    Body: image_url / image_file
  // 3. 获取透明背景PNG
  // 4. 上传到云存储 cloud://segments/xxx.png
  // 5. 返回 {transparentUrl, originalUrl}
  ```

- [ ] **环境变量配置**
  - `REMOVE_BG_KEY`: remove.bg API密钥
  - 或使用腾讯云AI密钥

- [ ] **进度提示**
  ```javascript
  // 前端显示进度
  uni.showLoading({title: '正在抠图...'})
  const res = await api.doSegment(imageUrl)
  uni.hideLoading()
  ```

#### 5.3 Canvas换装实现
- [ ] **多图层管理**
  ```javascript
  layers = [
    {
      id: 'person',
      type: 'person',
      imageUrl: 'cloud://person.png',  // 抠图后的人像
      transform: {dx: 0, dy: 0, scale: 1, rotation: 0},
      zIndex: 0
    },
    {
      id: 'clothing_1',
      type: 'clothing',
      imageUrl: 'cloud://outfit.jpg',  // 收藏的穿搭
      transform: {dx: 50, dy: 100, scale: 1.2, rotation: 0},
      zIndex: 1
    }
  ]
  ```

- [ ] **选择收藏的穿搭**
  - 调用 `listFavorites()` 获取收藏列表
  - 点击某个穿搭 → 添加为新图层

- [ ] **图层操作**（使用GestureTransform组件）
  - 单指拖拽：调整位置
  - 双指缩放：调整大小
  - 双指旋转：调整角度
  - 实时显示transform数值

- [ ] **Canvas渲染**
  ```javascript
  renderCanvas() {
    const ctx = this.canvas.getContext('2d')
    ctx.clearRect(0, 0, width, height)
    
    // 按zIndex排序
    const sortedLayers = this.layers.sort((a,b) => a.zIndex - b.zIndex)
    
    sortedLayers.forEach(layer => {
      if (!layer.visible) return
      
      ctx.save()
      ctx.translate(layer.transform.dx, layer.transform.dy)
      ctx.rotate(layer.transform.rotation * Math.PI / 180)
      ctx.scale(layer.transform.scale, layer.transform.scale)
      ctx.drawImage(layer.image, 0, 0)
      ctx.restore()
    })
  }
  ```

#### 5.4 保存与分享
- [ ] **保存到相册**
  ```javascript
  // 将Canvas导出为图片
  uni.canvasToTempFilePath({
    canvasId: 'tryonCanvas',
    success: (res) => {
      uni.saveImageToPhotosAlbum({
        filePath: res.tempFilePath,
        success: () => {
          uni.showToast({title: '已保存到相册'})
        }
      })
    }
  })
  ```

- [ ] **上传到云端**（保存试穿历史）
  ```javascript
  // 调用云函数 saveTryonHistory
  const result = await api.saveTryonHistory({
    userId,
    personImageUrl,
    outfitId,
    composedImageUrl,
    layers
  })
  ```

- [ ] **新建云函数** `cloudfunctions/saveTryonHistory`
  ```javascript
  // 输入: {userId, personImageUrl, outfitId, composedImageUrl, layers}
  // 插入 tryon_history 表
  // 返回: {historyId}
  ```

**验收标准**：
- ✅ 点击"上传照片" → 选择图片 → 自动抠图 → 显示透明背景人像
- ✅ 点击"选择收藏的穿搭" → 显示收藏列表 → 点击添加到Canvas
- ✅ 可以拖拽、缩放、旋转衣服图层
- ✅ 点击"保存" → 保存到相册 + 保存到试穿历史
- ✅ 个人中心可查看试穿历史

---

### 六、设置(我的)模块 ⭐⭐⭐⭐

#### 6.1 性别设置
- [ ] **设置页面** `pages/settings/settings.vue`（或在profile.vue）
  ```vue
  <template>
    <radio-group @change="onGenderChange">
      <label><radio value="male"/>男性</label>
      <label><radio value="female"/>女性</label>
      <label><radio value="unisex"/>不设置</label>
    </radio-group>
  </template>
  ```

- [ ] **保存到数据库**
  ```javascript
  onGenderChange(e) {
    const gender = e.detail.value
    this.$store.dispatch('user/updateGender', gender)
    // 调用云函数更新users表
    api.updateUserProfile({userId, gender})
  }
  ```

- [ ] **联动首页穿搭展示**
  - 修改性别 → 重新加载首页穿搭列表
  - 只展示对应性别的穿搭（或全部）

#### 6.2 默认筛选设置
- [ ] **默认风格设置**
  ```vue
  <picker mode="selector" :range="styles" @change="onStyleChange">
    <view>默认风格: {{defaultStyle}}</view>
  </picker>
  ```

- [ ] **默认季节设置**
  ```vue
  <picker mode="selector" :range="seasons" @change="onSeasonChange">
    <view>默认季节: {{defaultSeason}}</view>
  </picker>
  ```

- [ ] **保存到数据库**
  ```javascript
  api.updateUserProfile({
    userId,
    defaultFilter: {
      season: 'summer',
      style: 'minimalist',
      scene: 'casual'
    }
  })
  ```

- [ ] **首页应用默认筛选**
  ```javascript
  mounted() {
    const {gender, defaultFilter} = this.$store.state.user.user
    this.$store.dispatch('outfit/fetchOutfits', {
      gender,
      ...defaultFilter
    })
  }
  ```

#### 6.3 个人中心展示
- [ ] **统计数据**
  - 收藏数量
  - 衣橱数量
  - 试穿次数

- [ ] **收藏列表**（Tabs切换）
  - 调用 `listFavorites()`
  - 网格展示

- [ ] **试穿历史**（Tabs切换）
  - 调用云函数获取试穿历史
  - 缩略图展示
  - 点击查看大图/重新编辑

**验收标准**：
- ✅ 设置性别为"女性" → 首页只显示女性穿搭
- ✅ 设置默认风格为"极简" → 首页默认筛选极简风格
- ✅ 设置默认季节为"夏季" → 首页默认显示夏季穿搭
- ✅ 修改设置后立即生效

---

## 🎯 P1级 - 重要增强功能（1-2天）

### 七、后台管理模块（可选）

#### 7.1 管理员权限
- [ ] users表添加 `role` 字段（admin/user）
- [ ] 云函数添加权限验证

#### 7.2 穿搭审核
- [ ] **新建云函数** `cloudfunctions/reviewOutfit`
  ```javascript
  // 输入: {outfitId, action: 'approve'|'reject', reason}
  // 更新 outfits.status
  ```

- [ ] **审核页面** `pages/admin/admin.vue`（已有基础）
  - 显示待审核列表（status='pending'）
  - 点击"通过" → 调用 reviewOutfit({action: 'approve'})
  - 点击"拒绝" → 填写原因 → 调用 reviewOutfit({action: 'reject'})

#### 7.3 数据统计
- [ ] 总用户数
- [ ] 总穿搭数
- [ ] 今日新增穿搭
- [ ] 热门穿搭Top10

**验收标准**：
- ✅ 管理员登录 → 可查看待审核列表
- ✅ 点击通过 → outfits.status='approved'
- ✅ 普通用户只能看到approved的穿搭

---

### 八、云存储管理

#### 8.1 图片上传规范
- [ ] **文件路径规范**
  - 原图: `cloud://outfits/original/{userId}_{timestamp}.jpg`
  - 缩略图: `cloud://outfits/thumbnail/{userId}_{timestamp}.jpg`
  - 抠图: `cloud://segments/{userId}_{timestamp}.png`
  - 合成图: `cloud://composed/{userId}_{timestamp}.jpg`

- [ ] **图片压缩**（前端）
  ```javascript
  // utils/imageUtil.js
  export function compressImage(filePath, quality = 0.8) {
    return new Promise((resolve) => {
      uni.compressImage({
        src: filePath,
        quality,
        success: (res) => resolve(res.tempFilePath)
      })
    })
  }
  ```

- [ ] **上传前处理**
  - 压缩图片（质量80%）
  - 生成缩略图（宽度320px）
  - 上传原图+缩略图

#### 8.2 存储空间管理
- [ ] 定期清理未使用的图片
- [ ] 用户上传配额限制（如每月20张）

---

### 九、AI大模型集成（可选但加分）

#### 9.1 身材识别模型
- [ ] **API选择**
  - 腾讯云AI - 人体分析API
  - 或自建模型（基于OpenPose）

- [ ] **新建云函数** `cloudfunctions/analyzeBody`
  ```javascript
  // 输入: {imageUrl}  // 站立全身照
  // 调用: 腾讯云AI API
  // 返回: {
  //   bodyShape: 'hourglass|rectangle|pear|apple|inverted_triangle',
  //   measurements: {
  //     height: 165,
  //     shoulder: 38,
  //     bust: 85,
  //     waist: 65,
  //     hip: 90
  //   }
  // }
  ```

#### 9.2 肤色识别模型
- [ ] **API选择**
  - 腾讯云AI - 人脸分析API
  - 或自建模型

- [ ] **新建云函数** `cloudfunctions/analyzeSkinTone`
  ```javascript
  // 输入: {imageUrl}  // 面部照片
  // 调用: 腾讯云AI API
  // 返回: {
  //   skinTone: 'warm|cool|neutral',
  //   rgb: [220, 180, 160],
  //   recommendation: '适合暖色调服装'
  // }
  ```

#### 9.3 智能穿搭推荐（LLM）
- [ ] **新建云函数** `cloudfunctions/getSmartRecommendation`
  ```javascript
  // 输入: {
  //   weather: {temperature: 25, weather: 'sunny'},
  //   userProfile: {gender, bodyShape, skinTone, stylePrefs},
  //   scene: 'date'
  // }
  // 
  // 调用: OpenAI GPT / Claude / 文心一言
  // Prompt: "根据天气25℃晴天，为一位沙漏型身材、暖肤色、喜欢极简风格的女性推荐约会穿搭"
  // 
  // 返回: {
  //   recommendation: "推荐搭配白色衬衫+高腰牛仔裤+小白鞋...",
  //   outfitIds: ['outfit_1', 'outfit_2', 'outfit_3']  // 匹配的穿搭ID
  // }
  ```

**验收标准**（加分项）：
- ✅ 上传全身照 → AI识别身材类型
- ✅ 上传面部照 → AI识别肤色
- ✅ 首页显示"智能推荐" → 调用LLM → 展示个性化穿搭

---

## 📋 TabBar图标配置

### 问题：uni-app的tabBar不支持SVG
**解决方案：将SVG转换为PNG**

#### 方案1：使用在线工具转换
1. 访问 https://svgtopng.com/
2. 上传以下SVG文件：
   - `home.svg` → `home.png` + `home-active.png`
   - `styleAppraisal.svg` → `styleAppraisal.png` + `styleAppraisal-active.png`
   - `clothespress.svg` → `clothespress.png` + `clothespress-active.png`
   - `user.svg` → `user.png` + `user-active.png`
3. 导出尺寸：81px × 81px（3倍图）
4. 保存到 `/static/tabbar/`

#### 方案2：使用脚本批量转换（推荐）
```bash
# 需要安装 imagemagick
brew install imagemagick

# 转换脚本
for file in home styleAppraisal clothespress user; do
  convert static/icons/${file}.svg -resize 81x81 static/tabbar/${file}.png
  convert static/icons/${file}.svg -resize 81x81 static/tabbar/${file}-active.png
done
```

#### 修改 `pages.json`
```json
{
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#7C3AED",
    "list": [
      {
        "pagePath": "pages/home/home",
        "text": "首页",
        "iconPath": "static/tabbar/home.png",
        "selectedIconPath": "static/tabbar/home-active.png"
      },
      {
        "pagePath": "pages/styleTest/styleTest",
        "text": "风格测评",
        "iconPath": "static/tabbar/styleAppraisal.png",
        "selectedIconPath": "static/tabbar/styleAppraisal-active.png"
      },
      {
        "pagePath": "pages/wardrobe/wardrobe",
        "text": "试穿/衣橱",
        "iconPath": "static/tabbar/clothespress.png",
        "selectedIconPath": "static/tabbar/clothespress-active.png"
      },
      {
        "pagePath": "pages/profile/profile",
        "text": "我的",
        "iconPath": "static/tabbar/user.png",
        "selectedIconPath": "static/tabbar/user-active.png"
      }
    ]
  }
}
```

---

## 🧪 测试清单（必做）

### 1. 登录测试
- [ ] 微信登录成功
- [ ] 匿名登录成功
- [ ] 登录态持久化（刷新后仍登录）

### 2. 定位与天气测试
- [ ] 自动定位到当前城市
- [ ] 显示实时天气信息
- [ ] 切换城市查看天气

### 3. 穿搭展示测试
- [ ] 设置性别为"女性" → 只显示女性穿搭
- [ ] 设置性别为"不设置" → 显示所有穿搭
- [ ] 搜索"蓬蓬裙" → 显示相关穿搭
- [ ] 筛选"夏季+约会" → 显示符合条件的穿搭

### 4. 收藏测试
- [ ] 点击❤收藏 → 立即更新UI
- [ ] 个人中心查看收藏列表
- [ ] 取消收藏生效

### 5. 智能换装测试
- [ ] 上传照片 → 自动抠图 → 显示透明背景
- [ ] 选择收藏的穿搭 → 添加到Canvas
- [ ] 拖拽、缩放、旋转衣服
- [ ] 保存到相册 + 保存到试穿历史

### 6. 设置测试
- [ ] 修改性别 → 首页立即更新
- [ ] 设置默认风格 → 首页默认筛选生效

### 7. 数据库测试
- [ ] 用户数据正确存储
- [ ] 收藏记录正确存储
- [ ] 试穿历史正确存储

### 8. 性能测试
- [ ] 图片加载速度（懒加载）
- [ ] 瀑布流滚动流畅（虚拟列表）
- [ ] 抠图时长（<5秒）

---

## 📦 环境变量配置清单

在CloudBase控制台 → 云函数 → 环境变量中配置：

```json
{
  "WX_APPID": "你的微信小程序AppID",
  "WX_SECRET": "你的微信小程序AppSecret",
  "REMOVE_BG_KEY": "你的remove.bg API密钥",
  "WEATHER_API_KEY": "你的和风天气API密钥",
  "AMAP_KEY": "你的高德地图API密钥（可选）",
  "LLM_API_KEY": "你的大模型API密钥（可选）"
}
```

### API密钥获取方式

1. **微信小程序**
   - 登录 https://mp.weixin.qq.com/
   - 开发 → 开发管理 → 开发设置 → 复制AppID和AppSecret

2. **remove.bg**
   - 注册 https://www.remove.bg/api
   - 免费额度：50次/月
   - 付费：$0.20/张

3. **和风天气**
   - 注册 https://dev.qweather.com/
   - 免费额度：1000次/天
   - 选择"Web API"

4. **高德地图**（可选）
   - 注册 https://lbs.amap.com/
   - 免费额度：每日30万次
   - 用于逆地理编码

5. **大模型API**（可选）
   - OpenAI: https://platform.openai.com/
   - 国产：文心一言、通义千问、讯飞星火

---

## 📁 数据库初始化示例数据

### 创建示例穿搭（50条）
```javascript
// 在CloudBase控制台 → 数据库 → outfits表 → 导入数据
// 或使用云函数批量插入

const sampleOutfits = [
  {
    title: "清新夏日穿搭",
    imageUrl: "cloud://xxx.jpg",
    tags: ["夏季", "清新", "约会"],
    gender: "female",
    season: "summer",
    scene: "date",
    style: "fresh",
    weather: "sunny",
    temperature: [20, 30],
    status: "approved",
    likeCount: 123,
    collectCount: 45,
    createdAt: Date.now()
  },
  // ... 更多数据
]

// 批量插入
db.collection('outfits').add(sampleOutfits)
```

**数据要求**：
- 至少50条穿搭数据
- 涵盖男性/女性/中性
- 涵盖四季
- 涵盖多种风格（极简/运动/甜美/优雅/街头/复古）
- 涵盖多种场景（休闲/工作/约会/运动/派对）

---

## ⏱️ 时间规划（3-4天）

### Day 1：数据库+登录+天气（8小时）
**上午**（4小时）
- [ ] CloudBase数据库初始化（6张表）
- [ ] 创建索引
- [ ] 导入示例数据（50+条穿搭）

**下午**（4小时）
- [ ] 完善 authLogin 云函数（微信登录+匿名登录）
- [ ] 测试登录流程
- [ ] 新建 getWeather 云函数
- [ ] 对接和风天气API
- [ ] 测试定位+天气显示

---

### Day 2：穿搭模块+收藏（8小时）
**上午**（4小时）
- [ ] 完善 listOutfits 云函数（筛选+搜索+分页）
- [ ] 测试性别筛选
- [ ] 测试关键词搜索
- [ ] 测试多条件筛选

**下午**（4小时）
- [ ] 新建 toggleFavorite 云函数
- [ ] 新建 listFavorites 云函数
- [ ] 前端集成收藏功能
- [ ] 测试收藏/取消收藏

---

### Day 3：智能换装（8小时）
**上午**（4小时）
- [ ] 完善 doSegment 云函数
- [ ] 对接 remove.bg API
- [ ] 测试抠图功能（多张图片）
- [ ] 优化抠图速度

**下午**（4小时）
- [ ] Canvas多图层渲染
- [ ] 集成GestureTransform组件
- [ ] 新建 saveTryonHistory 云函数
- [ ] 测试完整换装流程

---

### Day 4：设置+测试+优化（8小时）
**上午**（4小时）
- [ ] 实现性别设置功能
- [ ] 实现默认筛选设置
- [ ] 新建 updateUserProfile 云函数
- [ ] 测试设置联动

**下午**（4小时）
- [ ] 完整测试10个测试用例
- [ ] 性能优化（图片懒加载、分页）
- [ ] Bug修复
- [ ] 文档整理

---

## ✅ 验收标准总结

### 必须完成（P0）
- ✅ 登录功能正常（微信+匿名）
- ✅ 天气定位显示正常
- ✅ 根据性别筛选穿搭
- ✅ 搜索功能正常
- ✅ 多条件筛选正常
- ✅ 收藏功能正常
- ✅ 抠图功能正常（AI大模型）
- ✅ Canvas换装功能正常
- ✅ 保存到相册+试穿历史
- ✅ 数据库正确存储
- ✅ 设置功能联动正常

### 加分项（P1）
- ✅ 身材识别AI
- ✅ 肤色识别AI
- ✅ LLM智能推荐
- ✅ 后台管理审核
- ✅ 云端部署（公网访问）

---

## 📚 交付文档

### 必交文档
1. **README.md** - 项目说明
2. **DEPLOYMENT.md** - 部署指南
3. **API_DOCS.md** - 云函数API文档
4. **TEST_REPORT.md** - 测试报告
5. **DATABASE_SCHEMA.md** - 数据库设计文档

### 代码提交
- [ ] Git仓库地址
- [ ] 至少5次commit记录（截图）
- [ ] Commit信息规范（feat/fix/docs）

### 测试报告
- [ ] Android 10.0测试截图
- [ ] Android 12.0测试截图
- [ ] 微信开发者工具测试截图
- [ ] 真机预览测试截图

---

## 🎯 总结

**当前状态**：
- 前端UI：✅ 基本完成
- 后端云函数：⚠️ 30%完成
- 数据库：❌ 未初始化
- AI模型：❌ 未对接

**剩余工作**：
- 核心：数据库初始化 + 7个云函数 + AI抠图
- 预计时间：3-4天
- 难点：AI抠图API对接、Canvas多图层管理

**建议**：
1. 优先完成数据库初始化
2. 优先完成核心云函数（登录/穿搭/收藏/抠图）
3. AI模型如无法对接真实API，可先用Mock实现
4. 留足1天时间测试和优化

**Mock模式说明**：
- 如果remove.bg API配额不足，可返回原图URL（模拟抠图完成）
- 如果LLM API不可用，返回预设推荐文本
- 所有Mock数据结构需与真实API一致


{
  "_id": "outfit_xxx",

  "title": "夏日法式白裙",

  "gender": "female", 

  "style": "french",
  
  "scene": "date",
  
  "season": "summer",

  "weather": ["sunny", "cloudy"],
  

  "temperatureRange": [22, 32],

  "tags": ["白裙", "法式", "显瘦", "约会", "通勤"],

  "imageUrl": "cloud://xxx.jpg",
  "thumbnailUrl": "cloud://xxx_thumb.jpg",

  "collectCount": 12,
  "tryonCount": 5,

  "uploaderId": "user_xxx",

  "status": "approved",

  "createdAt": 1700000000000
}

