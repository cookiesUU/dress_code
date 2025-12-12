<template>
	<view class="profile-page">
		<!-- 个人信息头部 -->
		<view class="profile-header">
			<view class="header-bg"></view>
			<view class="edit-btn" @click="editProfile">
				<text>✏️</text>
			</view>
			
			<view class="user-info">
				<image class="avatar" :src="userInfo.avatar || '/static/logo.png'" mode="aspectFill" />
				<text class="username">{{ userInfo.nickname || '时尚达人' }}</text>
				<text class="user-id">ID: {{ userInfo.id || 'user_1765264' }}</text>
			</view>
			
			<!-- 统计数据 -->
			<view class="stats-wrapper">
				<view class="stat-item" @click="viewFavorites">
					<text class="stat-value">{{ stats.favorites }}</text>
					<text class="stat-label">收藏</text>
				</view>
				<view class="stat-item" @click="viewWardrobe">
					<text class="stat-value">{{ stats.wardrobe }}</text>
					<text class="stat-label">衣橱</text>
				</view>
				<view class="stat-item" @click="viewUploads">
					<text class="stat-value">{{ stats.uploads }}</text>
					<text class="stat-label">上传</text>
				</view>
			</view>
		</view>
		
		<!-- 个人资料卡片 -->
		<view class="profile-card">
			<view class="card-header">
				<text class="icon">👤</text>
				<text class="title">个人资料</text>
			</view>
			<view class="card-content">
				<view class="info-row">
					<text class="label">性别</text>
					<text class="value">{{ genderText }}</text>
				</view>
				<view class="info-row">
					<text class="label">风格偏好</text>
					<text class="value">{{ stylePrefsText }}</text>
				</view>
			</view>
		</view>
		
		<!-- 功能菜单 -->
		<view class="menu-card">
			<view class="menu-item" @click="viewFavorites">
				<text class="menu-icon">❤️</text>
				<text class="menu-title">我的收藏</text>
				<text class="menu-arrow">›</text>
			</view>
		</view>
		
		<view class="menu-card">
			<view class="menu-item" @click="navigateTo('/pages/settings/settings')">
				<text class="menu-icon">⚙️</text>
				<text class="menu-title">设置</text>
				<text class="menu-arrow">›</text>
			</view>
		</view>
		
		<!-- 退出登录按钮 -->
		<view class="logout-wrapper">
			<view class="logout-btn" @click="handleLogout">
				<text class="icon">↪️</text>
				<text>退出登录</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			userInfo: {},
			stats: {
				favorites: 12,
				wardrobe: 48,
				uploads: 5
			}
		}
	},
	computed: {
		genderText() {
			const genderMap = {
				'male': '男',
				'female': '女',
				'unisex': '不限'
			}
			return genderMap[this.userInfo.gender] || '不限'
		},
		stylePrefsText() {
			if (this.userInfo.stylePrefs && this.userInfo.stylePrefs.length > 0) {
				return this.userInfo.stylePrefs.join('、')
			}
			return '未设置'
		}
	},
	onLoad() {
		this.loadUserInfo()
	},
	onShow() {
		this.loadUserInfo()
	},
	methods: {
		loadUserInfo() {
			// 从store获取用户信息
			if (this.$store && this.$store.state.user) {
				this.userInfo = this.$store.state.user.user || {}
			}
			
			// TODO: 从云端获取统计数据
		},
		
		editProfile() {
			uni.navigateTo({
				url: '/pages/editProfile/editProfile'
			})
		},
		
		viewFavorites() {
			uni.navigateTo({
				url: '/pages/favorites/favorites'
			})
		},
		
		viewWardrobe() {
			uni.switchTab({
				url: '/pages/wardrobe/wardrobe'
			})
		},
		
		viewUploads() {
			uni.navigateTo({
				url: '/pages/myUploads/myUploads'
			})
		},
		
		navigateTo(url) {
			uni.navigateTo({
				url: url
			})
		},
		
		handleLogout() {
			uni.showModal({
				title: '提示',
				content: '确定要退出登录吗？',
				success: (res) => {
					if (res.confirm) {
						// 调用store的logout
						if (this.$store) {
							this.$store.dispatch('user/logout')
						} else {
							uni.reLaunch({
								url: '/pages/login/login'
							})
						}
					}
				}
			})
		}
	}
}
</script>

<style lang="scss" scoped>
.profile-page {
	min-height: 100vh;
	background: #F8F8F8;
	padding-bottom: 100rpx;
}

.profile-header {
	position: relative;
	padding-bottom: 40rpx;
	margin-bottom: 20rpx;
	
	.header-bg {
		height: 280rpx;
		background: linear-gradient(135deg, #7C3AED 0%, #C364F9 100%);
		border-radius: 0 0 40rpx 40rpx;
	}
	
	.edit-btn {
		position: absolute;
		top: 40rpx;
		right: 40rpx;
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.3);
		border-radius: 50%;
		backdrop-filter: blur(10rpx);
		font-size: 32rpx;
	}
	
	.user-info {
		position: absolute;
		top: 100rpx;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		
		.avatar {
			width: 140rpx;
			height: 140rpx;
			border-radius: 70rpx;
			border: 6rpx solid white;
			background: white;
			margin-bottom: 20rpx;
			box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
		}
		
		.username {
			font-size: 40rpx;
			font-weight: bold;
			color: white;
			margin-bottom: 8rpx;
		}
		
		.user-id {
			font-size: 24rpx;
			color: rgba(255, 255, 255, 0.9);
		}
	}
	
	.stats-wrapper {
		position: absolute;
		bottom: 0;
		left: 50%;
		transform: translateX(-50%);
		width: calc(100% - 80rpx);
		display: flex;
		background: white;
		border-radius: 24rpx;
		padding: 30rpx 0;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
		
		.stat-item {
			flex: 1;
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 8rpx;
			position: relative;
			
			&:not(:last-child)::after {
				content: '';
				position: absolute;
				right: 0;
				top: 50%;
				transform: translateY(-50%);
				width: 1rpx;
				height: 40rpx;
				background: #F0F0F0;
			}
			
			.stat-value {
				font-size: 40rpx;
				font-weight: bold;
				color: #333;
			}
			
			.stat-label {
				font-size: 24rpx;
				color: #999;
			}
		}
	}
}

.profile-card {
	margin: 0 30rpx 20rpx;
	background: white;
	border-radius: 24rpx;
	padding: 30rpx;
	
	.card-header {
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin-bottom: 24rpx;
		padding-bottom: 24rpx;
		border-bottom: 1rpx solid #F0F0F0;
		
		.icon {
			font-size: 32rpx;
		}
		
		.title {
			font-size: 30rpx;
			font-weight: 500;
			color: #333;
		}
	}
	
	.card-content {
		.info-row {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 20rpx 0;
			
			&:not(:last-child) {
				border-bottom: 1rpx solid #F8F8F8;
			}
			
			.label {
				font-size: 28rpx;
				color: #666;
			}
			
			.value {
				font-size: 28rpx;
				color: #333;
			}
		}
	}
}

.menu-card {
	margin: 0 30rpx 20rpx;
	background: white;
	border-radius: 24rpx;
	overflow: hidden;
	
	.menu-item {
		display: flex;
		align-items: center;
		padding: 30rpx;
		
		&:not(:last-child) {
			border-bottom: 1rpx solid #F8F8F8;
		}
		
		&:active {
			background: #FAFAFA;
		}
		
		.menu-icon {
			font-size: 36rpx;
			margin-right: 20rpx;
		}
		
		.menu-title {
			flex: 1;
			font-size: 30rpx;
			color: #333;
		}
		
		.menu-arrow {
			font-size: 48rpx;
			color: #CCC;
			font-weight: 300;
		}
	}
}

.logout-wrapper {
	margin: 40rpx 30rpx;
	
	.logout-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12rpx;
		height: 88rpx;
		background: white;
		border: 2rpx solid #FF4444;
		border-radius: 44rpx;
		color: #FF4444;
		font-size: 30rpx;
		font-weight: 500;
		
		&:active {
			background: #FFF5F5;
		}
		
		.icon {
			font-size: 32rpx;
		}
	}
}
</style>
