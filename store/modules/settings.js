/**
 * 设置模块 Store
 * 管理应用设置、偏好等
 */

const state = {
	genderPref: 'unisex', // 默认性别偏好：male, female, unisex
	stylePrefs: [], // 默认风格偏好，最多3个
	defaultFilters: {
		gender: '',
		season: '',
		styles: []
	},
	language: 'zh-CN',
	notifications: true,
	autoSave: true,
	theme: 'light', // light, dark, auto
	travelMode: false, // 是否开启旅行模式
	travelPlan: null, // 当前旅行计划
	mockMode: false, // 是否启用Mock模式（用于测试）
	version: '1.0.0'
}

const getters = {
	genderPreference: state => state.genderPref,
	stylePreferences: state => state.stylePrefs,
	isTravelMode: state => state.travelMode,
	currentTravelPlan: state => state.travelPlan,
	appSettings: state => ({
		language: state.language,
		notifications: state.notifications,
		autoSave: state.autoSave,
		theme: state.theme
	}),
	isMockMode: state => state.mockMode
}

const mutations = {
	SET_GENDER_PREF(state, gender) {
		state.genderPref = gender
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存性别偏好失败:', e)
		}
	},
	
	SET_STYLE_PREFS(state, styles) {
		// 最多3个
		state.stylePrefs = styles.slice(0, 3)
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存风格偏好失败:', e)
		}
	},
	
	SET_DEFAULT_FILTERS(state, filters) {
		state.defaultFilters = { ...state.defaultFilters, ...filters }
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存默认筛选失败:', e)
		}
	},
	
	SET_LANGUAGE(state, language) {
		state.language = language
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存语言设置失败:', e)
		}
	},
	
	SET_NOTIFICATIONS(state, enabled) {
		state.notifications = enabled
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存通知设置失败:', e)
		}
	},
	
	SET_AUTO_SAVE(state, enabled) {
		state.autoSave = enabled
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存自动保存设置失败:', e)
		}
	},
	
	SET_THEME(state, theme) {
		state.theme = theme
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存主题设置失败:', e)
		}
	},
	
	SET_TRAVEL_MODE(state, enabled) {
		state.travelMode = enabled
		
		// 如果关闭旅行模式，清空旅行计划
		if (!enabled) {
			state.travelPlan = null
		}
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存旅行模式设置失败:', e)
		}
	},
	
	SET_TRAVEL_PLAN(state, plan) {
		state.travelPlan = plan
		state.travelMode = !!plan
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存旅行计划失败:', e)
		}
	},
	
	CLEAR_TRAVEL_PLAN(state) {
		state.travelPlan = null
		state.travelMode = false
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('清除旅行计划失败:', e)
		}
	},
	
	SET_MOCK_MODE(state, enabled) {
		state.mockMode = enabled
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('保存Mock模式设置失败:', e)
		}
	},
	
	UPDATE_SETTINGS(state, settings) {
		Object.assign(state, settings)
		
		// 持久化
		try {
			uni.setStorageSync('settings', state)
		} catch (e) {
			console.error('更新设置失败:', e)
		}
	}
}

const actions = {
	/**
	 * 设置性别偏好
	 */
	setGenderPref({ commit }, gender) {
		commit('SET_GENDER_PREF', gender)
	},
	
	/**
	 * 设置风格偏好
	 */
	setStylePrefs({ commit }, styles) {
		commit('SET_STYLE_PREFS', styles)
	},
	
	/**
	 * 设置默认筛选条件
	 */
	setDefaultFilters({ commit }, filters) {
		commit('SET_DEFAULT_FILTERS', filters)
	},
	
	/**
	 * 设置语言
	 */
	setLanguage({ commit }, language) {
		commit('SET_LANGUAGE', language)
	},
	
	/**
	 * 设置通知
	 */
	setNotifications({ commit }, enabled) {
		commit('SET_NOTIFICATIONS', enabled)
	},
	
	/**
	 * 设置自动保存
	 */
	setAutoSave({ commit }, enabled) {
		commit('SET_AUTO_SAVE', enabled)
	},
	
	/**
	 * 设置主题
	 */
	setTheme({ commit }, theme) {
		commit('SET_THEME', theme)
	},
	
	/**
	 * 开启/关闭旅行模式
	 */
	setTravelMode({ commit }, enabled) {
		commit('SET_TRAVEL_MODE', enabled)
	},
	
	/**
	 * 生成旅行计划
	 */
	async generateTravelPlan({ commit, rootState }, params) {
		try {
			const userId = rootState.user.user.id
			
			// 调用云函数生成旅行计划
			const result = await uniCloud.callFunction({
				name: 'generateTravelPlan',
				data: {
					userId,
					...params
				}
			})
			
			if (result.result && result.result.success) {
				const plan = result.result.data
				commit('SET_TRAVEL_PLAN', plan)
				return { success: true, plan }
			} else {
				throw new Error(result.result?.message || '生成失败')
			}
		} catch (error) {
			console.error('生成旅行计划失败:', error)
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 更新旅行计划
	 */
	async updateTravelPlan({ commit, state, rootState }, updates) {
		try {
			const userId = rootState.user.user.id
			
			// 调用云函数更新旅行计划
			const result = await uniCloud.callFunction({
				name: 'updateTravelPlan',
				data: {
					userId,
					planId: state.travelPlan.id,
					updates
				}
			})
			
			if (result.result && result.result.success) {
				const updatedPlan = {
					...state.travelPlan,
					...updates
				}
				commit('SET_TRAVEL_PLAN', updatedPlan)
				return { success: true, plan: updatedPlan }
			} else {
				throw new Error(result.result?.message || '更新失败')
			}
		} catch (error) {
			console.error('更新旅行计划失败:', error)
			
			// 本地先更新
			const updatedPlan = {
				...state.travelPlan,
				...updates
			}
			commit('SET_TRAVEL_PLAN', updatedPlan)
			
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 清除旅行计划
	 */
	async clearTravelPlan({ commit, state, rootState }) {
		try {
			const userId = rootState.user.user.id
			
			if (state.travelPlan && state.travelPlan.id) {
				// 调用云函数删除旅行计划
				await uniCloud.callFunction({
					name: 'deleteTravelPlan',
					data: {
						userId,
						planId: state.travelPlan.id
					}
				})
			}
			
			commit('CLEAR_TRAVEL_PLAN')
			return { success: true }
		} catch (error) {
			console.error('清除旅行计划失败:', error)
			
			// 本地清除
			commit('CLEAR_TRAVEL_PLAN')
			
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 设置Mock模式
	 */
	setMockMode({ commit }, enabled) {
		commit('SET_MOCK_MODE', enabled)
		
		uni.showToast({
			title: enabled ? 'Mock模式已开启' : 'Mock模式已关闭',
			icon: 'none'
		})
	},
	
	/**
	 * 批量更新设置
	 */
	updateSettings({ commit }, settings) {
		commit('UPDATE_SETTINGS', settings)
	},
	
	/**
	 * 恢复设置（从本地存储）
	 */
	restoreSettings({ commit }) {
		try {
			const settings = uni.getStorageSync('settings')
			if (settings) {
				commit('UPDATE_SETTINGS', settings)
				return true
			}
			return false
		} catch (e) {
			console.error('恢复设置失败:', e)
			return false
		}
	},
	
	/**
	 * 重置所有设置
	 */
	resetAllSettings({ commit }) {
		commit('UPDATE_SETTINGS', {
			genderPref: 'unisex',
			stylePrefs: [],
			defaultFilters: {
				gender: '',
				season: '',
				styles: []
			},
			language: 'zh-CN',
			notifications: true,
			autoSave: true,
			theme: 'light',
			travelMode: false,
			travelPlan: null,
			mockMode: false
		})
		
		uni.showToast({
			title: '设置已重置',
			icon: 'success'
		})
	}
}

export default {
	namespaced: true,
	state,
	getters,
	mutations,
	actions
}
