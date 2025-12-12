/**
 * 衣橱模块 Store
 * 管理虚拟衣橱、试穿历史等
 */

const state = {
	items: [], // 衣橱单品列表
	tryons: [], // 试穿历史
	stats: {
		totalItems: 0,
		recentAdded: 0, // 近3个月新增
		utilizationRate: 0, // 利用率
		topWorn: [], // 最常穿的Top5
		avgPricePerWear: 0, // 平均价格/穿着次数
		pendingItems: [] // 待处理清单
	},
	categories: {
		top: [], // 上衣
		bottom: [], // 裤子
		outer: [], // 外套
		onepiece: [], // 连体衣/连衣裙
		accessory: [], // 配饰
		shoes: [] // 鞋子
	},
	loading: false
}

const getters = {
	wardrobeItems: state => state.items,
	tryonHistory: state => state.tryons,
	wardrobeStats: state => state.stats,
	itemsByCategory: state => category => {
		return state.items.filter(item => item.category === category)
	},
	getItemById: state => itemId => {
		return state.items.find(item => item.id === itemId)
	},
	pendingItemsCount: state => state.stats.pendingItems.length,
	recentTryons: state => state.tryons.slice(0, 10)
}

const mutations = {
	SET_ITEMS(state, items) {
		state.items = items
		state.stats.totalItems = items.length
		
		// 按分类整理
		state.categories = {
			top: items.filter(item => item.category === 'top'),
			bottom: items.filter(item => item.category === 'bottom'),
			outer: items.filter(item => item.category === 'outer'),
			onepiece: items.filter(item => item.category === 'onepiece'),
			accessory: items.filter(item => item.category === 'accessory'),
			shoes: items.filter(item => item.category === 'shoes')
		}
		
		// 持久化
		try {
			uni.setStorageSync('wardrobeItems', items)
		} catch (e) {
			console.error('保存衣橱失败:', e)
		}
	},
	
	ADD_ITEM(state, item) {
		state.items.push({
			...item,
			id: item.id || 'item_' + Date.now(),
			addedAt: Date.now(),
			wornCount: 0,
			lastWornAt: null
		})
		
		state.stats.totalItems = state.items.length
		
		// 持久化
		try {
			uni.setStorageSync('wardrobeItems', state.items)
		} catch (e) {
			console.error('添加衣橱单品失败:', e)
		}
	},
	
	UPDATE_ITEM(state, { itemId, updates }) {
		const index = state.items.findIndex(item => item.id === itemId)
		if (index > -1) {
			state.items.splice(index, 1, {
				...state.items[index],
				...updates,
				updatedAt: Date.now()
			})
			
			// 持久化
			try {
				uni.setStorageSync('wardrobeItems', state.items)
			} catch (e) {
				console.error('更新衣橱单品失败:', e)
			}
		}
	},
	
	REMOVE_ITEM(state, itemId) {
		const index = state.items.findIndex(item => item.id === itemId)
		if (index > -1) {
			state.items.splice(index, 1)
			state.stats.totalItems = state.items.length
			
			// 持久化
			try {
				uni.setStorageSync('wardrobeItems', state.items)
			} catch (e) {
				console.error('删除衣橱单品失败:', e)
			}
		}
	},
	
	INCREMENT_WORN_COUNT(state, itemId) {
		const item = state.items.find(item => item.id === itemId)
		if (item) {
			item.wornCount = (item.wornCount || 0) + 1
			item.lastWornAt = Date.now()
			
			// 持久化
			try {
				uni.setStorageSync('wardrobeItems', state.items)
			} catch (e) {
				console.error('更新穿着记录失败:', e)
			}
		}
	},
	
	SET_TRYONS(state, tryons) {
		state.tryons = tryons
		
		// 持久化
		try {
			uni.setStorageSync('tryonHistory', tryons)
		} catch (e) {
			console.error('保存试穿历史失败:', e)
		}
	},
	
	ADD_TRYON(state, tryon) {
		state.tryons.unshift({
			...tryon,
			id: tryon.id || 'tryon_' + Date.now(),
			createdAt: Date.now()
		})
		
		// 只保留最近100条
		if (state.tryons.length > 100) {
			state.tryons = state.tryons.slice(0, 100)
		}
		
		// 持久化
		try {
			uni.setStorageSync('tryonHistory', state.tryons)
		} catch (e) {
			console.error('添加试穿记录失败:', e)
		}
	},
	
	REMOVE_TRYON(state, tryonId) {
		const index = state.tryons.findIndex(tryon => tryon.id === tryonId)
		if (index > -1) {
			state.tryons.splice(index, 1)
			
			// 持久化
			try {
				uni.setStorageSync('tryonHistory', state.tryons)
			} catch (e) {
				console.error('删除试穿记录失败:', e)
			}
		}
	},
	
	SET_STATS(state, stats) {
		state.stats = { ...state.stats, ...stats }
	},
	
	SET_LOADING(state, loading) {
		state.loading = loading
	}
}

const actions = {
	/**
	 * 加载衣橱数据
	 */
	async loadWardrobe({ commit, rootState }) {
		if (state.loading) return
		
		try {
			commit('SET_LOADING', true)
			
			const userId = rootState.user.user.id
			
			// 调用云函数加载衣橱
			const result = await uniCloud.callFunction({
				name: 'getWardrobe',
				data: { userId }
			})
			
			if (result.result && result.result.success) {
				const { items, stats } = result.result.data
				commit('SET_ITEMS', items || [])
				commit('SET_STATS', stats || {})
				return { success: true }
			} else {
				throw new Error(result.result?.message || '加载失败')
			}
		} catch (error) {
			console.error('加载衣橱失败:', error)
			
			// 尝试从本地恢复
			try {
				const localItems = uni.getStorageSync('wardrobeItems')
				if (localItems) {
					commit('SET_ITEMS', localItems)
				}
			} catch (e) {
				console.error('恢复本地衣橱失败:', e)
			}
			
			return { success: false, message: error.message }
		} finally {
			commit('SET_LOADING', false)
		}
	},
	
	/**
	 * 添加衣橱单品
	 */
	async addItem({ commit, rootState }, itemData) {
		try {
			const userId = rootState.user.user.id
			
			// 调用云函数保存
			const result = await uniCloud.callFunction({
				name: 'addWardrobeItem',
				data: {
					userId,
					...itemData
				}
			})
			
			if (result.result && result.result.success) {
				const item = result.result.data
				commit('ADD_ITEM', item)
				return { success: true, item }
			} else {
				throw new Error(result.result?.message || '添加失败')
			}
		} catch (error) {
			console.error('添加衣橱单品失败:', error)
			
			// 本地先添加
			commit('ADD_ITEM', itemData)
			
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 更新衣橱单品
	 */
	async updateItem({ commit, rootState }, { itemId, updates }) {
		try {
			const userId = rootState.user.user.id
			
			// 调用云函数更新
			const result = await uniCloud.callFunction({
				name: 'updateWardrobeItem',
				data: {
					userId,
					itemId,
					updates
				}
			})
			
			if (result.result && result.result.success) {
				commit('UPDATE_ITEM', { itemId, updates })
				return { success: true }
			} else {
				throw new Error(result.result?.message || '更新失败')
			}
		} catch (error) {
			console.error('更新衣橱单品失败:', error)
			
			// 本地先更新
			commit('UPDATE_ITEM', { itemId, updates })
			
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 删除衣橱单品
	 */
	async removeItem({ commit, rootState }, itemId) {
		try {
			const userId = rootState.user.user.id
			
			// 调用云函数删除
			const result = await uniCloud.callFunction({
				name: 'removeWardrobeItem',
				data: {
					userId,
					itemId
				}
			})
			
			if (result.result && result.result.success) {
				commit('REMOVE_ITEM', itemId)
				return { success: true }
			} else {
				throw new Error(result.result?.message || '删除失败')
			}
		} catch (error) {
			console.error('删除衣橱单品失败:', error)
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 记录穿着
	 */
	async recordWearing({ commit, rootState }, itemId) {
		try {
			const userId = rootState.user.user.id
			
			// 先更新本地
			commit('INCREMENT_WORN_COUNT', itemId)
			
			// 同步到云端
			await uniCloud.callFunction({
				name: 'recordWearing',
				data: {
					userId,
					itemId,
					wornAt: Date.now()
				}
			})
			
			return { success: true }
		} catch (error) {
			console.error('记录穿着失败:', error)
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 加载试穿历史
	 */
	async loadTryonHistory({ commit, rootState }) {
		try {
			const userId = rootState.user.user.id
			
			const result = await uniCloud.callFunction({
				name: 'getTryonHistory',
				data: { userId }
			})
			
			if (result.result && result.result.success) {
				commit('SET_TRYONS', result.result.data || [])
				return { success: true }
			} else {
				throw new Error(result.result?.message || '加载失败')
			}
		} catch (error) {
			console.error('加载试穿历史失败:', error)
			
			// 尝试从本地恢复
			try {
				const localTryons = uni.getStorageSync('tryonHistory')
				if (localTryons) {
					commit('SET_TRYONS', localTryons)
				}
			} catch (e) {
				console.error('恢复本地试穿历史失败:', e)
			}
			
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 添加试穿记录
	 */
	async addTryon({ commit, rootState }, tryonData) {
		try {
			const userId = rootState.user.user.id
			
			// 调用云函数保存
			const result = await uniCloud.callFunction({
				name: 'addTryonRecord',
				data: {
					userId,
					...tryonData
				}
			})
			
			if (result.result && result.result.success) {
				const tryon = result.result.data
				commit('ADD_TRYON', tryon)
				return { success: true, tryon }
			} else {
				throw new Error(result.result?.message || '保存失败')
			}
		} catch (error) {
			console.error('添加试穿记录失败:', error)
			
			// 本地先添加
			commit('ADD_TRYON', tryonData)
			
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 删除试穿记录
	 */
	async removeTryon({ commit, rootState }, tryonId) {
		try {
			const userId = rootState.user.user.id
			
			// 调用云函数删除
			const result = await uniCloud.callFunction({
				name: 'removeTryonRecord',
				data: {
					userId,
					tryonId
				}
			})
			
			if (result.result && result.result.success) {
				commit('REMOVE_TRYON', tryonId)
				return { success: true }
			} else {
				throw new Error(result.result?.message || '删除失败')
			}
		} catch (error) {
			console.error('删除试穿记录失败:', error)
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 计算衣橱统计数据
	 */
	async calculateStats({ commit, state, rootState }) {
		try {
			const userId = rootState.user.user.id
			
			// 调用云函数计算统计
			const result = await uniCloud.callFunction({
				name: 'calculateWardrobeStats',
				data: { userId }
			})
			
			if (result.result && result.result.success) {
				commit('SET_STATS', result.result.data)
				return { success: true, stats: result.result.data }
			} else {
				throw new Error(result.result?.message || '计算失败')
			}
		} catch (error) {
			console.error('计算统计数据失败:', error)
			
			// 本地简单计算
			const now = Date.now()
			const threeMonthsAgo = now - (90 * 24 * 60 * 60 * 1000)
			
			const recentAdded = state.items.filter(item => 
				item.addedAt && item.addedAt > threeMonthsAgo
			).length
			
			const topWorn = state.items
				.filter(item => item.wornCount > 0)
				.sort((a, b) => b.wornCount - a.wornCount)
				.slice(0, 5)
			
			const totalWornCount = state.items.reduce((sum, item) => sum + (item.wornCount || 0), 0)
			const utilizationRate = state.items.length > 0 
				? (totalWornCount / state.items.length * 100).toFixed(1)
				: 0
			
			const stats = {
				recentAdded,
				topWorn,
				utilizationRate
			}
			
			commit('SET_STATS', stats)
			
			return { success: false, message: error.message, stats }
		}
	},
	
	/**
	 * 恢复衣橱数据（从本地存储）
	 */
	restoreWardrobe({ commit }) {
		try {
			const items = uni.getStorageSync('wardrobeItems')
			const tryons = uni.getStorageSync('tryonHistory')
			
			if (items) {
				commit('SET_ITEMS', items)
			}
			
			if (tryons) {
				commit('SET_TRYONS', tryons)
			}
			
			return true
		} catch (e) {
			console.error('恢复衣橱数据失败:', e)
			return false
		}
	}
}

export default {
	namespaced: true,
	state,
	getters,
	mutations,
	actions
}
