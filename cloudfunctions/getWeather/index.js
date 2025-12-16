/**
 * 云函数：getWeather
 * 功能：获取天气信息
 * 
 * 支持两种查询方式：
 * 1. 通过经纬度查询（自动定位）
 * 2. 通过城市名称查询（手动选择）
 */

const cloud = require('wx-server-sdk')
const axios = require('axios')
const { getCityCoords } = require('./cityCoords')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 和风天气API配置
const QWEATHER_KEY = process.env.WEATHER_API_KEY || '6675f4ddecc04b13bee5204ed8cf65b6' // 从环境变量读取
// 个人实例只支持经纬度查询，使用本地城市坐标表
const QWEATHER_HOST = process.env.WEATHER_API_HOST || 'n66e4ergye.re.qweatherapi.com'
const QWEATHER_BASE_URL = `https://${QWEATHER_HOST}/v7`

// 高德地图API配置（逆地理编码）
const AMAP_KEY = process.env.AMAP_KEY || '7e3a03678ba13bc628167d263c363031'

/**
 * 云函数入口
 * @param {Object} event
 * @param {number} event.latitude - 纬度
 * @param {number} event.longitude - 经度
 * @param {string} event.city - 城市名称（可选）
 */
exports.main = async (event, context) => {
  const { latitude, longitude, city } = event
  
  try {
    console.log('getWeather 请求参数:', { latitude, longitude, city })
    
    let location = ''
    let cityName = city || ''
    
    // ========== 1. 获取位置信息 ==========
    if (city) {
      // 方式1: 使用城市坐标表转换（个人实例只支持经纬度）
      location = getCityCoords(city)
      cityName = city
      console.log('[位置] 城市名查询:', city, '→ 坐标:', location)
    } else if (latitude && longitude) {
      // 方式2: 通过经纬度查询
      location = `${longitude},${latitude}`
      cityName = await getLocationCity(latitude, longitude)
      console.log('[位置] 使用坐标查询:', location)
    } else {
      return {
        code: -1,
        message: '请提供经纬度或城市名称'
      }
    }
    
    console.log('[位置] 最终查询参数 -', 'location:', location, 'cityName:', cityName)
    
    // ========== 2. 查询天气信息 ==========
    const weatherData = await getWeatherData(location)
    
    // ========== 3. 生成穿搭建议 ==========
    const suggestion = generateSuggestion(weatherData)
    
    // ========== 4. 返回结果 ==========
    return {
      code: 0,
      data: {
        city: cityName,
        temperature: weatherData.temp,
        tempMax: weatherData.tempMax,         // 今日最高温
        tempMin: weatherData.tempMin,         // 今日最低温
        weather: weatherData.text,
        weatherIcon: weatherData.icon,
        windLevel: weatherData.windScale,
        humidity: weatherData.humidity,
        feelsLike: weatherData.feelsLike,
        suggestion: suggestion,
        updateTime: weatherData.obsTime
      }
    }
    
  } catch (error) {
    console.error('getWeather 执行失败:', error)
    
    // 如果是API密钥未配置，返回Mock数据
    if (!QWEATHER_KEY) {
      console.warn('⚠️  未配置 WEATHER_API_KEY，返回Mock数据')
      return getMockWeatherData(city || '北京')
    }
    
    return {
      code: -1,
      message: error.message || '获取天气失败',
      error: error.toString()
    }
  }
}

/**
 * 通过城市名获取经纬度（和风天气城市查询API）
 */
async function getCityLocation(cityName) {
  if (!QWEATHER_KEY) {
    console.log('[警告] 未配置QWEATHER_KEY，使用默认北京')
    return '116.41,39.92' // 默认北京
  }
  
  try {
    console.log('[城市查询] 开始查询:', cityName)
    console.log('[城市查询] API地址:', QWEATHER_BASE_URL)
    
    const response = await axios.get(`${QWEATHER_BASE_URL}/city/lookup`, {
      params: {
        location: cityName,
        key: QWEATHER_KEY
      }
    })
    
    console.log('[城市查询] API状态码:', response.data.code || 'unknown')
    
    if (response.data.code === '200' && response.data.location && response.data.location.length > 0) {
      const city = response.data.location[0]
      const coords = `${city.lon},${city.lat}`
      console.log('[城市查询] 成功 -', city.name, '坐标:', coords)
      return coords
    }
    
    console.log('[城市查询] 失败 - 返回码:', response.data.code || 'unknown', '使用默认北京')
    return '116.41,39.92' // 查询失败返回北京
  } catch (error) {
    console.log('[城市查询] 异常 -', error.message || error)
    if (error.response) {
      console.log('[城市查询] HTTP状态:', error.response.status)
    }
    return '116.41,39.92'
  }
}

/**
 * 逆地理编码：经纬度转城市名（使用高德地图API）
 */
async function getLocationCity(latitude, longitude) {
  if (!AMAP_KEY) {
    console.warn('⚠️  未配置 AMAP_KEY，无法进行逆地理编码')
    return '当前位置'
  }
  
  try {
    const response = await axios.get('https://restapi.amap.com/v3/geocode/regeo', {
      params: {
        key: AMAP_KEY,
        location: `${longitude},${latitude}`,
        extensions: 'base'
      }
    })
    
    if (response.data.status === '1' && response.data.regeocode) {
      const city = response.data.regeocode.addressComponent.city || 
                    response.data.regeocode.addressComponent.province
      return city
    }
    
    return '当前位置'
  } catch (error) {
    console.error('逆地理编码失败:', error)
    return '当前位置'
  }
}

/**
 * 获取实时天气数据（和风天气API）
 */
async function getWeatherData(location) {
  console.log('查询天气，位置坐标:', location)
  
  // 同时请求实时天气和今日预报
  const [nowResponse, dailyResponse] = await Promise.all([
    axios.get(`${QWEATHER_BASE_URL}/weather/now`, {
      params: {
        location: location,
        key: QWEATHER_KEY
      }
    }),
    axios.get(`${QWEATHER_BASE_URL}/weather/3d`, {
      params: {
        location: location,
        key: QWEATHER_KEY
      }
    })
  ])
  
  console.log('实时天气API返回码:', nowResponse.data.code)
  console.log('预报天气API返回码:', dailyResponse.data.code)
  
  if (nowResponse.data.code !== '200') {
    console.error('天气API失败，返回:', JSON.stringify(nowResponse.data))
    throw new Error('天气API调用失败: ' + nowResponse.data.code)
  }
  
  const now = nowResponse.data.now
  console.log('实时天气数据:', JSON.stringify(now))
  
  // 获取今日最高最低温
  let tempMax = parseInt(now.temp)
  let tempMin = parseInt(now.temp)
  
  if (dailyResponse.data.code === '200' && dailyResponse.data.daily && dailyResponse.data.daily.length > 0) {
    const today = dailyResponse.data.daily[0]
    tempMax = parseInt(today.tempMax)
    tempMin = parseInt(today.tempMin)
    console.log('今日温度范围:', tempMin, '~', tempMax)
  } else {
    console.warn('预报数据获取失败，使用实时温度估算')
  }
  
  return {
    temp: parseInt(now.temp),           // 当前温度
    tempMax: tempMax,                   // 今日最高温
    tempMin: tempMin,                   // 今日最低温
    feelsLike: parseInt(now.feelsLike), // 体感温度
    text: now.text,                     // 天气描述
    icon: now.icon,                     // 天气图标代码
    windScale: now.windScale + '级',    // 风力等级
    humidity: now.humidity + '%',       // 湿度
    obsTime: now.obsTime                // 观测时间
  }
}

/**
 * 根据天气生成穿搭建议
 */
function generateSuggestion(weather) {
  const temp = weather.temp
  const text = weather.text
  
  let suggestion = ''
  
  // 根据温度生成建议
  if (temp < 0) {
    suggestion = '寒冷天气，建议穿羽绒服、厚毛衣等保暖衣物'
  } else if (temp < 10) {
    suggestion = '天气较冷，建议穿大衣、夹克、毛衣等'
  } else if (temp < 18) {
    suggestion = '温度适中，建议穿风衣、卫衣、薄外套等'
  } else if (temp < 25) {
    suggestion = '天气舒适，建议穿T恤、衬衫、薄长裤等'
  } else if (temp < 30) {
    suggestion = '天气较热，建议穿短袖、短裤、连衣裙等轻薄衣物'
  } else {
    suggestion = '高温天气，建议穿透气短袖、短裤，注意防晒'
  }
  
  // 根据天气状况补充建议
  if (text.includes('雨')) {
    suggestion += '，记得带伞'
  } else if (text.includes('雪')) {
    suggestion += '，注意防滑保暖'
  } else if (text.includes('晴')) {
    suggestion += '，注意防晒'
  }
  
  return suggestion
}

/**
 * Mock天气数据（开发测试用）
 */
function getMockWeatherData(cityName = '北京') {
  const mockData = {
    北京: { temp: 18, text: '晴', icon: '100' },
    上海: { temp: 22, text: '多云', icon: '101' },
    广州: { temp: 28, text: '晴', icon: '100' },
    深圳: { temp: 27, text: '阴', icon: '104' },
    杭州: { temp: 20, text: '小雨', icon: '305' }
  }
  
  const weather = mockData[cityName] || mockData['北京']
  const suggestion = generateSuggestion(weather)
  
  return {
    code: 0,
    data: {
      city: cityName,
      temperature: weather.temp,
      tempMax: weather.temp + 5,         // Mock：最高温 = 当前温度+5
      tempMin: weather.temp - 3,         // Mock：最低温 = 当前温度-3
      weather: weather.text,
      weatherIcon: weather.icon,
      windLevel: '3级',
      humidity: '65%',
      feelsLike: weather.temp,
      suggestion: suggestion + ' (Mock数据)',
      updateTime: new Date().toISOString()
    }
  }
}
