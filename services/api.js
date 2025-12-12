/**
 * API服务层
 * 封装所有云函数调用和第三方API请求
 */

// Mock模式开关（通过settings控制）
let mockMode = false

// 设置Mock模式
export function setMockMode(enabled) {
	mockMode = enabled
}

/**
 * 调用云函数
 */
async function callCloudFunction(name, data = {}) {
	try {
		const result = await uniCloud.callFunction({
			name,
			data
		})
		
		if (result.result) {
			return result.result
		}
		
		throw new Error('云函数调用失败')
	} catch (error) {
		console.error(`云函数 ${name} 调用失败:`, error)
		throw error
	}
}

/**
 * ====================
 * 用户认证相关
 * ====================
 */

/**
 * 微信登录
 */
export async function authLogin(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				id: 'mock_user_' + Date.now(),
				openid: 'mock_openid',
				nickname: params.nickname || '测试用户',
				avatar: '/static/avatar-default.png',
				gender: 'unisex',
				stylePrefs: []
			}
		}
	}
	
	return await callCloudFunction('authLogin', params)
}

/**
 * 更新用户资料
 */
export async function updateUserProfile(params) {
	if (mockMode) {
		return { success: true }
	}
	
	return await callCloudFunction('updateUserProfile', params)
}

/**
 * ====================
 * 穿搭相关
 * ====================
 */

/**
 * 获取穿搭列表
 */
export async function listOutfits(params) {
	if (mockMode) {
		// 返回Mock数据
		return {
			success: true,
			data: {
				items: generateMockOutfits(params.page || 1, params.pageSize || 20),
				total: 100
			}
		}
	}
	
	return await callCloudFunction('listOutfits', params)
}

/**
 * 获取单个穿搭详情
 */
export async function getOutfit(outfitId) {
	if (mockMode) {
		return {
			success: true,
			data: {
				id: outfitId,
				title: 'Mock穿搭',
				image: '/static/outfits/default.jpg',
				tags: ['休闲', '舒适'],
				season: 'spring',
				gender: 'unisex',
				price: 299
			}
		}
	}
	
	return await callCloudFunction('getOutfit', { outfitId })
}

/**
 * 上传图片并保存穿搭
 */
export async function uploadImageAndSave(localFilePath, meta) {
	if (mockMode) {
		return {
			success: true,
			data: {
				id: 'mock_outfit_' + Date.now(),
				url: localFilePath
			}
		}
	}
	
	try {
		// 先上传到云存储
		const uploadResult = await uniCloud.uploadFile({
			filePath: localFilePath,
			cloudPath: `outfits/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`
		})
		
		if (!uploadResult.fileID) {
			throw new Error('上传失败')
		}
		
		// 保存穿搭元数据
		const result = await callCloudFunction('saveOutfitMeta', {
			imageUrl: uploadResult.fileID,
			...meta
		})
		
		return result
	} catch (error) {
		console.error('上传图片失败:', error)
		throw error
	}
}

/**
 * 切换收藏状态
 */
export async function toggleFavorite(params) {
	if (mockMode) {
		return {
			success: true,
			data: { isFavorite: params.action === 'add' }
		}
	}
	
	return await callCloudFunction('toggleFavorite', params)
}

/**
 * 获取收藏列表
 */
export async function listFavorites(params) {
	if (mockMode) {
		return {
			success: true,
			data: []
		}
	}
	
	return await callCloudFunction('listFavorites', params)
}

/**
 * ====================
 * 天气相关
 * ====================
 */

/**
 * 获取天气信息
 */
export async function getWeather(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				city: '北京',
				temperature: 22,
				weather: '晴',
				weatherType: 'sunny',
				windLevel: 2,
				humidity: 45,
				aqi: 50,
				tips: '天气不错，适合户外活动'
			}
		}
	}
	
	return await callCloudFunction('getWeather', params)
}

/**
 * 获取穿搭推荐（基于天气和用户偏好）
 */
export async function getOutfitRecommendation(params) {
	if (mockMode) {
		const { temperature } = params
		let recommendation = {
			id: 'recommend_' + Date.now(),
			title: '休闲风',
			image: '/static/outfits/casual.jpg',
			tags: ['休闲', '舒适'],
			style: 'casual',
			tips: '今天天气不错，适合休闲穿搭'
		}
		
		if (temperature > 28) {
			recommendation = {
				...recommendation,
				title: '夏日清凉',
				image: '/static/outfits/summer.jpg',
				tags: ['清凉', '夏季'],
				tips: '天气炎热，建议穿轻薄透气的衣服'
			}
		} else if (temperature < 10) {
			recommendation = {
				...recommendation,
				title: '冬季保暖',
				image: '/static/outfits/winter.jpg',
				tags: ['保暖', '冬季'],
				tips: '天气寒冷，注意保暖'
			}
		}
		
		return {
			success: true,
			data: recommendation
		}
	}
	
	return await callCloudFunction('getOutfitRecommendation', params)
}

/**
 * ====================
 * 图像处理相关
 * ====================
 */

/**
 * 抠图
 */
export async function doSegment(params) {
	if (mockMode) {
		// Mock模式下直接返回原图
		return {
			success: true,
			data: {
				transparentUrl: params.imageUrl || params.tempFilePath
			}
		}
	}
	
	return await callCloudFunction('doSegment', params)
}

/**
 * 身材和肤色分析
 */
export async function analyzeBodyAndSkin(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				bodyData: {
					bodyShape: 'hourglass',
					bodyType: 'hourglass',
					measurements: {
						height: 165,
						weight: 55,
						shoulder: 38,
						chest: 85,
						waist: 65,
						hips: 90
					}
				},
				skinTone: '黄1白'
			}
		}
	}
	
	return await callCloudFunction('analyzeBodyAndSkin', params)
}

/**
 * 试穿合成（服务端高质量合成）
 */
export async function composeTryOnServer(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				composedUrl: '/static/tryon-result.jpg'
			}
		}
	}
	
	return await callCloudFunction('composeTryOn', params)
}

/**
 * ====================
 * 衣橱相关
 * ====================
 */

/**
 * 获取衣橱数据
 */
export async function getWardrobe(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				items: [],
				stats: {
					totalItems: 0,
					recentAdded: 0,
					utilizationRate: 0,
					topWorn: [],
					avgPricePerWear: 0,
					pendingItems: []
				}
			}
		}
	}
	
	return await callCloudFunction('getWardrobe', params)
}

/**
 * 添加衣橱单品
 */
export async function addWardrobeItem(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				id: 'mock_item_' + Date.now(),
				...params
			}
		}
	}
	
	return await callCloudFunction('addWardrobeItem', params)
}

/**
 * 更新衣橱单品
 */
export async function updateWardrobeItem(params) {
	if (mockMode) {
		return { success: true }
	}
	
	return await callCloudFunction('updateWardrobeItem', params)
}

/**
 * 删除衣橱单品
 */
export async function removeWardrobeItem(params) {
	if (mockMode) {
		return { success: true }
	}
	
	return await callCloudFunction('removeWardrobeItem', params)
}

/**
 * 记录穿着
 */
export async function recordWearing(params) {
	if (mockMode) {
		return { success: true }
	}
	
	return await callCloudFunction('recordWearing', params)
}

/**
 * 计算衣橱统计
 */
export async function calculateWardrobeStats(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				totalItems: 0,
				recentAdded: 0,
				utilizationRate: 0,
				topWorn: [],
				avgPricePerWear: 0,
				pendingItems: []
			}
		}
	}
	
	return await callCloudFunction('calculateWardrobeStats', params)
}

/**
 * 获取衣橱优化建议
 */
export async function getWardrobeOptimization(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				suggestions: [
					'考虑出售3件待处理商品',
					'建议增加基础款上衣',
					'您的黑色系衣物较少，可适当补充'
				]
			}
		}
	}
	
	return await callCloudFunction('getWardrobeOptimization', params)
}

/**
 * ====================
 * 试穿历史相关
 * ====================
 */

/**
 * 获取试穿历史
 */
export async function getTryonHistory(params) {
	if (mockMode) {
		return {
			success: true,
			data: []
		}
	}
	
	return await callCloudFunction('getTryonHistory', params)
}

/**
 * 添加试穿记录
 */
export async function addTryonRecord(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				id: 'mock_tryon_' + Date.now(),
				...params
			}
		}
	}
	
	return await callCloudFunction('addTryonRecord', params)
}

/**
 * 删除试穿记录
 */
export async function removeTryonRecord(params) {
	if (mockMode) {
		return { success: true }
	}
	
	return await callCloudFunction('removeTryonRecord', params)
}

/**
 * ====================
 * 旅行模式相关
 * ====================
 */

/**
 * 生成旅行计划
 */
export async function generateTravelPlan(params) {
	if (mockMode) {
		const days = Math.ceil((new Date(params.endDate) - new Date(params.startDate)) / (1000 * 60 * 60 * 24))
		const plan = {
			id: 'mock_plan_' + Date.now(),
			...params,
			days: []
		}
		
		for (let i = 0; i < days; i++) {
			plan.days.push({
				date: new Date(new Date(params.startDate).getTime() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
				suggestedOutfits: ['outfit_1', 'outfit_2'],
				notes: `第${i + 1}天穿搭建议`
			})
		}
		
		return {
			success: true,
			data: plan
		}
	}
	
	return await callCloudFunction('generateTravelPlan', params)
}

/**
 * 更新旅行计划
 */
export async function updateTravelPlan(params) {
	if (mockMode) {
		return { success: true }
	}
	
	return await callCloudFunction('updateTravelPlan', params)
}

/**
 * 删除旅行计划
 */
export async function deleteTravelPlan(params) {
	if (mockMode) {
		return { success: true }
	}
	
	return await callCloudFunction('deleteTravelPlan', params)
}

/**
 * ====================
 * 风格测评相关
 * ====================
 */

/**
 * 分析用户风格
 */
export async function analyzeStyle(params) {
	if (mockMode) {
		return {
			success: true,
			data: {
				styles: [
					{ name: '休闲', weight: 0.8 },
					{ name: '简约', weight: 0.7 },
					{ name: '日系', weight: 0.6 }
				],
				colors: ['白色', '米色', '浅蓝'],
				tips: [
					'您适合简约休闲风格',
					'建议多选择基础款',
					'适合浅色系搭配'
				]
			}
		}
	}
	
	return await callCloudFunction('analyzeStyle', params)
}

/**
 * ====================
 * 辅助函数
 * ====================
 */

/**
 * 生成Mock穿搭数据
 */
function generateMockOutfits(page, pageSize) {
	const outfits = []
	const styles = ['休闲', '简约', '复古', '街头', '运动', '甜美', '森系']
	const seasons = ['spring', 'summer', 'autumn', 'winter']
	const genders = ['male', 'female', 'unisex']
	
	for (let i = 0; i < pageSize; i++) {
		const index = (page - 1) * pageSize + i + 1
		outfits.push({
			id: 'mock_outfit_' + index,
			title: `穿搭示例 ${index}`,
			image: `/static/outfits/sample-${(index % 10) + 1}.jpg`,
			tags: [styles[index % styles.length], styles[(index + 1) % styles.length]],
			season: seasons[index % seasons.length],
			gender: genders[index % genders.length],
			price: 100 + (index * 50),
			scenes: ['daily', 'casual'],
			styles: [styles[index % styles.length]],
			createdAt: Date.now() - (index * 1000 * 60 * 60)
		})
	}
	
	return outfits
}

/**
 * 导出API对象
 */
export default {
	// 设置
	setMockMode,
	
	// 用户认证
	authLogin,
	updateUserProfile,
	
	// 穿搭
	listOutfits,
	getOutfit,
	uploadImageAndSave,
	toggleFavorite,
	listFavorites,
	
	// 天气
	getWeather,
	getOutfitRecommendation,
	
	// 图像处理
	doSegment,
	analyzeBodyAndSkin,
	composeTryOnServer,
	
	// 衣橱
	getWardrobe,
	addWardrobeItem,
	updateWardrobeItem,
	removeWardrobeItem,
	recordWearing,
	calculateWardrobeStats,
	getWardrobeOptimization,
	
	// 试穿历史
	getTryonHistory,
	addTryonRecord,
	removeTryonRecord,
	
	// 旅行模式
	generateTravelPlan,
	updateTravelPlan,
	deleteTravelPlan,
	
	// 风格测评
	analyzeStyle
}
