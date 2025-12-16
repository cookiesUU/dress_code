<script>
	export default {
		onLaunch: function() {
			console.log('App Launch - DressCode小程序')
			
			// 初始化云开发环境
			if (wx && wx.cloud) {
				wx.cloud.init({
					env: 'dresscode-prod-8gqnvljx8c294b92',
					traceUser: true
				})
				console.log('云开发初始化完成，环境ID:', 'dresscode-prod-8gqnvljx8c294b92')
			}
			
			// 启用Mock模式（开发测试用）
			// 部署到生产环境时请改为 false
			this.$api.setMockMode(true)
			
			// 初始化应用数据
			this.initApp()
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		methods: {
			initApp() {
				// 从本地存储恢复用户数据
				try {
					// 恢复用户登录状态
					this.$store.dispatch('user/restoreLoginState')
					
					// 恢复设置
					this.$store.dispatch('settings/restoreSettings')
					
					// 恢复收藏列表
					this.$store.dispatch('outfit/restoreFavorites')
					
					// 恢复衣橱数据
					this.$store.dispatch('wardrobe/restoreWardrobe')
					
					console.log('应用初始化完成')
				} catch (e) {
					console.error('初始化数据失败:', e)
				}
			}
		}
	}
</script>

<style lang="scss">
	/* 每个页面公共css */
	@import './uni.scss';
	
	page {
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
	}
	
	/* 全局按钮样式重置 */
	button {
		border: none;
		outline: none;
	}
	
	button::after {
		border: none;
	}
</style>
