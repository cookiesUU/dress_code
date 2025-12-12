<template>
	<view class="outfit-detail-page">
		<!-- 关闭按钮 -->
		<view class="close-btn" @click="goBack">
			<text>✕</text>
		</view>
		
		<!-- 穿搭大图 -->
		<view class="outfit-image-wrapper">
			<image :src="outfit.image" mode="aspectFill" class="outfit-image" />
		</view>
		
		<!-- 详情内容 -->
		<view class="detail-content">
			<!-- 标题和操作 -->
			<view class="header-section">
				<text class="outfit-title">{{ outfit.title }}</text>
				<view class="actions">
					<view class="action-btn favorite" @click="toggleFavorite">
						<text>{{ outfit.isFavorite ? '❤️' : '🤍' }}</text>
					</view>
					<view class="action-btn share" @click="shareOutfit">
						<text>🔗</text>
					</view>
				</view>
			</view>
			
			<!-- 标签 -->
			<view class="tags-section">
				<view class="tag" v-for="(tag, index) in tags" :key="index">
					{{ tag }}
				</view>
			</view>
			
			<!-- 单品标签 -->
			<view class="items-section">
				<text class="section-label">单品标签</text>
				<view class="items-tags">
					<view class="item-tag" v-for="(item, index) in outfit.items" :key="index">
						{{ item }}
					</view>
				</view>
			</view>
			
			<!-- 互动数据 -->
			<view class="stats-section">
				<view class="stat-item">
					<text class="stat-value">{{ outfit.likes || 1234 }}</text>
					<text class="stat-label">喜欢</text>
				</view>
				<view class="stat-item">
					<text class="stat-value">{{ outfit.collections || 427 }}</text>
					<text class="stat-label">收藏</text>
				</view>
				<view class="stat-item">
					<text class="stat-value">{{ outfit.tryons || 28 }}</text>
					<text class="stat-label">试穿</text>
				</view>
			</view>
			
			<!-- 操作按钮 -->
			<view class="action-buttons">
				<view class="btn-collect" @click="collectOutfit">
					<text>{{ outfit.isCollected ? '已收藏' : '收藏' }}</text>
				</view>
				<view class="btn-tryon" @click="tryOnOutfit">
					<text>立即试穿</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			outfitId: '',
			outfit: {
				id: '',
				title: '街头潮流穿搭',
				image: 'https://picsum.photos/800/1200?random=1',
				style: '运动系',
				season: '春季',
				scene: '日常',
				items: ['T恤', '工装裤', '运动鞋'],
				likes: 1234,
				collections: 427,
				tryons: 28,
				isFavorite: false,
				isCollected: false
			}
		}
	},
	computed: {
		tags() {
			const tags = []
			if (this.outfit.style) tags.push(this.outfit.style)
			if (this.outfit.season) tags.push(this.outfit.season)
			if (this.outfit.scene) tags.push(this.outfit.scene)
			return tags
		}
	},
	onLoad(options) {
		this.outfitId = options.id || ''
		this.loadOutfitDetail()
	},
	methods: {
		async loadOutfitDetail() {
			// TODO: 调用云函数获取穿搭详情
			// 这里使用模拟数据
			this.outfit = {
				id: this.outfitId,
				title: '街头潮流穿搭',
				image: 'https://picsum.photos/800/1200?random=' + (Math.floor(Math.random() * 100)),
				style: '运动系',
				season: '春季',
				scene: '日常',
				items: ['T恤', '工装裤', '运动鞋'],
				likes: 1234,
				collections: 427,
				tryons: 28,
				isFavorite: false,
				isCollected: false
			}
		},
		
		goBack() {
			uni.navigateBack()
		},
		
		toggleFavorite() {
			this.outfit.isFavorite = !this.outfit.isFavorite
			uni.showToast({
				title: this.outfit.isFavorite ? '已喜欢' : '已取消',
				icon: 'none'
			})
		},
		
		shareOutfit() {
			uni.showShareMenu({
				title: this.outfit.title,
				success: () => {
					console.log('分享成功')
				},
				fail: () => {
					uni.showToast({
						title: '分享功能开发中',
						icon: 'none'
					})
				}
			})
		},
		
		collectOutfit() {
			this.outfit.isCollected = !this.outfit.isCollected
			if (this.outfit.isCollected) {
				this.outfit.collections++
			} else {
				this.outfit.collections--
			}
			uni.showToast({
				title: this.outfit.isCollected ? '已收藏' : '已取消收藏',
				icon: 'none'
			})
		},
		
		tryOnOutfit() {
			// 跳转到虚拟试穿页面
			uni.switchTab({
				url: '/pages/wardrobe/wardrobe'
			})
		}
	}
}
</script>

<style lang="scss" scoped>
.outfit-detail-page {
	min-height: 100vh;
	background: #F8F8F8;
	position: relative;
}

.close-btn {
	position: fixed;
	top: 40rpx;
	right: 40rpx;
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: rgba(0, 0, 0, 0.5);
	border-radius: 50%;
	color: white;
	font-size: 36rpx;
	z-index: 10;
	backdrop-filter: blur(10rpx);
}

.outfit-image-wrapper {
	width: 100%;
	height: 750rpx;
	background: #E5E5E5;
	
	.outfit-image {
		width: 100%;
		height: 100%;
	}
}

.detail-content {
	background: white;
	border-radius: 40rpx 40rpx 0 0;
	margin-top: -40rpx;
	padding: 40rpx 30rpx;
	position: relative;
	z-index: 1;
	
	.header-section {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 24rpx;
		
		.outfit-title {
			flex: 1;
			font-size: 40rpx;
			font-weight: bold;
			color: #333;
			margin-right: 20rpx;
		}
		
		.actions {
			display: flex;
			gap: 16rpx;
			
			.action-btn {
				width: 60rpx;
				height: 60rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				background: #F5F5F5;
				border-radius: 50%;
				font-size: 32rpx;
				
				&:active {
					background: #E5E5E5;
				}
			}
		}
	}
	
	.tags-section {
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
		margin-bottom: 32rpx;
		
		.tag {
			padding: 10rpx 20rpx;
			background: #F0F0F0;
			border-radius: 20rpx;
			font-size: 24rpx;
			color: #666;
		}
	}
	
	.items-section {
		margin-bottom: 32rpx;
		
		.section-label {
			display: block;
			font-size: 26rpx;
			color: #999;
			margin-bottom: 16rpx;
		}
		
		.items-tags {
			display: flex;
			flex-wrap: wrap;
			gap: 12rpx;
			
			.item-tag {
				padding: 12rpx 24rpx;
				background: linear-gradient(135deg, #7C3AED 0%, #C364F9 100%);
				color: white;
				border-radius: 24rpx;
				font-size: 26rpx;
			}
		}
	}
	
	.stats-section {
		display: flex;
		justify-content: space-around;
		padding: 30rpx 0;
		margin-bottom: 32rpx;
		border-top: 1rpx solid #F0F0F0;
		border-bottom: 1rpx solid #F0F0F0;
		
		.stat-item {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 8rpx;
			
			.stat-value {
				font-size: 36rpx;
				font-weight: bold;
				color: #333;
			}
			
			.stat-label {
				font-size: 24rpx;
				color: #999;
			}
		}
	}
	
	.action-buttons {
		display: flex;
		gap: 20rpx;
		
		.btn-collect,
		.btn-tryon {
			flex: 1;
			height: 88rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 44rpx;
			font-size: 30rpx;
			font-weight: 500;
		}
		
		.btn-collect {
			background: white;
			border: 2rpx solid #7C3AED;
			color: #7C3AED;
			
			&:active {
				background: #F8F5FF;
			}
		}
		
		.btn-tryon {
			background: linear-gradient(135deg, #7C3AED 0%, #C364F9 100%);
			color: white;
			
			&:active {
				opacity: 0.9;
			}
		}
	}
}
</style>
