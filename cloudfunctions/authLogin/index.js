/**
 * 云函数：authLogin
 * 功能：微信小程序登录认证
 * 
 * 通过 wxContext 自动获取 openid，实现用户登录
 * - 首次登录：创建用户记录
 * - 已有用户：返回用户信息
 */

const cloud = require('wx-server-sdk')

// 初始化云开发环境
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

/**
 * 云函数入口
 * @param {Object} event - 云函数调用参数
 * @param {Object} context - 云函数上下文（包含 wxContext）
 */
exports.main = async (event, context) => {
  try {
    // 1. 从云函数上下文获取 openid
    const wxContext = cloud.getWXContext()
    const openid = wxContext.OPENID
    
    if (!openid) {
      return {
        code: -1,
        message: '获取用户身份失败，请确保在微信小程序环境中调用'
      }
    }
    
    console.log('用户登录请求，openid:', openid)
    
    // 2. 查询 users 集合中是否存在该用户
    const usersCollection = db.collection('users')
    const { data: existingUsers } = await usersCollection
      .where({
        openid: openid
      })
      .limit(1)
      .get()
    
    let userId
    let userInfo
    let isNewUser = false
    
    // 3. 判断用户是否已存在
    if (existingUsers && existingUsers.length > 0) {
      // 用户已存在，直接返回
      const user = existingUsers[0]
      userId = user._id
      userInfo = {
        _id: user._id,
        openid: user.openid,
        nickname: user.nickname || '',
        avatarUrl: user.avatarUrl || '',
        gender: user.gender || null,
        stylePreferences: user.stylePreferences || [],
        createdAt: user.createdAt
      }
      
      console.log('用户已存在，userId:', userId)
      
      // 可选：更新最后登录时间
      await usersCollection.doc(userId).update({
        data: {
          lastLoginAt: db.serverDate()
        }
      })
      
    } else {
      // 用户不存在，创建新用户记录
      isNewUser = true
      
      const newUser = {
        openid: openid,
        nickname: '',
        avatarUrl: '',
        gender: null,
        stylePreferences: [],
        createdAt: db.serverDate(),
        lastLoginAt: db.serverDate()
      }
      
      const addResult = await usersCollection.add({
        data: newUser
      })
      
      userId = addResult._id
      userInfo = {
        _id: userId,
        ...newUser,
        createdAt: Date.now(),  // 转为时间戳返回
        lastLoginAt: Date.now()
      }
      
      console.log('新用户创建成功，userId:', userId)
    }
    
    // 4. 返回统一格式的结果
    return {
      code: 0,
      data: {
        userId: userId,
        openid: openid,
        isNewUser: isNewUser,
        userInfo: userInfo
      }
    }
    
  } catch (error) {
    console.error('authLogin 云函数执行失败:', error)
    
    return {
      code: -1,
      message: error.message || '登录失败',
      error: error.toString()
    }
  }
}
