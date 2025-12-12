<template>
	<view class="container">
		<view class="settings-group">
			<text class="group-title">基本设置</text>
			
			<view class="setting-item">
				<text class="setting-label">语言</text>
				<picker mode="selector" :value="languageIndex" :range="languages" @change="changeLanguage">
					<view class="setting-value">
						<text>{{ languages[languageIndex] }}</text>
						<text class="arrow">›</text>
					</view>
				</picker>
			</view>
			
			<view class="setting-item">
				<text class="setting-label">消息通知</text>
				<switch :checked="notifications" @change="toggleNotifications" color="#667eea" />
			</view>
			
			<view class="setting-item">
				<text class="setting-label">自动保存</text>
				<switch :checked="autoSave" @change="toggleAutoSave" color="#667eea" />
			</view>
		</view>
		
		<view class="settings-group">
			<text class="group-title">隐私设置</text>
			
			<view class="setting-item">
				<text class="setting-label">允许相机访问</text>
				<switch :checked="cameraAccess" @change="toggleCamera" color="#667eea" />
			</view>
			
			<view class="setting-item">
				<text class="setting-label">允许相册访问</text>
				<switch :checked="albumAccess" @change="toggleAlbum" color="#667eea" />
			</view>
		</view>
		
		<view class="settings-group">
			<text class="group-title">关于</text>
			
			<view class="setting-item" @click="checkUpdate">
				<text class="setting-label">检查更新</text>
				<view class="setting-value">
					<text>v1.0.0</text>
					<text class="arrow">›</text>
				</view>
			</view>
			
			<view class="setting-item" @click="showAbout">
				<text class="setting-label">关于我们</text>
				<view class="setting-value">
					<text class="arrow">›</text>
				</view>
			</view>
			
			<view class="setting-item" @click="showPrivacyPolicy">
				<text class="setting-label">隐私政策</text>
				<view class="setting-value">
					<text class="arrow">›</text>
				</view>
			</view>
		</view>
		
		<view class="btn-group">
			<button class="clear-cache-btn" @click="clearCache">清除缓存</button>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			languageIndex: 0,
			languages: ['简体中文', 'English'],
			notifications: true,
			autoSave: true,
			cameraAccess: true,
			albumAccess: true
		}
	},
	methods: {
		changeLanguage(e) {
			this.languageIndex = e.detail.value
			uni.showToast({
				title: '语言设置已更新',
				icon: 'success'
			})
		},
		toggleNotifications(e) {
			this.notifications = e.detail.value
		},
		toggleAutoSave(e) {
			this.autoSave = e.detail.value
		},
		toggleCamera(e) {
			this.cameraAccess = e.detail.value
		},
		toggleAlbum(e) {
			this.albumAccess = e.detail.value
		},
		checkUpdate() {
			uni.showToast({
				title: '已是最新版本',
				icon: 'success'
			})
		},
		showAbout() {
			uni.showModal({
				title: '关于 DressCode',
				content: 'DressCode 是一款AI驱动的虚拟试衣应用',
				showCancel: false
			})
		},
		showPrivacyPolicy() {
			uni.showToast({
				title: '跳转到隐私政策页面',
				icon: 'none'
			})
		},
		clearCache() {
			uni.showModal({
				title: '清除缓存',
				content: '确定要清除所有缓存吗？',
				success: (res) => {
					if (res.confirm) {
						uni.showLoading({ title: '清除中...' })
						setTimeout(() => {
							uni.hideLoading()
							uni.showToast({
								title: '清除成功',
								icon: 'success'
							})
						}, 1000)
					}
				}
			})
		}
	}
}
</script>

<style scoped>
.container {
	min-height: 100vh;
	background: #f5f5f5;
	padding: 40rpx;
}

.settings-group {
	background: white;
	border-radius: 20rpx;
	margin-bottom: 40rpx;
	overflow: hidden;
}

.group-title {
	display: block;
	padding: 30rpx 40rpx 20rpx;
	font-size: 28rpx;
	color: #999;
}

.setting-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 35rpx 40rpx;
	border-top: 1rpx solid #f0f0f0;
}

.setting-item:first-of-type {
	border-top: none;
}

.setting-label {
	font-size: 30rpx;
	color: #333;
}

.setting-value {
	display: flex;
	align-items: center;
	font-size: 28rpx;
	color: #666;
}

.arrow {
	font-size: 48rpx;
	color: #ccc;
	margin-left: 10rpx;
	font-weight: 300;
}

.btn-group {
	margin-top: 40rpx;
}

.clear-cache-btn {
	width: 100%;
	height: 90rpx;
	background: white;
	color: #f56c6c;
	border: 2rpx solid #f56c6c;
	border-radius: 15rpx;
	font-size: 32rpx;
}
</style>
