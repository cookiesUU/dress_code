/**
 * 简化版Store - 不依赖Vuex
 * 适用于uni-app项目快速开发
 */

// 导入各模块的状态和方法
import userModule from './modules/user-simple.js'
import outfitModule from './modules/outfit-simple.js'
import wardrobeModule from './modules/wardrobe-simple.js'
import settingsModule from './modules/settings-simple.js'

// 创建简单的响应式Store
const store = {
	// 状态
	state: {
		user: userModule.state,
		outfit: outfitModule.state,
		wardrobe: wardrobeModule.state,
		settings: settingsModule.state
	},
	
	// 方法
	dispatch(action, payload) {
		const [moduleName, actionName] = action.split('/')
		
		if (moduleName === 'user' && userModule.actions[actionName]) {
			return userModule.actions[actionName](this.state.user, payload)
		}
		if (moduleName === 'outfit' && outfitModule.actions[actionName]) {
			return outfitModule.actions[actionName](this.state.outfit, payload)
		}
		if (moduleName === 'wardrobe' && wardrobeModule.actions[actionName]) {
			return wardrobeModule.actions[actionName](this.state.wardrobe, payload)
		}
		if (moduleName === 'settings' && settingsModule.actions[actionName]) {
			return settingsModule.actions[actionName](this.state.settings, payload)
		}
		
		console.warn(`Action ${action} not found`)
		return Promise.resolve()
	}
}

export default store
