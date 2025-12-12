<template>
	<view class="test-container">
		<view class="test-header">
			<text class="test-title">系统诊断</text>
		</view>
		
		<view class="test-section">
			<text class="section-title">1. Store 状态</text>
			<view class="test-item">
				<text class="label">Store 存在：</text>
				<text :class="['value', hasStore ? 'success' : 'error']">
					{{ hasStore ? '✅ 是' : '❌ 否' }}
				</text>
			</view>
			<view class="test-item">
				<text class="label">API 存在：</text>
				<text :class="['value', hasApi ? 'success' : 'error']">
					{{ hasApi ? '✅ 是' : '❌ 否' }}
				</text>
			</view>
		</view>
		
		<view class="test-section" v-if="hasStore">
			<text class="section-title">2. Store 模块</text>
			<view class="test-item">
				<text class="label">user 模块：</text>
				<text :class="['value', hasUserModule ? 'success' : 'error']">
					{{ hasUserModule ? '✅ 存在' : '❌ 不存在' }}
				</text>
			</view>
			<view class="test-item">
				<text class="label">outfit 模块：</text>
				<text :class="['value', hasOutfitModule ? 'success' : 'error']">
					{{ hasOutfitModule ? '✅ 存在' : '❌ 不存在' }}
				</text>
			</view>
		</view>
		
		<view class="test-section">
			<text class="section-title">3. 功能测试</text>
			<button class="test-btn" @click="testAnonymousLogin">测试匿名登录</button>
			<button class="test-btn" @click="testStoreDispatch">测试 Store Dispatch</button>
			<button class="test-btn" @click="testApiCall">测试 API 调用</button>
		</view>
		
		<view class="test-section">
			<text class="section-title">4. 测试结果</text>
			<scroll-view class="result-box" scroll-y>
				<text class="result-text">{{ testResult }}</text>
			</scroll-view>
		</view>
		
		<view class="test-section">
			<button class="back-btn" @click="goBack">返回登录</button>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			hasStore: false,
			hasApi: false,
			hasUserModule: false,
			hasOutfitModule: false,
			testResult: '等待测试...\n'
		}
	},
	
	onLoad() {
		this.checkSystem()
	},
	
	methods: {
		checkSystem() {
			// 检查Store
			this.hasStore = !!this.$store
			this.hasApi = !!this.$api
			
			if (this.hasStore) {
				this.hasUserModule = !!(this.$store.state && this.$store.state.user)
				this.hasOutfitModule = !!(this.$store.state && this.$store.state.outfit)
			}
			
			this.appendResult('=== 系统检查完成 ===')
			this.appendResult(`Store: ${this.hasStore ? '✅' : '❌'}`)
			this.appendResult(`API: ${this.hasApi ? '✅' : '❌'}`)
			if (this.hasStore) {
				this.appendResult(`User模块: ${this.hasUserModule ? '✅' : '❌'}`)
				this.appendResult(`Outfit模块: ${this.hasOutfitModule ? '✅' : '❌'}`)
			}
		},
		
		async testAnonymousLogin() {
			this.appendResult('\n=== 测试匿名登录 ===')
			
			try {
				if (!this.$store) {
					throw new Error('Store 未初始化')
				}
				
				this.appendResult('调用 loginAnonymously...')
				const result = await this.$store.dispatch('user/loginAnonymously')
				
				this.appendResult(`结果: ${JSON.stringify(result, null, 2)}`)
				
				if (result.success) {
					this.appendResult('✅ 登录成功')
					this.appendResult(`用户ID: ${result.user.id}`)
				} else {
					this.appendResult('❌ 登录失败')
				}
			} catch (error) {
				this.appendResult(`❌ 错误: ${error.message}`)
				console.error('测试登录失败:', error)
			}
		},
		
		async testStoreDispatch() {
			this.appendResult('\n=== 测试 Store Dispatch ===')
			
			try {
				if (!this.$store) {
					throw new Error('Store 未初始化')
				}
				
				this.appendResult('测试 dispatch 方法...')
				this.appendResult(`Store.dispatch 类型: ${typeof this.$store.dispatch}`)
				this.appendResult('✅ dispatch 方法存在')
				
				// 查看store state
				this.appendResult('\nStore State:')
				this.appendResult(JSON.stringify(this.$store.state, null, 2))
			} catch (error) {
				this.appendResult(`❌ 错误: ${error.message}`)
				console.error('测试dispatch失败:', error)
			}
		},
		
		async testApiCall() {
			this.appendResult('\n=== 测试 API 调用 ===')
			
			try {
				if (!this.$api) {
					throw new Error('API 未初始化')
				}
				
				this.appendResult('调用 API.listOutfits...')
				const result = await this.$api.listOutfits({ page: 1 })
				
				this.appendResult(`结果: ${JSON.stringify(result, null, 2)}`)
				
				if (result.success) {
					this.appendResult('✅ API 调用成功')
					this.appendResult(`返回 ${result.data.items.length} 条数据`)
				}
			} catch (error) {
				this.appendResult(`❌ 错误: ${error.message}`)
				console.error('测试API失败:', error)
			}
		},
		
		appendResult(text) {
			this.testResult += text + '\n'
		},
		
		goBack() {
			uni.navigateBack()
		}
	}
}
</script>

<style scoped>
.test-container {
	padding: 20rpx;
	background: #f5f5f5;
	min-height: 100vh;
}

.test-header {
	background: white;
	padding: 30rpx;
	border-radius: 10rpx;
	margin-bottom: 20rpx;
}

.test-title {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
}

.test-section {
	background: white;
	padding: 30rpx;
	border-radius: 10rpx;
	margin-bottom: 20rpx;
}

.section-title {
	font-size: 30rpx;
	font-weight: bold;
	color: #333;
	display: block;
	margin-bottom: 20rpx;
}

.test-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 15rpx 0;
	border-bottom: 1rpx solid #f0f0f0;
}

.test-item:last-child {
	border-bottom: none;
}

.label {
	font-size: 28rpx;
	color: #666;
}

.value {
	font-size: 28rpx;
	font-weight: bold;
}

.value.success {
	color: #52c41a;
}

.value.error {
	color: #f5222d;
}

.test-btn {
	width: 100%;
	height: 80rpx;
	background: #667eea;
	color: white;
	border: none;
	border-radius: 10rpx;
	font-size: 28rpx;
	margin-bottom: 20rpx;
}

.back-btn {
	width: 100%;
	height: 80rpx;
	background: #52c41a;
	color: white;
	border: none;
	border-radius: 10rpx;
	font-size: 28rpx;
}

.result-box {
	height: 400rpx;
	background: #f9f9f9;
	padding: 20rpx;
	border-radius: 10rpx;
	border: 1rpx solid #e0e0e0;
}

.result-text {
	font-size: 24rpx;
	font-family: monospace;
	color: #333;
	line-height: 1.8;
	white-space: pre-wrap;
	word-break: break-all;
}
</style>
