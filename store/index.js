/**
 * 简化版Store（不依赖Vuex）
 * 使用Vue的响应式特性实现状态管理
 * 
 * 注意：如果需要完整的Vuex功能，请先安装：
 * npm install vuex@3
 */

// 导入所有模块（静态导入，避免小程序环境的require问题）
import userModule from './modules/user.js'
import outfitModule from './modules/outfit.js'
import wardrobeModule from './modules/wardrobe.js'
import settingsModule from './modules/settings.js'

// 用户状态
const userState = {
	user: {
		id: '',
		openid: '',
		nickname: '',
		avatar: '',
		gender: '',
		stylePrefs: [],
		zodiacColor: '',
		bodyType: '',
		skinTone: ''
	},
	isLoggedIn: false,
	loginTime: 0
}

// 穿搭状态
const outfitState = {
	outfits: [],
	filters: {
		gender: '',
		season: '',
		scenes: [],
		styles: [],
		priceRange: []
	},
	query: '',
	favorites: [],
	currentPage: 1,
	pageSize: 20,
	total: 0,
	loading: false,
	hasMore: true
}

// 衣橱状态
const wardrobeState = {
	items: [],
	tryons: [],
	stats: {
		totalItems: 0,
		recentAdded: 0,
		utilizationRate: 0,
		topWorn: [],
		avgPricePerWear: 0,
		pendingItems: []
	},
	loading: false
}

// 设置状态
const settingsState = {
	genderPref: 'unisex',
	stylePrefs: [],
	defaultFilters: {},
	language: 'zh-CN',
	notifications: true,
	autoSave: true,
	theme: 'light',
	travelMode: false,
	travelPlan: null,
	mockMode: false,
	version: '1.0.0'
}

// 创建Store对象
const store = {
	state: {
		user: userState,
		outfit: outfitState,
		wardrobe: wardrobeState,
		settings: settingsState
	},
	
	// 异步操作方法
	async dispatch(action, payload) {
		const [moduleName, actionName] = action.split('/')
		
		// 使用静态导入的模块
		try {
			let module
			if (moduleName === 'user') {
				module = userModule
			} else if (moduleName === 'outfit') {
				module = outfitModule
			} else if (moduleName === 'wardrobe') {
				module = wardrobeModule
			} else if (moduleName === 'settings') {
				module = settingsModule
			}
			
			if (module && module.actions && module.actions[actionName]) {
				// 创建上下文对象
				const context = {
					state: this.state[moduleName],
					rootState: this.state,
					commit: (mutation, data) => {
						this.commit(`${moduleName}/${mutation}`, data)
					},
					dispatch: (act, data) => {
						return this.dispatch(act, data)
					}
				}
				return await module.actions[actionName](context, payload)
			}
		} catch (error) {
			console.error(`Action ${action} error:`, error)
		}
		
		return { success: false, message: 'Action not found' }
	},
	
	// 同步修改状态
	commit(mutation, payload) {
		const [moduleName, mutationName] = mutation.split('/')
		
		try {
			let module
			if (moduleName === 'user') {
				module = userModule
			} else if (moduleName === 'outfit') {
				module = outfitModule
			} else if (moduleName === 'wardrobe') {
				module = wardrobeModule
			} else if (moduleName === 'settings') {
				module = settingsModule
			}
			
			if (module && module.mutations && module.mutations[mutationName]) {
				module.mutations[mutationName](this.state[moduleName], payload)
			}
		} catch (error) {
			console.error(`Mutation ${mutation} error:`, error)
		}
	}
}

export default store
