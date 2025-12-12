<template>
	<view class="container">
		<view class="header">
			<text class="title">管理后台</text>
			<text class="subtitle">系统管理与数据统计</text>
		</view>
		
		<view class="stats-grid">
			<view class="stat-card">
				<text class="stat-value">1,234</text>
				<text class="stat-label">总用户数</text>
			</view>
			
			<view class="stat-card">
				<text class="stat-value">567</text>
				<text class="stat-label">今日活跃</text>
			</view>
			
			<view class="stat-card">
				<text class="stat-value">8,901</text>
				<text class="stat-label">试衣次数</text>
			</view>
			
			<view class="stat-card">
				<text class="stat-value">345</text>
				<text class="stat-label">服装数量</text>
			</view>
		</view>
		
		<view class="admin-menu">
			<view class="menu-item" @click="manageUsers">
				<text class="menu-icon">👥</text>
				<view class="menu-content">
					<text class="menu-title">用户管理</text>
					<text class="menu-desc">管理所有用户账户</text>
				</view>
				<text class="menu-arrow">›</text>
			</view>
			
			<view class="menu-item" @click="manageOutfits">
				<text class="menu-icon">👔</text>
				<view class="menu-content">
					<text class="menu-title">服装管理</text>
					<text class="menu-desc">管理服装库存和分类</text>
				</view>
				<text class="menu-arrow">›</text>
			</view>
			
			<view class="menu-item" @click="viewOrders">
				<text class="menu-icon">📦</text>
				<view class="menu-content">
					<text class="menu-title">订单管理</text>
					<text class="menu-desc">查看和处理订单</text>
				</view>
				<text class="menu-arrow">›</text>
			</view>
			
			<view class="menu-item" @click="viewAnalytics">
				<text class="menu-icon">📊</text>
				<view class="menu-content">
					<text class="menu-title">数据分析</text>
					<text class="menu-desc">查看详细统计数据</text>
				</view>
				<text class="menu-arrow">›</text>
			</view>
			
			<view class="menu-item" @click="systemSettings">
				<text class="menu-icon">⚙️</text>
				<view class="menu-content">
					<text class="menu-title">系统设置</text>
					<text class="menu-desc">配置系统参数</text>
				</view>
				<text class="menu-arrow">›</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			
		}
	},
	methods: {
		manageUsers() {
			uni.showToast({
				title: '用户管理功能开发中',
				icon: 'none'
			})
		},
		manageOutfits() {
			uni.showToast({
				title: '服装管理功能开发中',
				icon: 'none'
			})
		},
		viewOrders() {
			uni.showToast({
				title: '订单管理功能开发中',
				icon: 'none'
			})
		},
		viewAnalytics() {
			uni.showToast({
				title: '数据分析功能开发中',
				icon: 'none'
			})
		},
		systemSettings() {
			uni.showToast({
				title: '系统设置功能开发中',
				icon: 'none'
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

.header {
	text-align: center;
	margin-bottom: 40rpx;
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

.stats-grid {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 20rpx;
	margin-bottom: 40rpx;
}

.stat-card {
	background: white;
	border-radius: 15rpx;
	padding: 40rpx 20rpx;
	text-align: center;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.stat-value {
	display: block;
	font-size: 48rpx;
	font-weight: bold;
	color: #667eea;
	margin-bottom: 10rpx;
}

.stat-label {
	display: block;
	font-size: 24rpx;
	color: #999;
}

.admin-menu {
	background: white;
	border-radius: 20rpx;
	overflow: hidden;
}

.menu-item {
	display: flex;
	align-items: center;
	padding: 35rpx 40rpx;
	border-bottom: 1rpx solid #f0f0f0;
}

.menu-item:last-child {
	border-bottom: none;
}

.menu-icon {
	font-size: 48rpx;
	margin-right: 20rpx;
}

.menu-content {
	flex: 1;
}

.menu-title {
	display: block;
	font-size: 30rpx;
	color: #333;
	font-weight: bold;
	margin-bottom: 5rpx;
}

.menu-desc {
	display: block;
	font-size: 24rpx;
	color: #999;
}

.menu-arrow {
	font-size: 48rpx;
	color: #ccc;
	font-weight: 300;
}
</style>
