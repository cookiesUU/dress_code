/**
 * 云函数：listOutfits
 * 功能：获取穿搭列表（支持分页、筛选、搜索）
 */

const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const {
    filters = {},
    query = '',
    page = 1,
    pageSize = 20
  } = event
  
  try {
    const collection = db.collection('outfits')
    
    // 构建查询条件
    let whereCondition = {
      status: 'approved'  // 只返回已审核通过的穿搭
    }
    
    // 性别筛选
    if (filters.gender) {
      whereCondition.gender = _.in([filters.gender, 'unisex'])
    }
    
    // 季节筛选
    if (filters.season) {
      whereCondition.season = _.in([filters.season, 'all-season'])
    }
    
    // 场合筛选（数组包含）
    if (filters.scenes && filters.scenes.length > 0) {
      whereCondition.scenes = _.in(filters.scenes)
    }
    
    // 风格筛选（数组包含）
    if (filters.styles && filters.styles.length > 0) {
      whereCondition.styles = _.in(filters.styles)
    }
    
    // 价格区间
    if (filters.priceRange && filters.priceRange.length === 2) {
      const [min, max] = filters.priceRange
      if (min || max) {
        whereCondition.price = {}
        if (min) whereCondition.price = _.gte(min)
        if (max) whereCondition.price = _.and(whereCondition.price || {}, _.lte(max))
      }
    }
    
    // 关键词搜索
    if (query) {
      // 使用正则表达式搜索标题和标签
      const searchRegex = db.RegExp({
        regexp: query,
        options: 'i'  // 不区分大小写
      })
      
      whereCondition = _.and([
        whereCondition,
        _.or([
          { title: searchRegex },
          { tags: searchRegex }
        ])
      ])
    }
    
    // 获取总数
    const countResult = await collection.where(whereCondition).count()
    const total = countResult.total
    
    // 分页查询
    const skip = (page - 1) * pageSize
    const { data: items } = await collection
      .where(whereCondition)
      .orderBy('createdAt', 'desc')
      .skip(skip)
      .limit(pageSize)
      .get()
    
    return {
      success: true,
      data: {
        items,
        total,
        page,
        pageSize,
        hasMore: skip + items.length < total
      }
    }
    
  } catch (error) {
    console.error('获取穿搭列表失败:', error)
    return {
      success: false,
      message: error.message || '获取穿搭列表失败',
      code: 'LIST_OUTFITS_ERROR'
    }
  }
}
