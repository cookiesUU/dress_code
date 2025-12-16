# getWeather 云函数使用说明

## 功能描述
获取天气信息并生成穿搭建议的云函数。支持两种查询方式：
1. **通过经纬度查询**（自动定位）
2. **通过城市名查询**（手动选择）

---

## 入参说明

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| latitude | number | 否 | 纬度（与 longitude 配对使用） |
| longitude | number | 否 | 经度（与 latitude 配对使用） |
| city | string | 否 | 城市名称（如：北京、上海） |

**注意**：`latitude + longitude` 和 `city` 至少提供一个。

---

## 返回格式

### 成功返回

```javascript
{
  code: 0,
  data: {
    city: "北京",                // 城市名称
    temperature: 18,             // 温度（℃）
    weather: "晴",               // 天气描述
    weatherIcon: "100",          // 天气图标代码
    windLevel: "3级",            // 风力等级
    humidity: "45%",             // 湿度
    feelsLike: 17,               // 体感温度
    suggestion: "温度适中，建议穿...",  // 穿搭建议
    updateTime: "2025-12-16T09:00:00+08:00"  // 更新时间
  }
}
```

### 失败返回

```javascript
{
  code: -1,
  message: "获取天气失败",
  error: "..."
}
```

---

## 调用示例

### 示例1：通过定位获取天气

```javascript
// pages/home/home.vue
async getWeatherInfo() {
  // 1. 获取用户位置
  const location = await this.getLocation()
  
  // 2. 调用云函数
  const res = await wx.cloud.callFunction({
    name: 'getWeather',
    data: {
      latitude: location.latitude,
      longitude: location.longitude
    }
  })
  
  if (res.result.code === 0) {
    console.log('天气数据:', res.result.data)
    // 城市: 北京, 温度: 18℃, 天气: 晴
  }
}

getLocation() {
  return new Promise((resolve) => {
    uni.getLocation({
      type: 'gcj02',
      success: (res) => {
        resolve({
          latitude: res.latitude,
          longitude: res.longitude
        })
      }
    })
  })
}
```

### 示例2：通过城市名获取天气

```javascript
async getCityWeather(cityName) {
  const res = await wx.cloud.callFunction({
    name: 'getWeather',
    data: {
      city: cityName  // '上海' / '广州' / '深圳'
    }
  })
  
  if (res.result.code === 0) {
    console.log(`${cityName}天气:`, res.result.data)
  }
}
```

---

## 环境变量配置

### 必需配置

在云开发控制台 → 云函数 → 环境变量中配置：

| 变量名 | 说明 | 获取方式 |
|--------|------|---------|
| `WEATHER_API_KEY` | 和风天气API密钥 | https://dev.qweather.com/ |
| `AMAP_KEY` | 高德地图API密钥（可选） | https://lbs.amap.com/ |

### 获取 API 密钥

#### 和风天气（必需）

1. 访问：https://dev.qweather.com/
2. 注册账号并登录
3. 进入"控制台" → "应用管理" → "创建应用"
4. 选择"免费订阅"（1000次/天）
5. 复制"KEY"到环境变量 `WEATHER_API_KEY`

#### 高德地图（可选，用于逆地理编码）

1. 访问：https://lbs.amap.com/
2. 注册账号并登录
3. 控制台 → 应用管理 → 创建应用
4. 添加Key（Web服务）
5. 复制Key到环境变量 `AMAP_KEY`

**如果不配置 AMAP_KEY**：
- 逆地理编码功能不可用
- 定位查询时城市名显示为"当前位置"

---

## 部署步骤

### 1. 上传云函数

在微信开发者工具中：
```
右键 cloudfunctions/getWeather
→ 上传并部署：云端安装依赖
```

### 2. 配置环境变量

1. 打开微信开发者工具
2. 点击顶部"云开发"按钮
3. 左侧菜单：云函数 → 环境变量
4. 添加变量：
   - `WEATHER_API_KEY`: 你的和风天气Key
   - `AMAP_KEY`: 你的高德地图Key（可选）

### 3. 测试云函数

在云开发控制台：
```javascript
// 测试参数
{
  "city": "北京"
}

// 或
{
  "latitude": 39.9042,
  "longitude": 116.4074
}
```

---

## Mock 模式

如果未配置 `WEATHER_API_KEY`，云函数会自动进入 Mock 模式：
- ✅ 返回模拟天气数据
- ✅ 数据结构与真实API一致
- ⚠️ 数据标注为 "(Mock数据)"

**Mock 数据城市**：
- 北京：18℃ 晴
- 上海：22℃ 多云
- 广州：28℃ 晴
- 深圳：27℃ 阴
- 杭州：20℃ 小雨

---

## 穿搭建议规则

云函数会根据温度自动生成穿搭建议：

| 温度范围 | 建议服装 |
|---------|---------|
| < 0℃ | 羽绒服、厚毛衣、保暖衣物 |
| 0-10℃ | 大衣、夹克、毛衣 |
| 10-18℃ | 风衣、卫衣、薄外套 |
| 18-25℃ | T恤、衬衫、薄长裤 |
| 25-30℃ | 短袖、短裤、连衣裙 |
| > 30℃ | 透气短袖、短裤、防晒衣 |

**额外提示**：
- 下雨天：+ "记得带伞"
- 下雪天：+ "注意防滑保暖"
- 晴天：+ "注意防晒"

---

## 常见问题

### Q1: 返回"获取用户身份失败"
**A**: 这是在云开发控制台测试的正常现象。请在小程序真机环境中测试。

### Q2: 逆地理编码失败，显示"当前位置"
**A**: 
1. 检查是否配置了 `AMAP_KEY`
2. 检查Key是否有效
3. 如果不需要逆地理编码，可以直接使用城市名查询

### Q3: 天气API调用失败
**A**: 
1. 检查 `WEATHER_API_KEY` 是否正确
2. 检查API配额是否用完（免费版1000次/天）
3. 查看云函数日志排查错误

### Q4: Mock数据无法关闭
**A**: 配置正确的 `WEATHER_API_KEY` 后，Mock模式会自动关闭。

### Q5: 如何查看日志？
**A**: 
1. 云开发控制台 → 云函数 → getWeather
2. 点击"日志"标签
3. 查看调用记录和 console.log 输出

---

## 前端集成示例

### 完整示例（home.vue）

```javascript
data() {
  return {
    weather: {
      city: '北京',
      temperature: 18,
      desc: '晴',
      icon: '☀️',
      windLevel: 3,
      humidity: 45
    }
  }
},

methods: {
  // 初始化获取天气
  async initWeather() {
    const location = await this.getLocation()
    const res = await wx.cloud.callFunction({
      name: 'getWeather',
      data: {
        latitude: location.latitude,
        longitude: location.longitude
      }
    })
    
    if (res.result.code === 0) {
      const data = res.result.data
      this.weather = {
        city: data.city,
        temperature: data.temperature,
        desc: data.weather,
        icon: this.getWeatherEmoji(data.weather),
        windLevel: parseInt(data.windLevel),
        humidity: parseInt(data.humidity)
      }
    }
  },
  
  // 切换城市
  async changeCity(cityName) {
    const res = await wx.cloud.callFunction({
      name: 'getWeather',
      data: { city: cityName }
    })
    
    if (res.result.code === 0) {
      // 更新天气数据
      this.updateWeather(res.result.data)
    }
  }
}
```

---

## 性能优化建议

### 1. 缓存天气数据
天气数据不需要实时更新，建议缓存30分钟：

```javascript
const CACHE_KEY = 'weather_data'
const CACHE_TIME = 30 * 60 * 1000  // 30分钟

async getWeatherInfo() {
  // 检查缓存
  const cached = uni.getStorageSync(CACHE_KEY)
  if (cached && Date.now() - cached.timestamp < CACHE_TIME) {
    this.weather = cached.data
    return
  }
  
  // 调用云函数
  const res = await wx.cloud.callFunction({ name: 'getWeather', data: {...} })
  
  // 缓存结果
  uni.setStorageSync(CACHE_KEY, {
    data: res.result.data,
    timestamp: Date.now()
  })
}
```

### 2. 避免频繁调用
- 页面切换时不重新获取
- 使用上拉刷新而不是自动刷新

### 3. 降级处理
```javascript
async getWeatherInfo() {
  try {
    // 调用云函数
  } catch (error) {
    // 降级：使用本地默认天气
    this.weather = DEFAULT_WEATHER
  }
}
```

---

## 扩展功能

### 1. 支持更多天气数据源
- OpenWeather API
- 中国天气网
- 心知天气

### 2. 添加天气预报
修改云函数，调用和风天气的7天预报API。

### 3. 添加空气质量
调用和风天气的空气质量API。

---

## 版本历史

- **v1.0.0** (2025-12-16): 初始版本
  - 支持经纬度和城市名查询
  - 和风天气API集成
  - 高德地图逆地理编码
  - Mock模式支持
  - 穿搭建议生成
