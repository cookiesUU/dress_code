/**
 * 穿搭模块 Store
 * 管理穿搭列表、筛选条件、收藏等
 */

const state = {
	outfits: [], // 穿搭列表
	filters: {
		gender: '', // 性别筛选
		season: '', // 季节筛选
		scenes: [], // 场合筛选，最多2个
		styles: [], // 风格筛选，最多3个
		priceRange: [] // 价格区间 [min, max]
	},
	query: '', // 搜索关键词
	favorites: [], // 收藏的穿搭ID列表
	currentPage: 1,
	pageSize: 20,
	total: 0,
	loading: false,
	hasMore: true
}

const getters = {
	outfitList: state => state.outfits,
	activeFilters: state => state.filters,
	searchQuery: state => state.query,
	favoriteIds: state => state.favorites,
	isFavorite: state => outfitId => state.favorites.includes(outfitId),
	filteredOutfits: state => {
		let result = state.outfits
		
		// 应用筛选条件
		if (state.filters.gender) {
			result = result.filter(outfit => 
				outfit.gender === state.filters.gender || outfit.gender === 'unisex'
			)
		}
		
		if (state.filters.season) {
			result = result.filter(outfit => 
				outfit.season === state.filters.season || outfit.season === 'all-season'
			)
		}
		
		if (state.filters.scenes.length > 0) {
			result = result.filter(outfit => 
				outfit.scenes && outfit.scenes.some(scene => state.filters.scenes.includes(scene))
			)
		}
		
		if (state.filters.styles.length > 0) {
			result = result.filter(outfit => 
				outfit.styles && outfit.styles.some(style => state.filters.styles.includes(style))
			)
		}
		
		if (state.filters.priceRange.length === 2) {
			const [min, max] = state.filters.priceRange
			result = result.filter(outfit => {
				const price = outfit.price || 0
				return (!min || price >= min) && (!max || price <= max)
			})
		}
		
		// 应用搜索
		if (state.query) {
			const query = state.query.toLowerCase()
			result = result.filter(outfit => {
				const titleMatch = outfit.title && outfit.title.toLowerCase().includes(query)
				const tagsMatch = outfit.tags && outfit.tags.some(tag => tag.toLowerCase().includes(query))
				return titleMatch || tagsMatch
			})
		}
		
		return result
	}
}

const mutations = {
	SET_OUTFITS(state, outfits) {
		state.outfits = outfits
	},
	
	APPEND_OUTFITS(state, outfits) {
		state.outfits = [...state.outfits, ...outfits]
	},
	
	SET_FILTERS(state, filters) {
		state.filters = { ...state.filters, ...filters }
	},
	
	RESET_FILTERS(state) {
		state.filters = {
			gender: '',
			season: '',
			scenes: [],
			styles: [],
			priceRange: []
		}
	},
	
	SET_QUERY(state, query) {
		state.query = query
	},
	
	SET_FAVORITES(state, favorites) {
		state.favorites = favorites
		
		// 持久化到本地存储
		try {
			uni.setStorageSync('favorites', favorites)
		} catch (e) {
			console.error('保存收藏失败:', e)
		}
	},
	
	ADD_FAVORITE(state, outfitId) {
		if (!state.favorites.includes(outfitId)) {
			state.favorites.push(outfitId)
			
			// 持久化
			try {
				uni.setStorageSync('favorites', state.favorites)
			} catch (e) {
				console.error('添加收藏失败:', e)
			}
		}
	},
	
	REMOVE_FAVORITE(state, outfitId) {
		const index = state.favorites.indexOf(outfitId)
		if (index > -1) {
			state.favorites.splice(index, 1)
			
			// 持久化
			try {
				uni.setStorageSync('favorites', state.favorites)
			} catch (e) {
				console.error('移除收藏失败:', e)
			}
		}
	},
	
	SET_PAGE(state, page) {
		state.currentPage = page
	},
	
	SET_TOTAL(state, total) {
		state.total = total
	},
	
	SET_LOADING(state, loading) {
		state.loading = loading
	},
	
	SET_HAS_MORE(state, hasMore) {
		state.hasMore = hasMore
	}
}

const actions = {
	/**
	 * 加载穿搭列表
	 */
	async loadOutfits({ commit, state }, { page = 1, reset = false } = {}) {
		if (state.loading) return
		
		try {
			commit('SET_LOADING', true)
			
			// 调用云函数获取穿搭列表
			const result = await uniCloud.callFunction({
				name: 'listOutfits',
				data: {
					filters: state.filters,
					query: state.query,
					page,
					pageSize: state.pageSize
				}
			})
			
			if (result.result && result.result.success) {
				const { items, total } = result.result.data
				
				if (reset || page === 1) {
					commit('SET_OUTFITS', items)
				} else {
					commit('APPEND_OUTFITS', items)
				}
				
				commit('SET_TOTAL', total)
				commit('SET_PAGE', page)
				commit('SET_HAS_MORE', items.length >= state.pageSize)
				
				return { success: true, items, total }
			} else {
				throw new Error(result.result?.message || '加载失败')
			}
		} catch (error) {
			console.error('加载穿搭列表失败:', error)
			return { success: false, message: error.message }
		} finally {
			commit('SET_LOADING', false)
		}
	},
	
	/**
	 * 加载更多
	 */
	async loadMore({ dispatch, state }) {
		if (!state.hasMore || state.loading) return
		
		const nextPage = state.currentPage + 1
		return await dispatch('loadOutfits', { page: nextPage, reset: false })
	},
	
	/**
	 * 刷新列表
	 */
	async refresh({ dispatch }) {
		return await dispatch('loadOutfits', { page: 1, reset: true })
	},
	
	/**
	 * 应用筛选条件
	 */
	async applyFilters({ commit, dispatch }, filters) {
		commit('SET_FILTERS', filters)
		return await dispatch('loadOutfits', { page: 1, reset: true })
	},
	
	/**
	 * 重置筛选条件
	 */
	async resetFilters({ commit, dispatch }) {
		commit('RESET_FILTERS')
		commit('SET_QUERY', '')
		return await dispatch('loadOutfits', { page: 1, reset: true })
	},
	
	/**
	 * 搜索穿搭
	 */
	async search({ commit, dispatch }, query) {
		commit('SET_QUERY', query)
		return await dispatch('loadOutfits', { page: 1, reset: true })
	},
	
	/**
	 * 切换收藏状态
	 */
	async toggleFavorite({ commit, state, rootState }, outfitId) {
		const userId = rootState.user.user.id
		const isFavorite = state.favorites.includes(outfitId)
		
		// 乐观更新UI
		if (isFavorite) {
			commit('REMOVE_FAVORITE', outfitId)
		} else {
			commit('ADD_FAVORITE', outfitId)
		}
		
		try {
			// 调用云函数
			const result = await uniCloud.callFunction({
				name: 'toggleFavorite',
				data: {
					userId,
					outfitId,
					action: isFavorite ? 'remove' : 'add'
				}
			})
			
			if (result.result && result.result.success) {
				return { success: true, isFavorite: !isFavorite }
			} else {
				// 失败则回退
				if (isFavorite) {
					commit('ADD_FAVORITE', outfitId)
				} else {
					commit('REMOVE_FAVORITE', outfitId)
				}
				throw new Error(result.result?.message || '操作失败')
			}
		} catch (error) {
			console.error('切换收藏失败:', error)
			
			// 回退UI
			if (isFavorite) {
				commit('ADD_FAVORITE', outfitId)
			} else {
				commit('REMOVE_FAVORITE', outfitId)
			}
			
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 加载收藏列表
	 */
	async loadFavorites({ commit, rootState }) {
		try {
			const userId = rootState.user.user.id
			
			const result = await uniCloud.callFunction({
				name: 'listFavorites',
				data: { userId }
			})
			
			if (result.result && result.result.success) {
				const favoriteIds = result.result.data.map(item => item.outfitId)
				commit('SET_FAVORITES', favoriteIds)
				return { success: true, favorites: favoriteIds }
			} else {
				throw new Error(result.result?.message || '加载失败')
			}
		} catch (error) {
			console.error('加载收藏列表失败:', error)
			
			// 尝试从本地存储恢复
			try {
				const localFavorites = uni.getStorageSync('favorites')
				if (localFavorites) {
					commit('SET_FAVORITES', localFavorites)
				}
			} catch (e) {
				console.error('恢复本地收藏失败:', e)
			}
			
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 获取单个穿搭详情
	 */
	async getOutfit({ state }, outfitId) {
		try {
			// 先从本地列表查找
			const localOutfit = state.outfits.find(outfit => outfit.id === outfitId)
			if (localOutfit) {
				return { success: true, outfit: localOutfit }
			}
			
			// 调用云函数获取
			const result = await uniCloud.callFunction({
				name: 'getOutfit',
				data: { outfitId }
			})
			
			if (result.result && result.result.success) {
				return { success: true, outfit: result.result.data }
			} else {
				throw new Error(result.result?.message || '获取失败')
			}
		} catch (error) {
			console.error('获取穿搭详情失败:', error)
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 恢复收藏列表（从本地存储）
	 */
	restoreFavorites({ commit }) {
		try {
			const favorites = uni.getStorageSync('favorites')
			if (favorites) {
				commit('SET_FAVORITES', favorites)
				return true
			}
			return false
		} catch (e) {
			console.error('恢复收藏列表失败:', e)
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
