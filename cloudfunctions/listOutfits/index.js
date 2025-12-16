/**
 * 云函数：listOutfits
 * 功能：获取穿搭列表（支持分页、筛选、搜索）
 * 
 * 支持按性别、标签、场景、关键词筛选
 * 所有筛选逻辑在云函数中完成
 */

const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

/**
 * 云函数入口
 * @param {Object} event - 查询参数
 * @param {string} event.gender - 性别筛选：'male' | 'female' | 'all'
 * @param {string[]} event.tags - 标签数组（包含任意一个即可）
 * @param {string} event.scene - 场景筛选（精确匹配）
 * @param {string} event.keyword - 关键词搜索（模糊匹配 title 或 tags）
 * @param {number} event.page - 页码（从 1 开始）
 * @param {number} event.pageSize - 每页数量
 */
exports.main = async (event, context) => {
  const {
    gender = 'all',
    tags = [],
    scene = null,
    keyword = null,
    page = 1,
    pageSize = 10
  } = event
  
  try {
    console.log('listOutfits 请求参数:', { gender, tags, scene, keyword, page, pageSize })
    
    const outfitsCollection = db.collection('outfits')
    
    // ========== 1. 构建基础查询条件 ==========
    let whereCondition = {
      status: 'approved'  // 只返回已审核通过的穿搭
    }
    
    // ========== 2. 性别筛选 ==========
    if (gender && gender !== 'all') {
      whereCondition.gender = gender
      console.log('性别筛选:', gender)
    }
    
    // ========== 3. 标签筛选（包含任意一个） ==========
    if (tags && Array.isArray(tags) && tags.length > 0) {
      // 使用 _.in 查询 tags 数组中包含任意一个指定标签的文档
      whereCondition.tags = _.in(tags)
      console.log('标签筛选:', tags)
    }
    
    // ========== 4. 场景筛选（精确匹配） ==========
    if (scene) {
      whereCondition.scene = scene
      console.log('场景筛选:', scene)
    }
    
    // ========== 5. 关键词搜索（模糊匹配 title 或 tags） ==========
    if (keyword) {
      const keywordRegex = db.RegExp({
        regexp: keyword,
        options: 'i'  // 不区分大小写
      })
      
      // 使用 _.or 实现 title 或 tags 包含关键词
      const keywordCondition = _.or([
        { title: keywordRegex },
        { tags: keywordRegex }
      ])
      
      // 合并到主查询条件
      whereCondition = _.and([whereCondition, keywordCondition])
      console.log('关键词搜索:', keyword)
    }
    
    // ========== 6. 计算分页参数 ==========
    const skip = (page - 1) * pageSize
    
    // ========== 7. 执行查询（按 createdAt 倒序） ==========
    const { data: list } = await outfitsCollection
      .where(whereCondition)
      .orderBy('createdAt', 'desc')
      .skip(skip)
      .limit(pageSize)
      .get()
    
    console.log(`查询结果: 返回 ${list.length} 条数据`)
    
    // ========== 8. 判断是否还有更多数据 ==========
    // 通过查询 limit + 1 判断，或者查询总数
    const hasMore = list.length === pageSize
    
    // ========== 9. 返回结果 ==========
    return {
      code: 0,
      data: {
        list: list,
        page: page,
        pageSize: pageSize,
        hasMore: hasMore
      }
    }
    
  } catch (error) {
    console.error('listOutfits 执行失败:', error)
    
    return {
      code: -1,
      message: error.message || '获取穿搭列表失败',
      error: error.toString()
    }
  }
}
