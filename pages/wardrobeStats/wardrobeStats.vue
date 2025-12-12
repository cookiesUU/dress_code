<template>
	<view class="wardrobe-stats-page">
		<!-- 返回按钮和标题 -->
		<view class="header">
			<view class="back-btn" @click="goBack">
				<text>‹</text>
			</view>
			<text class="title">衣橱统计</text>
		</view>
		
		<!-- 统计卡片 -->
		<view class="stats-cards">
			<view class="stat-card blue">
				<view class="card-icon">👔</view>
				<text class="card-label">衣物总数</text>
				<text class="card-value">{{ stats.totalItems }}</text>
				<text class="card-unit">件</text>
			</view>
			
			<view class="stat-card purple">
				<view class="card-icon">📈</view>
				<text class="card-label">新增单品</text>
				<text class="card-value">{{ stats.newItems }}</text>
				<text class="card-unit">近3个月</text>
			</view>
			
			<view class="stat-card green">
				<view class="card-icon">📊</view>
				<text class="card-label">利用率</text>
				<text class="card-value">{{ stats.utilizationRate }}%</text>
				<text class="card-unit">当前衣橱</text>
			</view>
			
			<view class="stat-card orange">
				<view class="card-icon">💰</view>
				<text class="card-label">单次成本</text>
				<text class="card-value">¥{{ stats.avgCost }}</text>
				<text class="card-unit">平均每次</text>
			</view>
		</view>
		
		<!-- 最常穿 Top 5 -->
		<view class="top-section">
			<view class="section-header">
				<text class="section-icon">📊</text>
				<text class="section-title">最常穿 Top 5</text>
			</view>
			
			<view class="top-list">
				<view 
					v-for="(item, index) in topItems" 
					:key="index"
					class="top-item"
				>
					<text class="rank">{{ index + 1 }}</text>
					<image :src="item.image" mode="aspectFill" class="item-image" />
					<view class="item-info">
						<text class="item-name">{{ item.name }}</text>
						<text class="item-count">穿着 {{ item.wornCount }} 次</text>
					</view>
					<text class="item-frequency">{{ item.wornCount }}次</text>
				</view>
			</view>
		</view>
		
		<!-- 待处理单品 -->
		<view class="pending-section">
			<view class="pending-card">
				<view class="card-header">
					<view class="header-icon">⚠️</view>
					<text class="header-title">待处理单品</text>
				</view>
				<text class="pending-desc">有 {{ pendingCount }} 件单品需要整理或处理</text>
				<view class="view-detail-btn" @click="viewPendingItems">
					<text>查看详情</text>
				</view>
			</view>
		</view>
		
		<!-- 衣橱优化建议 -->
		<view class="suggestions-section">
			<view class="section-header">
				<text class="section-icon">💡</text>
				<text class="section-title">衣橱优化建议</text>
			</view>
			
			<view class="suggestion-list">
				<view 
					v-for="(suggestion, index) in suggestions" 
					:key="index"
					class="suggestion-item"
				>
					<text class="bullet">•</text>
					<text class="suggestion-text">{{ suggestion }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			stats: {
				totalItems: 48,
				newItems: 12,
				utilizationRate: 68,
				avgCost: 15.8
			},
			topItems: [
				{
					name: '白色T恤',
					image: 'https://picsum.photos/200/200?random=1',
					wornCount: 24
				},
				{
					name: '牛仔裤',
					image: 'https://picsum.photos/200/200?random=2',
					wornCount: 21
				},
				{
					name: '黑色外套',
					image: 'https://picsum.photos/200/200?random=3',
					wornCount: 18
				},
				{
					name: '运动鞋',
					image: 'https://picsum.photos/200/200?random=4',
					wornCount: 16
				},
				{
					name: '帆布包',
					image: 'https://picsum.photos/200/200?random=5',
					wornCount: 14
				}
			],
			pendingCount: 8,
			suggestions: [
				'有8件单品超过3个月未穿着，考虑二手转卖',
				'近3个月新增单品较多，建议减少冲动消费',
				'购买搭配倾向对称，建议增加单品多样性'
			]
		}
	},
	methods: {
		goBack() {
			uni.navigateBack()
		},
		
		viewPendingItems() {
			// TODO: 跳转到待处理单品列表
			uni.showToast({
				title: '待处理单品列表',
				icon: 'none'
			})
		}
	}
}
</script>

<style lang="scss" scoped>
.wardrobe-stats-page {
	min-height: 100vh;
	background: #F8F8F8;
	padding-bottom: 40rpx;
}

.header {
	display: flex;
	align-items: center;
	padding: 30rpx;
	background: white;
	margin-bottom: 20rpx;
	
	.back-btn {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 48rpx;
		color: #333;
	}
	
	.title {
		flex: 1;
		font-size: 32rpx;
		font-weight: 500;
		color: #333;
		margin-left: 20rpx;
	}
}

.stats-cards {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 20rpx;
	padding: 0 30rpx;
	margin-bottom: 20rpx;
	
	.stat-card {
		padding: 32rpx;
		border-radius: 24rpx;
		color: white;
		position: relative;
		overflow: hidden;
		
		&.blue {
			background: linear-gradient(135deg, #4F8BFF 0%, #3B82F6 100%);
		}
		
		&.purple {
			background: linear-gradient(135deg, #A855F7 0%, #9333EA 100%);
		}
		
		&.green {
			background: linear-gradient(135deg, #10B981 0%, #059669 100%);
		}
		
		&.orange {
			background: linear-gradient(135deg, #FF8C42 0%, #F97316 100%);
		}
		
		.card-icon {
			font-size: 40rpx;
			margin-bottom: 16rpx;
		}
		
		.card-label {
			display: block;
			font-size: 24rpx;
			opacity: 0.9;
			margin-bottom: 12rpx;
		}
		
		.card-value {
			display: block;
			font-size: 52rpx;
			font-weight: bold;
			margin-bottom: 8rpx;
		}
		
		.card-unit {
			display: block;
			font-size: 22rpx;
			opacity: 0.8;
		}
	}
}

.top-section,
.pending-section,
.suggestions-section {
	background: white;
	margin: 0 30rpx 20rpx;
	padding: 30rpx;
	border-radius: 24rpx;
}

.section-header {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 24rpx;
	
	.section-icon {
		font-size: 32rpx;
	}
	
	.section-title {
		font-size: 30rpx;
		font-weight: 500;
		color: #333;
	}
}

.top-list {
	.top-item {
		display: flex;
		align-items: center;
		padding: 20rpx 0;
		
		&:not(:last-child) {
			border-bottom: 1rpx solid #F5F5F5;
		}
		
		.rank {
			width: 48rpx;
			height: 48rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 28rpx;
			font-weight: bold;
			color: #999;
			margin-right: 20rpx;
		}
		
		.item-image {
			width: 80rpx;
			height: 80rpx;
			border-radius: 12rpx;
			background: #F5F5F5;
			margin-right: 20rpx;
		}
		
		.item-info {
			flex: 1;
			display: flex;
			flex-direction: column;
			gap: 8rpx;
			
			.item-name {
				font-size: 28rpx;
				color: #333;
			}
			
			.item-count {
				font-size: 24rpx;
				color: #999;
			}
		}
		
		.item-frequency {
			font-size: 28rpx;
			color: #7C3AED;
			font-weight: 500;
		}
	}
}

.pending-section {
	.pending-card {
		background: #FFF9E6;
		padding: 30rpx;
		border-radius: 20rpx;
		border: 2rpx solid #FFE5A3;
		
		.card-header {
			display: flex;
			align-items: center;
			gap: 12rpx;
			margin-bottom: 16rpx;
			
			.header-icon {
				font-size: 32rpx;
			}
			
			.header-title {
				font-size: 30rpx;
				font-weight: 500;
				color: #333;
			}
		}
		
		.pending-desc {
			display: block;
			font-size: 26rpx;
			color: #666;
			margin-bottom: 24rpx;
		}
		
		.view-detail-btn {
			display: inline-flex;
			padding: 16rpx 32rpx;
			background: #FFD700;
			border-radius: 16rpx;
			font-size: 26rpx;
			color: #333;
			font-weight: 500;
			
			&:active {
				opacity: 0.8;
			}
		}
	}
}

.suggestions-section {
	.suggestion-list {
		.suggestion-item {
			display: flex;
			align-items: flex-start;
			gap: 16rpx;
			padding: 16rpx 0;
			
			.bullet {
				font-size: 32rpx;
				color: #7C3AED;
				line-height: 1.2;
			}
			
			.suggestion-text {
				flex: 1;
				font-size: 26rpx;
				color: #666;
				line-height: 1.6;
			}
		}
	}
}
</style>
