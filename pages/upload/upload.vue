<template>
	<view class="container">
		<view class="header">
			<text class="title">上传照片</text>
			<text class="subtitle">选择或拍摄照片开始试衣</text>
		</view>
		
		<view class="upload-options">
			<view class="option-card" @click="chooseFromAlbum">
				<text class="option-icon">🖼️</text>
				<text class="option-title">从相册选择</text>
			</view>
			
			<view class="option-card" @click="takePhoto">
				<text class="option-icon">📷</text>
				<text class="option-title">拍照</text>
			</view>
		</view>
		
		<view v-if="selectedImages.length > 0" class="preview-section">
			<text class="section-title">已选择的照片</text>
			<view class="image-grid">
				<view 
					v-for="(img, index) in selectedImages" 
					:key="index"
					class="image-item"
				>
					<image :src="img" mode="aspectFill" class="preview-img"></image>
					<view class="delete-btn" @click="removeImage(index)">×</view>
				</view>
			</view>
			
			<button class="upload-btn" @click="uploadImages">上传并继续</button>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			selectedImages: []
		}
	},
	methods: {
		chooseFromAlbum() {
			uni.chooseImage({
				count: 9,
				sourceType: ['album'],
				success: (res) => {
					this.selectedImages = [...this.selectedImages, ...res.tempFilePaths]
				}
			})
		},
		takePhoto() {
			uni.chooseImage({
				count: 1,
				sourceType: ['camera'],
				success: (res) => {
					this.selectedImages = [...this.selectedImages, ...res.tempFilePaths]
				}
			})
		},
		removeImage(index) {
			this.selectedImages.splice(index, 1)
		},
		uploadImages() {
			uni.showLoading({
				title: '上传中...'
			})
			
			// Mock upload
			setTimeout(() => {
				uni.hideLoading()
				uni.showToast({
					title: '上传成功',
					icon: 'success'
				})
				
				setTimeout(() => {
					uni.navigateTo({
						url: '/pages/tryon/tryon'
					})
				}, 1500)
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
	margin-bottom: 60rpx;
}

.title {
	display: block;
	font-size: 40rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 10rpx;
}

.subtitle {
	display: block;
	font-size: 28rpx;
	color: #666;
}

.upload-options {
	display: flex;
	gap: 30rpx;
	margin-bottom: 60rpx;
}

.option-card {
	flex: 1;
	background: white;
	border-radius: 20rpx;
	padding: 60rpx 20rpx;
	text-align: center;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.option-icon {
	display: block;
	font-size: 80rpx;
	margin-bottom: 20rpx;
}

.option-title {
	display: block;
	font-size: 28rpx;
	color: #333;
	font-weight: bold;
}

.preview-section {
	background: white;
	border-radius: 20rpx;
	padding: 40rpx;
}

.section-title {
	display: block;
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 30rpx;
}

.image-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 20rpx;
	margin-bottom: 40rpx;
}

.image-item {
	position: relative;
	aspect-ratio: 1;
	border-radius: 10rpx;
	overflow: hidden;
}

.preview-img {
	width: 100%;
	height: 100%;
}

.delete-btn {
	position: absolute;
	top: 10rpx;
	right: 10rpx;
	width: 50rpx;
	height: 50rpx;
	background: rgba(0, 0, 0, 0.6);
	color: white;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 40rpx;
	line-height: 1;
}

.upload-btn {
	width: 100%;
	height: 90rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 15rpx;
	font-size: 32rpx;
}
</style>
