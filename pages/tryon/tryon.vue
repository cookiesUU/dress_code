<template>
	<view class="container">
		<view class="header">
			<text class="title">虚拟试衣</text>
		</view>
		
		<view class="content">
			<view class="upload-section">
				<view class="upload-card" @click="selectUserPhoto">
					<text class="upload-icon">👤</text>
					<text class="upload-text">上传人物照片</text>
					<image v-if="userPhoto" :src="userPhoto" class="preview-image" mode="aspectFit"></image>
				</view>
				
				<text class="divider">+</text>
				
				<view class="upload-card" @click="selectClothPhoto">
					<text class="upload-icon">👔</text>
					<text class="upload-text">选择服装</text>
					<image v-if="clothPhoto" :src="clothPhoto" class="preview-image" mode="aspectFit"></image>
				</view>
			</view>
			
			<button class="try-btn" @click="handleTryOn" :disabled="!canTryOn">
				{{ canTryOn ? '开始试衣' : '请上传照片' }}
			</button>
			
			<view v-if="resultImage" class="result-section">
				<text class="result-title">试衣效果</text>
				<image :src="resultImage" class="result-image" mode="aspectFit"></image>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			userPhoto: '',
			clothPhoto: '',
			resultImage: ''
		}
	},
	computed: {
		canTryOn() {
			return this.userPhoto && this.clothPhoto
		}
	},
	methods: {
		selectUserPhoto() {
			uni.chooseImage({
				count: 1,
				success: (res) => {
					this.userPhoto = res.tempFilePaths[0]
				}
			})
		},
		selectClothPhoto() {
			uni.chooseImage({
				count: 1,
				success: (res) => {
					this.clothPhoto = res.tempFilePaths[0]
				}
			})
		},
		handleTryOn() {
			if (!this.canTryOn) return
			
			uni.showLoading({
				title: 'AI 处理中...'
			})
			
			// Mock AI processing
			setTimeout(() => {
				uni.hideLoading()
				this.resultImage = this.userPhoto // Mock result
				uni.showToast({
					title: '试衣完成',
					icon: 'success'
				})
			}, 2000)
		}
	}
}
</script>

<style scoped>
.container {
	padding: 40rpx;
	min-height: 100vh;
	background: #f5f5f5;
}

.header {
	text-align: center;
	margin-bottom: 40rpx;
}

.title {
	font-size: 40rpx;
	font-weight: bold;
	color: #333;
}

.content {
	background: white;
	border-radius: 20rpx;
	padding: 40rpx;
}

.upload-section {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 40rpx;
}

.upload-card {
	flex: 1;
	aspect-ratio: 1;
	border: 4rpx dashed #ddd;
	border-radius: 20rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	position: relative;
	overflow: hidden;
}

.upload-icon {
	font-size: 60rpx;
	margin-bottom: 10rpx;
}

.upload-text {
	font-size: 24rpx;
	color: #666;
}

.preview-image {
	position: absolute;
	width: 100%;
	height: 100%;
	top: 0;
	left: 0;
}

.divider {
	font-size: 48rpx;
	color: #999;
	margin: 0 20rpx;
}

.try-btn {
	width: 100%;
	height: 90rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 15rpx;
	font-size: 32rpx;
}

.try-btn[disabled] {
	background: #ccc;
}

.result-section {
	margin-top: 60rpx;
	text-align: center;
}

.result-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	display: block;
	margin-bottom: 30rpx;
}

.result-image {
	width: 100%;
	max-height: 800rpx;
	border-radius: 20rpx;
}
</style>
