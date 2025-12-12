<template>
	<view class="login-container">
		<view class="login-box">
			<!-- Logo -->
			<view class="logo-section">
				<text class="logo">👗</text>
				<text class="app-name">DressCode</text>
				<text class="app-desc">AI智能穿搭推荐</text>
			</view>
			
			<!-- 昵称输入（可选） -->
			<view class="input-group">
				<input 
					class="input" 
					v-model="nickname" 
					placeholder="请输入昵称（可选）"
					placeholder-class="placeholder"
					maxlength="20"
				/>
			</view>
			
			<!-- 微信登录按钮 -->
			<button 
				class="wechat-login-btn" 
				@click="handleWeChatLogin"
				:loading="loading"
				:disabled="loading"
			>
				<text v-if="!loading">微信登录</text>
				<text v-else>登录中...</text>
			</button>
			
			<!-- 匿名登录链接 -->
			<view class="anonymous-login" @click="handleAnonymousLogin">
				<text class="anonymous-text">匿名登录</text>
			</view>
		</view>
		
		<!-- 环境提示 -->
		<!-- #ifdef H5 -->
		<view class="env-tips">
			<text class="env-text">💡 H5环境下推荐使用"匿名登录"快速体验</text>
		</view>
		<!-- #endif -->
		
		<!-- 系统诊断入口 -->
		<view class="debug-entry" @click="goToTest">
			<text class="debug-text">🔧 系统诊断</text>
		</view>
		
		<!-- 底部提示 -->
		<view class="bottom-tips">
			<text class="tips-text">登录即代表同意</text>
			<text class="tips-link">《用户协议》</text>
			<text class="tips-text">和</text>
			<text class="tips-link">《隐私政策》</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			nickname: '',
			loading: false
		}
	},
	
	mounted() {
		// 调试：检查 $store 是否存在
		console.log('=== Login Page Mounted ===')
		console.log('this.$store:', this.$store)
		console.log('this.$api:', this.$api)
		
		if (!this.$store) {
			console.error('❌ $store 未注入！')
			uni.showModal({
				title: '系统错误',
				content: 'Store未初始化，请点击"系统诊断"查看详情',
				showCancel: false
			})
		} else {
			console.log('✅ $store 已注入')
			console.log('Store.state:', this.$store.state)
		}
	},
	methods: {
		/**
		 * 微信登录
		 */
		async handleWeChatLogin() {
			if (this.loading) return
			
			this.loading = true
			
			// 保存this引用，避免在回调中丢失
			const that = this
			
			try {
				// 检查运行环境
				// #ifdef H5
				// H5环境下提示或使用Mock登录
				uni.showModal({
					title: '提示',
					content: 'H5环境暂不支持微信登录，将使用Mock模式登录',
					showCancel: false,
					success: async () => {
						// 使用Mock登录（模拟微信登录）
						const result = await that.$store.dispatch('user/loginWithWeChat', {
							code: 'mock_code_' + Date.now(),
							nickname: that.nickname || '微信用户'
						})
						
						if (result.success) {
							uni.showToast({
								title: '登录成功',
								icon: 'success',
								duration: 1500
							})
							
							setTimeout(() => {
								uni.switchTab({
									url: '/pages/home/home'
								})
							}, 1500)
						}
					}
				})
				that.loading = false
				return
				// #endif
				
				// #ifdef MP-WEIXIN
				// 微信小程序环境 - 使用真实微信登录
				uni.login({
					provider: 'weixin',
					success: async (loginRes) => {
						if (loginRes.code) {
							// 调用登录接口
							const result = await that.$store.dispatch('user/loginWithWeChat', {
								code: loginRes.code,
								nickname: that.nickname
							})
							
							if (result.success) {
								uni.showToast({
									title: '登录成功',
									icon: 'success',
									duration: 1500
								})
								
								setTimeout(() => {
									uni.switchTab({
										url: '/pages/home/home'
									})
								}, 1500)
							} else {
								uni.showToast({
									title: result.message || '登录失败',
									icon: 'none'
								})
							}
							that.loading = false
						} else {
							uni.showToast({
								title: '获取登录凭证失败',
								icon: 'none'
							})
							that.loading = false
						}
					},
					fail: (error) => {
						uni.showToast({
							title: error.errMsg || '微信登录失败',
							icon: 'none'
						})
						that.loading = false
					}
				})
				// #endif
				
				// #ifndef H5 || MP-WEIXIN
				// 其他平台 - 提示不支持
				uni.showModal({
					title: '提示',
					content: '当前平台暂不支持微信登录，请使用匿名登录',
					showCancel: false
				})
				that.loading = false
				// #endif
				
			} catch (error) {
				console.error('微信登录失败:', error)
				uni.showToast({
					title: error.message || '登录失败',
					icon: 'none',
					duration: 2000
				})
				that.loading = false
			}
		},
		
		/**
		 * 匿名登录
		 */
		async handleAnonymousLogin() {
			if (this.loading) return
			
			this.loading = true
			
			// 保存this引用
			const that = this
			
			try {
				// 确保$store存在
				if (!that.$store) {
					console.error('Store未初始化')
					throw new Error('系统初始化失败，请刷新页面重试')
				}
				
				const result = await that.$store.dispatch('user/loginAnonymously')
				
				if (result.success) {
					uni.showToast({
						title: '登录成功',
						icon: 'success',
						duration: 1500
					})
					
					setTimeout(() => {
						uni.switchTab({
							url: '/pages/home/home'
						})
					}, 1500)
				} else {
					throw new Error(result.message || '登录失败')
				}
				
			} catch (error) {
				console.error('匿名登录失败:', error)
				uni.showToast({
					title: error.message || '登录失败',
					icon: 'none',
					duration: 2000
				})
			} finally {
				that.loading = false
			}
		},
		
		/**
		 * 跳转到测试页面
		 */
		goToTest() {
			uni.navigateTo({
				url: '/pages/test/test'
			})
		}
	},
	
	onLoad() {
		// 检查是否已登录
		if (this.$store && this.$store.state && this.$store.state.user) {
			const isLoggedIn = this.$store.state.user.isLoggedIn
			if (isLoggedIn) {
				// 已登录，直接跳转到首页
				uni.switchTab({
					url: '/pages/home/home'
				})
			}
		}
	}
}
</script>

<style scoped>
.login-container {
	min-height: 100vh;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 40rpx;
	position: relative;
}

.login-box {
	width: 100%;
	max-width: 600rpx;
	background: white;
	border-radius: 30rpx;
	padding: 80rpx 50rpx 60rpx;
	box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.2);
	text-align: center;
}

.logo-section {
	margin-bottom: 60rpx;
}

.logo {
	font-size: 120rpx;
	display: block;
	margin-bottom: 20rpx;
}

.app-name {
	font-size: 52rpx;
	font-weight: bold;
	color: #333;
	display: block;
	margin-bottom: 16rpx;
}

.app-desc {
	font-size: 26rpx;
	color: #999;
	display: block;
}

.input-group {
	margin-bottom: 30rpx;
}

.input {
	width: 100%;
	height: 90rpx;
	border: 2rpx solid #e0e0e0;
	border-radius: 15rpx;
	padding: 0 30rpx;
	font-size: 28rpx;
	box-sizing: border-box;
	transition: border-color 0.3s;
}

.input:focus {
	border-color: #667eea;
}

.placeholder {
	color: #999;
}

.wechat-login-btn {
	width: 100%;
	height: 96rpx;
	background: #1AAD19;
	color: white;
	border: none;
	border-radius: 15rpx;
	font-size: 32rpx;
	margin-top: 40rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 8rpx 20rpx rgba(26, 173, 25, 0.3);
}

.wechat-login-btn[disabled] {
	opacity: 0.6;
}

.anonymous-login {
	margin-top: 40rpx;
	padding: 20rpx;
}

.anonymous-text {
	font-size: 28rpx;
	color: #667eea;
	text-decoration: underline;
}

.env-tips {
	margin-top: 20rpx;
	padding: 20rpx 30rpx;
	background: rgba(255, 255, 255, 0.9);
	border-radius: 15rpx;
	max-width: 600rpx;
}

.env-text {
	font-size: 24rpx;
	color: #667eea;
	line-height: 1.5;
}

.debug-entry {
	margin-top: 20rpx;
	padding: 20rpx;
	text-align: center;
}

.debug-text {
	font-size: 26rpx;
	color: rgba(255, 255, 255, 0.7);
	text-decoration: underline;
}

.bottom-tips {
	position: absolute;
	bottom: 60rpx;
	left: 50%;
	transform: translateX(-50%);
	text-align: center;
	width: 80%;
}

.tips-text {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.8);
}

.tips-link {
	font-size: 24rpx;
	color: white;
	text-decoration: underline;
	margin: 0 4rpx;
}
</style>
