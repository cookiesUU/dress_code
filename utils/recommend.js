/**
 * 推荐算法工具
 * 根据天气、用户偏好等生成穿搭推荐
 */

/**
 * 根据温度推荐季节类型
 */
export function getSeasonByTemp(temperature) {
	if (temperature < 10) return 'winter'
	if (temperature < 20) return 'spring-autumn'
	if (temperature < 28) return 'summer'
	return 'summer'
}

/**
 * 根据天气推荐标签
 */
export function getWeatherTags(weather) {
	const tags = []
	
	if (weather.weatherType === 'rain' || weather.weatherType === 'snow') {
		tags.push('防水')
		tags.push(weather.weatherType === 'rain' ? '防雨' : '防雪')
	}
	
	if (weather.windLevel > 3) {
		tags.push('防风')
	}
	
	if (weather.temperature > 30) {
		tags.push('防晒')
		tags.push('透气')
	}
	
	return tags
}

/**
 * 筛选适合的穿搭
 */
export function filterOutfitsByWeather(outfits, weather, userPrefs = {}) {
	const season = getSeasonByTemp(weather.temperature)
	const weatherTags = getWeatherTags(weather)
	
	return outfits.filter(outfit => {
		// 季节匹配
		const seasonMatch = outfit.season === season || outfit.season === 'all-season'
		
		// 天气标签匹配
		const weatherMatch = weatherTags.length === 0 || 
			weatherTags.some(tag => outfit.tags && outfit.tags.includes(tag))
		
		// 用户风格偏好匹配
		const styleMatch = !userPrefs.stylePrefs || userPrefs.stylePrefs.length === 0 ||
			userPrefs.stylePrefs.some(style => outfit.styles && outfit.styles.includes(style))
		
		// 性别匹配
		const genderMatch = !userPrefs.gender || userPrefs.gender === 'unisex' ||
			outfit.gender === userPrefs.gender || outfit.gender === 'unisex'
		
		return seasonMatch && genderMatch && (weatherMatch || styleMatch)
	})
}

/**
 * 计算穿搭匹配分数
 */
export function calculateMatchScore(outfit, weather, userPrefs = {}) {
	let score = 0
	
	// 季节匹配 (30分)
	const season = getSeasonByTemp(weather.temperature)
	if (outfit.season === season) {
		score += 30
	} else if (outfit.season === 'all-season') {
		score += 20
	}
	
	// 天气标签匹配 (20分)
	const weatherTags = getWeatherTags(weather)
	if (outfit.tags) {
		const matchedTags = weatherTags.filter(tag => outfit.tags.includes(tag))
		score += matchedTags.length * 5
	}
	
	// 用户风格偏好匹配 (30分)
	if (userPrefs.stylePrefs && userPrefs.stylePrefs.length > 0 && outfit.styles) {
		const matchedStyles = userPrefs.stylePrefs.filter(style => outfit.styles.includes(style))
		score += matchedStyles.length * 10
	}
	
	// 性别匹配 (10分)
	if (userPrefs.gender) {
		if (outfit.gender === userPrefs.gender) {
			score += 10
		} else if (outfit.gender === 'unisex') {
			score += 5
		}
	}
	
	// 肤色匹配 (10分)
	if (userPrefs.skinTone && outfit.recommendedSkinTones) {
		if (outfit.recommendedSkinTones.includes(userPrefs.skinTone)) {
			score += 10
		}
	}
	
	return score
}

/**
 * 获取推荐穿搭（按分数排序）
 */
export function getRecommendedOutfits(outfits, weather, userPrefs = {}, limit = 10) {
	// 先筛选
	const filtered = filterOutfitsByWeather(outfits, weather, userPrefs)
	
	// 计算分数并排序
	const scored = filtered.map(outfit => ({
		...outfit,
		matchScore: calculateMatchScore(outfit, weather, userPrefs)
	}))
	
	scored.sort((a, b) => b.matchScore - a.matchScore)
	
	return scored.slice(0, limit)
}

/**
 * 获取穿搭小贴士
 */
export function getOutfitTips(weather, userPrefs = {}) {
	const tips = []
	
	// 温度相关
	if (weather.temperature > 30) {
		tips.push('天气炎热，建议穿轻薄透气的衣服，注意防晒')
	} else if (weather.temperature < 10) {
		tips.push('天气寒冷，注意保暖，建议穿羽绒服或厚外套')
	} else if (weather.temperature >= 10 && weather.temperature <= 20) {
		tips.push('早晚温差大，建议穿方便穿脱的外套')
	}
	
	// 天气相关
	if (weather.weatherType === 'rain') {
		tips.push('今天有雨，记得带伞')
	} else if (weather.weatherType === 'snow') {
		tips.push('今天下雪，注意防滑保暖')
	}
	
	if (weather.windLevel > 3) {
		tips.push('风大注意防风')
	}
	
	// 体型相关
	if (userPrefs.bodyType) {
		const bodyTips = getBodyTypeTips(userPrefs.bodyType)
		if (bodyTips) {
			tips.push(bodyTips)
		}
	}
	
	return tips.length > 0 ? tips.join('；') : '祝您有美好的一天！'
}

/**
 * 根据体型获取穿搭建议
 */
export function getBodyTypeTips(bodyType) {
	const tipsMap = {
		'pear': '梨形身材建议选择A字版型裙子，上身可选修身款式',
		'apple': '苹果型身材适合V领、腰部松弛的款式',
		'hourglass': '沙漏型身材可以大胆尝试修身款式',
		'rectangle': '平板型身材建议增加腰部线条感',
		'inverted_triangle': '倒三角身材建议选择下半身有设计感的单品'
	}
	
	return tipsMap[bodyType] || ''
}

/**
 * 根据性别获取默认风格标签
 */
export function getDefaultStylesByGender(gender) {
	if (gender === 'male') {
		return ['运动系', '商务风', '日系工装', '港风复古', '极简']
	} else if (gender === 'female') {
		return ['Clean fit', 'Y2K', '轻奢干练', '法式风情', '韩系简约', '美式亚裔']
	}
	return ['休闲', '简约', '运动', '街头', '复古']
}

/**
 * 根据肤色获取推荐色系
 */
export function getRecommendedColorsBySkinTone(skinTone) {
	const colorMap = {
		'冷白皮': ['黑色', '白色', '宝蓝', '玫红', '正红'],
		'黄1白': ['米色', '杏色', '浅粉', '薄荷绿', '浅蓝'],
		'黄2白': ['驼色', '卡其', '橄榄绿', '深蓝', '砖红'],
		'黄3白': ['大地色', '棕色', '军绿', '姜黄', '深紫'],
		'橄榄皮': ['墨绿', '深蓝', '酒红', '灰色', '咖啡'],
		'黄黑皮': ['亮色系', '白色', '正红', '宝蓝', '明黄']
	}
	
	return colorMap[skinTone] || ['黑色', '白色', '灰色', '蓝色']
}

export default {
	getSeasonByTemp,
	getWeatherTags,
	filterOutfitsByWeather,
	calculateMatchScore,
	getRecommendedOutfits,
	getOutfitTips,
	getBodyTypeTips,
	getDefaultStylesByGender,
	getRecommendedColorsBySkinTone
}
