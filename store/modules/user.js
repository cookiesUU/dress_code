/**
 * 用户模块 Store
 * 管理用户信息、登录状态、用户偏好等
 */

const state = {
	user: {
		id: '',
		openid: '',
		nickname: '',
		avatar: '',
		gender: '', // 'male', 'female', 'unisex'
		stylePrefs: [], // 用户风格偏好，最多3个
		zodiacColor: '', // 星座幸运色
		bodyType: '', // 身材类型：pear, apple, hourglass, rectangle, inverted_triangle
		skinTone: '', // 肤色类型
		bodyData: {
			height: 0,
			weight: 0,
			shoulder: 0,
			chest: 0,
			waist: 0,
			hips: 0
		},
		star: '', // 星座
		birthday: '',
		city: '',
		occupation: '', // 职业类型
		budget: '', // 季度服装预算
		mainScenes: [] // 主要穿搭场合
	},
	isLoggedIn: false,
	loginTime: 0
}

const getters = {
	userId: state => state.user.id,
	userInfo: state => state.user,
	isLoggedIn: state => state.isLoggedIn,
	userStylePrefs: state => state.user.stylePrefs || [],
	userGender: state => state.user.gender || 'unisex'
}

const mutations = {
	SET_USER(state, userData) {
		state.user = { ...state.user, ...userData }
		state.isLoggedIn = true
		state.loginTime = Date.now()
		
		// 持久化到本地存储
		try {
			uni.setStorageSync('userInfo', state.user)
			uni.setStorageSync('isLoggedIn', true)
		} catch (e) {
			console.error('保存用户信息失败:', e)
		}
	},
	
	UPDATE_PROFILE(state, profileData) {
		state.user = { ...state.user, ...profileData }
		
		// 更新本地存储
		try {
			uni.setStorageSync('userInfo', state.user)
		} catch (e) {
			console.error('更新用户信息失败:', e)
		}
	},
	
	SET_STYLE_PREFS(state, prefs) {
		// 最多保存3个风格偏好
		state.user.stylePrefs = prefs.slice(0, 3)
		
		// 更新本地存储
		try {
			uni.setStorageSync('userInfo', state.user)
		} catch (e) {
			console.error('保存风格偏好失败:', e)
		}
	},
	
	LOGOUT(state) {
		state.user = {
			id: '',
			openid: '',
			nickname: '',
			avatar: '',
			gender: '',
			stylePrefs: [],
			zodiacColor: '',
			bodyType: '',
			skinTone: '',
			bodyData: {},
			star: '',
			birthday: '',
			city: '',
			occupation: '',
			budget: '',
			mainScenes: []
		}
		state.isLoggedIn = false
		state.loginTime = 0
		
		// 清除本地存储
		try {
			uni.removeStorageSync('userInfo')
			uni.removeStorageSync('isLoggedIn')
		} catch (e) {
			console.error('清除用户信息失败:', e)
		}
	},
	
	SET_BODY_DATA(state, bodyData) {
		state.user.bodyData = { ...state.user.bodyData, ...bodyData }
		state.user.bodyType = bodyData.bodyType || state.user.bodyType
		
		// 更新本地存储
		try {
			uni.setStorageSync('userInfo', state.user)
		} catch (e) {
			console.error('保存身体数据失败:', e)
		}
	},
	
	SET_SKIN_TONE(state, skinTone) {
		state.user.skinTone = skinTone
		
		// 更新本地存储
		try {
			uni.setStorageSync('userInfo', state.user)
		} catch (e) {
			console.error('保存肤色数据失败:', e)
		}
	}
}

const actions = {
	/**
	 * 微信登录
	 */
	async loginWithWeChat({ commit }, { code, nickname }) {
		try {
			// 调用云函数进行登录
			const result = await uniCloud.callFunction({
				name: 'authLogin',
				data: {
					code,
					nickname
				}
			})
			
			if (result.result && result.result.success) {
				const userData = result.result.data
				commit('SET_USER', userData)
				return { success: true, user: userData }
			} else {
				throw new Error(result.result?.message || '登录失败')
			}
		} catch (error) {
			console.error('登录失败:', error)
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 匿名登录
	 */
	async loginAnonymously({ commit }) {
		try {
			const anonymousUser = {
				id: 'anonymous_' + Date.now(),
				nickname: '游客',
				avatar: '/static/avatar-default.png',
				gender: 'unisex',
				stylePrefs: []
			}
			
			commit('SET_USER', anonymousUser)
			return { success: true, user: anonymousUser }
		} catch (error) {
			console.error('匿名登录失败:', error)
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 退出登录
	 */
	logout({ commit }) {
		commit('LOGOUT')
		
		// 跳转到登录页
		uni.reLaunch({
			url: '/pages/login/login'
		})
	},
	
	/**
	 * 更新用户资料
	 */
	async updateProfile({ commit, state }, profileData) {
		try {
			// 调用云函数更新用户资料
			const result = await uniCloud.callFunction({
				name: 'updateUserProfile',
				data: {
					userId: state.user.id,
					...profileData
				}
			})
			
			if (result.result && result.result.success) {
				commit('UPDATE_PROFILE', profileData)
				return { success: true }
			} else {
				throw new Error(result.result?.message || '更新失败')
			}
		} catch (error) {
			console.error('更新用户资料失败:', error)
			// 即使云端更新失败，也在本地更新
			commit('UPDATE_PROFILE', profileData)
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 设置风格偏好
	 */
	async setStylePrefs({ commit, state }, prefs) {
		commit('SET_STYLE_PREFS', prefs)
		
		// 同步到云端
		try {
			await uniCloud.callFunction({
				name: 'updateUserProfile',
				data: {
					userId: state.user.id,
					stylePrefs: prefs
				}
			})
		} catch (error) {
			console.error('同步风格偏好失败:', error)
		}
	},
	
	/**
	 * 分析身材和肤色
	 */
	async analyzeBodyAndSkin({ commit, state }, { bodyImage, faceImage }) {
		try {
			const result = await uniCloud.callFunction({
				name: 'analyzeBodyAndSkin',
				data: {
					userId: state.user.id,
					bodyImage,
					faceImage
				}
			})
			
			if (result.result && result.result.success) {
				const { bodyData, skinTone } = result.result.data
				
				if (bodyData) {
					commit('SET_BODY_DATA', bodyData)
				}
				
				if (skinTone) {
					commit('SET_SKIN_TONE', skinTone)
				}
				
				return { success: true, data: result.result.data }
			} else {
				throw new Error(result.result?.message || '分析失败')
			}
		} catch (error) {
			console.error('身材肤色分析失败:', error)
			return { success: false, message: error.message }
		}
	},
	
	/**
	 * 恢复登录状态（从本地存储）
	 */
	restoreLoginState({ commit }) {
		try {
			const userInfo = uni.getStorageSync('userInfo')
			const isLoggedIn = uni.getStorageSync('isLoggedIn')
			
			if (userInfo && isLoggedIn) {
				commit('SET_USER', userInfo)
				return true
			}
			return false
		} catch (e) {
			console.error('恢复登录状态失败:', e)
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
