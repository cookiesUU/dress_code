/**
 * 云函数：authLogin
 * 功能：微信登录认证
 */

const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 微信登录
exports.main = async (event, context) => {
  const { code, nickname } = event
  
  try {
    // 1. 使用code换取openid
    const { OPENID } = cloud.getWXContext()
    
    if (!OPENID) {
      return {
        success: false,
        message: '获取用户信息失败'
      }
    }
    
    // 2. 查找或创建用户
    const usersCollection = db.collection('users')
    
    // 查找用户
    const { data: users } = await usersCollection
      .where({
        openid: OPENID
      })
      .get()
    
    let user
    
    if (users && users.length > 0) {
      // 用户已存在，更新最后登录时间
      user = users[0]
      
      await usersCollection.doc(user._id).update({
        data: {
          lastLoginAt: Date.now(),
          ...(nickname && { nickname })  // 如果提供了昵称则更新
        }
      })
      
      // 更新返回的用户信息
      if (nickname) {
        user.nickname = nickname
      }
      
    } else {
      // 新用户，创建记录
      const newUser = {
        openid: OPENID,
        nickname: nickname || '用户' + OPENID.slice(-6),
        avatar: '/static/avatar-default.png',
        gender: 'unisex',
        stylePrefs: [],
        bodyType: '',
        skinTone: '',
        bodyData: {},
        star: '',
        birthday: '',
        city: '',
        occupation: '',
        budget: '',
        mainScenes: [],
        createdAt: Date.now(),
        lastLoginAt: Date.now()
      }
      
      const { _id } = await usersCollection.add({
        data: newUser
      })
      
      user = {
        _id,
        ...newUser
      }
    }
    
    // 3. 返回用户信息
    return {
      success: true,
      data: {
        id: user._id,
        openid: user.openid,
        nickname: user.nickname,
        avatar: user.avatar,
        gender: user.gender,
        stylePrefs: user.stylePrefs || [],
        bodyType: user.bodyType || '',
        skinTone: user.skinTone || '',
        zodiacColor: user.zodiacColor || '',
        star: user.star || '',
        city: user.city || ''
      }
    }
    
  } catch (error) {
    console.error('登录失败:', error)
    return {
      success: false,
      message: error.message || '登录失败',
      code: 'LOGIN_ERROR'
    }
  }
}
