# 云函数部署说明

本目录包含DressCode小程序的所有云函数代码。

## 云函数列表

### 1. 用户认证相关
- **authLogin** - 微信登录认证
- **updateUserProfile** - 更新用户资料

### 2. 穿搭管理
- **listOutfits** - 获取穿搭列表（支持分页、筛选、搜索）
- **getOutfit** - 获取单个穿搭详情
- **saveOutfitMeta** - 保存穿搭元数据
- **toggleFavorite** - 切换收藏状态
- **listFavorites** - 获取收藏列表

### 3. 图像处理
- **doSegment** - 图片抠图（调用remove.bg）
- **analyzeBodyAndSkin** - 身材和肤色分析
- **composeTryOn** - 试穿合成（高质量）

### 4. 衣橱管理
- **getWardrobe** - 获取衣橱数据
- **addWardrobeItem** - 添加衣橱单品
- **updateWardrobeItem** - 更新衣橱单品
- **removeWardrobeItem** - 删除衣橱单品
- **recordWearing** - 记录穿着
- **calculateWardrobeStats** - 计算衣橱统计
- **getWardrobeOptimization** - 获取衣橱优化建议

### 5. 试穿历史
- **getTryonHistory** - 获取试穿历史
- **addTryonRecord** - 添加试穿记录
- **removeTryonRecord** - 删除试穿记录

### 6. 天气与推荐
- **getWeather** - 获取天气信息
- **getOutfitRecommendation** - 获取穿搭推荐

### 7. 旅行模式
- **generateTravelPlan** - 生成旅行计划
- **updateTravelPlan** - 更新旅行计划
- **deleteTravelPlan** - 删除旅行计划

### 8. 风格测评
- **analyzeStyle** - 分析用户风格

## 环境变量配置

在CloudBase控制台配置以下环境变量：

```bash
# 微信小程序
WX_APPID=你的AppID
WX_SECRET=你的Secret

# remove.bg抠图服务
REMOVE_BG_KEY=你的API Key

# 天气API（和风天气或OpenWeather）
WEATHER_API_KEY=你的API Key
WEATHER_API_URL=https://devapi.qweather.com/v7

# 大模型API（可选）
LLM_API_KEY=你的API Key
LLM_API_URL=https://api.openai.com/v1

# 其他配置
ENV=production
```

## 通用依赖

所有云函数需要以下npm包（在各云函数目录下执行 `npm install`）：

```json
{
  "dependencies": {
    "wx-server-sdk": "latest"
  }
}
```

特定云函数的额外依赖：
- **doSegment**: `axios`, `form-data`
- **getWeather**: `axios`
- **composeTryOn**: `sharp`（图像处理）
- **generateTravelPlan**: `openai`或其他LLM SDK

## 部署方式

### 方式一：HBuilderX部署

1. 右键点击云函数目录
2. 选择"上传云函数"
3. 选择要上传的云函数

### 方式二：CloudBase CLI

```bash
# 部署单个云函数
cloudbase functions:deploy authLogin

# 批量部署
cloudbase functions:deploy authLogin listOutfits doSegment
```

### 方式三：使用package.json脚本

在项目根目录创建部署脚本：

```json
{
  "scripts": {
    "deploy:all": "cloudbase functions:deploy authLogin listOutfits doSegment ...",
    "deploy:auth": "cloudbase functions:deploy authLogin",
    "deploy:outfit": "cloudbase functions:deploy listOutfits getOutfit saveOutfitMeta"
  }
}
```

## 数据库集合

需要在CloudBase控制台创建以下集合：

```javascript
// users - 用户信息
{
  _id: String,
  openid: String,
  nickname: String,
  avatar: String,
  gender: String,
  stylePrefs: Array,
  bodyType: String,
  skinTone: String,
  createdAt: Number,
  updatedAt: Number
}

// outfits - 穿搭数据
{
  _id: String,
  title: String,
  image: String,
  tags: Array,
  season: String,
  gender: String,
  styles: Array,
  scenes: Array,
  price: Number,
  userId: String,  // 上传者
  status: String,  // pending, approved, rejected
  createdAt: Number
}

// favorites - 收藏记录
{
  _id: String,
  userId: String,
  outfitId: String,
  createdAt: Number
}

// wardrobeItems - 衣橱单品
{
  _id: String,
  userId: String,
  image: String,
  category: String,  // top, bottom, outer, onepiece, accessory, shoes
  name: String,
  price: Number,
  tags: Array,
  wornCount: Number,
  lastWornAt: Number,
  addedAt: Number
}

// tryonHistory - 试穿历史
{
  _id: String,
  userId: String,
  personImage: String,
  composedImage: String,
  outfitIds: Array,
  createdAt: Number
}

// travelPlans - 旅行计划
{
  _id: String,
  userId: String,
  startDate: String,
  endDate: String,
  location: String,
  days: Array,  // [{date, outfitIds, notes}]
  createdAt: Number
}
```

## 索引建议

为提升查询性能，建议创建以下索引：

```javascript
// outfits集合
db.collection('outfits').createIndex({ userId: 1, createdAt: -1 })
db.collection('outfits').createIndex({ gender: 1, season: 1 })
db.collection('outfits').createIndex({ status: 1 })

// favorites集合
db.collection('favorites').createIndex({ userId: 1, outfitId: 1 }, { unique: true })
db.collection('favorites').createIndex({ userId: 1, createdAt: -1 })

// wardrobeItems集合
db.collection('wardrobeItems').createIndex({ userId: 1, category: 1 })
db.collection('wardrobeItems').createIndex({ userId: 1, wornCount: -1 })
```

## 错误处理

所有云函数统一返回格式：

```javascript
// 成功
{
  success: true,
  data: { ... }
}

// 失败
{
  success: false,
  message: "错误信息",
  code: "ERROR_CODE"
}
```

## 注意事项

1. **API限流**
   - doSegment函数需要实现rate limiting
   - 建议每用户每小时最多10次

2. **安全性**
   - 所有API Key通过环境变量管理
   - 验证用户身份（userId）
   - 敏感操作需要二次验证

3. **性能优化**
   - 使用数据库索引
   - 缓存热点数据
   - 图片使用CDN

4. **成本控制**
   - 监控云函数调用次数
   - 优化大数据量查询
   - 合理使用缓存
