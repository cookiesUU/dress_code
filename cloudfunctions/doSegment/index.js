/**
 * 云函数：doSegment
 * 功能：图片抠图（调用remove.bg API）
 * 注意：需要rate limiting，防止滥用
 */

const cloud = require('wx-server-sdk')
const axios = require('axios')
const FormData = require('form-data')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 从环境变量获取API Key
const REMOVE_BG_KEY = process.env.REMOVE_BG_KEY

exports.main = async (event, context) => {
  const { imageUrl, tempFilePath, userId } = event
  
  try {
    // 1. 检查是否超过使用限额（每用户每小时10次）
    const limitCheckResult = await checkRateLimit(userId)
    if (!limitCheckResult.allowed) {
      return {
        success: false,
        message: '抠图次数已达上限，请稍后再试',
        code: 'RATE_LIMIT_EXCEEDED'
      }
    }
    
    // 2. 准备图片数据
    let imageData
    
    if (imageUrl) {
      // 从URL获取图片
      imageData = imageUrl
    } else if (tempFilePath) {
      // 从临时文件路径获取
      // 需要先下载到云存储
      const fileID = await uploadTempFile(tempFilePath)
      const tempFileURL = await cloud.getTempFileURL({
        fileList: [fileID]
      })
      imageData = tempFileURL.fileList[0].tempFileURL
    } else {
      return {
        success: false,
        message: '缺少图片参数',
        code: 'MISSING_IMAGE'
      }
    }
    
    // 3. 调用remove.bg API
    const formData = new FormData()
    formData.append('image_url', imageData)
    formData.append('size', 'auto')
    
    const response = await axios.post('https://api.remove.bg/v1.0/removebg', formData, {
      headers: {
        'X-Api-Key': REMOVE_BG_KEY,
        ...formData.getHeaders()
      },
      responseType: 'arraybuffer'
    })
    
    // 4. 将抠图结果上传到云存储
    const buffer = Buffer.from(response.data, 'binary')
    const fileName = `segments/${userId}/${Date.now()}.png`
    
    const uploadResult = await cloud.uploadFile({
      cloudPath: fileName,
      fileContent: buffer
    })
    
    // 5. 记录使用次数
    await recordSegmentUsage(userId)
    
    // 6. 返回结果
    return {
      success: true,
      data: {
        transparentUrl: uploadResult.fileID
      }
    }
    
  } catch (error) {
    console.error('抠图失败:', error)
    
    // 处理remove.bg API错误
    if (error.response) {
      const status = error.response.status
      if (status === 402) {
        return {
          success: false,
          message: 'API额度不足',
          code: 'API_QUOTA_EXCEEDED'
        }
      } else if (status === 400) {
        return {
          success: false,
          message: '图片格式不正确',
          code: 'INVALID_IMAGE'
        }
      }
    }
    
    return {
      success: false,
      message: error.message || '抠图失败',
      code: 'SEGMENT_ERROR'
    }
  }
}

/**
 * 检查rate limit
 */
async function checkRateLimit(userId) {
  const now = Date.now()
  const oneHourAgo = now - 60 * 60 * 1000
  
  try {
    const { data: usageRecords } = await db.collection('segmentUsage')
      .where({
        userId,
        createdAt: db.command.gte(oneHourAgo)
      })
      .count()
    
    return {
      allowed: usageRecords < 10,  // 每小时最多10次
      remaining: Math.max(0, 10 - usageRecords)
    }
  } catch (error) {
    console.error('检查限额失败:', error)
    return { allowed: true, remaining: 10 }  // 出错时允许请求
  }
}

/**
 * 记录使用次数
 */
async function recordSegmentUsage(userId) {
  try {
    await db.collection('segmentUsage').add({
      data: {
        userId,
        createdAt: Date.now()
      }
    })
  } catch (error) {
    console.error('记录使用次数失败:', error)
  }
}

/**
 * 上传临时文件到云存储
 */
async function uploadTempFile(tempFilePath) {
  // 从临时路径读取文件并上传
  // 这里简化处理，实际需要先下载临时文件
  const fileName = `temp/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`
  
  const uploadResult = await cloud.uploadFile({
    cloudPath: fileName,
    fileContent: tempFilePath  // 实际应该是文件内容
  })
  
  return uploadResult.fileID
}
