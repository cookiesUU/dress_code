<template>
	<view class="wardrobe-page">
		<!-- Tab切换 -->
		<view class="tab-bar">
			<view class="tab-container">
				<view 
					class="tab-item" 
					:class="{ active: currentTab === 'tryon' }"
					@click="switchTab('tryon')"
				>
					<text>虚拟试穿</text>
				</view>
				<view 
					class="tab-item" 
					:class="{ active: currentTab === 'wardrobe' }"
					@click="switchTab('wardrobe')"
				>
					<text>虚拟衣橱</text>
				</view>
			</view>
			<!-- 统计图标按钮 -->
			<view v-if="currentTab === 'wardrobe'" class="stats-icon-btn" @click="viewStats">
				<text>📊</text>
			</view>
		</view>
		
		<!-- 虚拟试穿 -->
		<view v-if="currentTab === 'tryon'" class="tryon-section">
			<view class="tryon-card">
				<view class="card-icon">👔</view>
				<text class="card-title">开始虚拟试穿</text>
				<text class="card-desc">上传你的照片，尝试不同穿搭风格</text>
				
				<view class="upload-options">
					<view class="upload-btn camera" @click="takePhoto">
						<text class="icon">📷</text>
						<text>拍照上传</text>
					</view>
					<view class="upload-btn album" @click="chooseFromAlbum">
						<text class="icon">🖼️</text>
						<text>相册选择</text>
					</view>
				</view>
			</view>
			
			<view class="tips-section">
				<text class="tips-title">📸 拍摄小贴士</text>
				<view class="tip-item">
					<text class="icon">💡</text>
					<text>选择光线充足、明亮的环境</text>
				</view>
				<view class="tip-item">
					<text class="icon">🧍</text>
					<text>保持自然站立，正面朝向镜头</text>
				</view>
				<view class="tip-item">
					<text class="icon">🎨</text>
					<text>背景简洁单色效果最佳</text>
				</view>
				<view class="tip-item">
					<text class="icon">📐</text>
					<text>拍摄全身照或上半身照</text>
				</view>
			</view>
			
			<view class="preview-section">
				<text class="section-title">✨ 试穿效果预览</text>
				<scroll-view scroll-x class="preview-scroll">
					<view 
						v-for="(item, index) in tryonPreviews" 
						:key="index"
						class="preview-item"
					>
						<image :src="item.image" mode="aspectFill" class="preview-image" />
					</view>
				</scroll-view>
			</view>
		</view>
		
		<!-- 虚拟衣橱 -->
		<view v-else class="wardrobe-section">
			<!-- 我的衣橱统计 -->
			<view class="wardrobe-stats">
				<text class="stats-title">我的衣橱</text>
				<text class="stats-subtitle">管理你的时尚单品</text>
				
				<view class="stats-grid">
					<view class="stat-item">
						<text class="stat-value">{{ stats.totalItems }}</text>
						<text class="stat-label">总单品</text>
					</view>
					<view class="stat-item">
						<text class="stat-value">{{ stats.utilizationRate }}%</text>
						<text class="stat-label">利用率</text>
					</view>
					<view class="stat-item">
						<text class="stat-value">{{ stats.pendingCount }}</text>
						<text class="stat-label">待处理</text>
					</view>
				</view>
				
				<view class="stats-action" @click="viewStats">
					<text class="icon">📊</text>
					<text>查看详细统计</text>
				</view>
			</view>
			
			<!-- 分类筛选 -->
			<view class="category-filters">
				<scroll-view scroll-x class="filter-scroll">
					<view 
						v-for="(category, index) in categories" 
						:key="index"
						class="category-item"
						:class="{ active: currentCategory === category.value }"
						@click="selectCategory(category.value)"
					>
						<text class="category-icon">{{ category.icon }}</text>
						<text class="category-name">{{ category.name }}</text>
					</view>
				</scroll-view>
			</view>
			
			<!-- 衣物列表 -->
			<view class="wardrobe-grid">
				<view 
					v-for="(item, index) in filteredItems" 
					:key="index"
					class="wardrobe-item"
				>
					<view class="item-image-wrapper">
						<image :src="item.image" mode="aspectFill" class="item-image" />
						<view class="item-badge" v-if="item.wornToday">
							<text>今日已穿</text>
						</view>
						<view class="item-actions">
							<view class="action-btn delete" @click.stop="deleteItem(item)">
								<text>🗑️</text>
							</view>
						</view>
					</view>
					<view class="item-info">
						<text class="item-name">{{ item.name }}</text>
						<text class="item-worn">穿着 {{ item.wornCount }} 次</text>
						<text class="item-price" v-if="item.price">¥{{ item.price }}</text>
					</view>
					<view class="item-buttons">
						<view 
							class="btn-mark" 
							:class="{ worn: item.wornToday }"
							@click="toggleWornToday(item)"
						>
							<text>{{ item.wornToday ? '已穿' : '标记已穿' }}</text>
						</view>
						<view class="btn-pending" @click="markPending(item)">
							<text>{{ item.pending ? '已标记' : '标记待处理' }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>
		
		<!-- 固定底部按钮（只在虚拟衣橱tab显示） -->
		<view v-if="currentTab === 'wardrobe'" class="fixed-bottom-actions">
				<view class="add-btn" @click="addNewItem">
					<text class="icon">➕</text>
					<text>添加单品</text>
				</view>
			<view class="upload-outfit-btn" @click="uploadOutfit">
				<text class="icon">⬆️</text>
				<text>上传穿搭</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			currentTab: 'tryon',
			// 试穿预览
			tryonPreviews: [
				{ image: 'https://picsum.photos/300/400?random=1' },
				{ image: 'https://picsum.photos/300/400?random=2' },
				{ image: 'https://picsum.photos/300/400?random=3' }
			],
			// 衣橱统计
			stats: {
				totalItems: 6,
				utilizationRate: 83,
				pendingCount: 1
			},
			// 衣物分类
			categories: [
				{ name: '全部', value: 'all', icon: '🦋' },
				{ name: '上衣', value: 'top', icon: '👕' },
				{ name: '裤子', value: 'pants', icon: '👖' },
				{ name: '外套', value: 'jacket', icon: '🧥' },
				{ name: '连衣裙', value: 'dress', icon: '👗' },
				{ name: '配饰', value: 'accessory', icon: '🎀' },
				{ name: '鞋子', value: 'shoes', icon: '👟' }
			],
			currentCategory: 'all',
			// 衣物列表
			wardrobeItems: [
				{
					id: 1,
					name: '白色基础T恤',
					image: 'https://picsum.photos/300/400?random=11',
					category: 'top',
					wornCount: 24,
					price: 199,
					wornToday: false,
					pending: false
				},
				{
					id: 2,
					name: '蓝色牛仔裤',
					image: 'https://picsum.photos/300/400?random=12',
					category: 'pants',
					wornCount: 21,
					price: 399,
					wornToday: false,
					pending: false
				},
				{
					id: 3,
					name: '黑色外套',
					image: 'https://picsum.photos/300/400?random=13',
					category: 'jacket',
					wornCount: 18,
					price: 599,
					wornToday: false,
					pending: true
				}
			]
		}
	},
	computed: {
		filteredItems() {
			if (this.currentCategory === 'all') {
				return this.wardrobeItems
			}
			return this.wardrobeItems.filter(item => item.category === this.currentCategory)
		}
	},
	methods: {
		switchTab(tab) {
			this.currentTab = tab
		},
		
		// 试穿相关
		async takePhoto() {
			try {
				const res = await uni.chooseImage({
					count: 1,
					sourceType: ['camera'],
					sizeType: ['compressed']
				})
				this.processImage(res.tempFilePaths[0])
			} catch (error) {
				console.error('拍照失败:', error)
			}
		},
		
		async chooseFromAlbum() {
			try {
				const res = await uni.chooseImage({
					count: 1,
					sourceType: ['album'],
					sizeType: ['compressed']
				})
				this.processImage(res.tempFilePaths[0])
			} catch (error) {
				console.error('选择图片失败:', error)
			}
		},
		
		processImage(imagePath) {
			uni.showLoading({
				title: '处理中...'
			})
			
			// TODO: 调用云函数处理图片
			setTimeout(() => {
				uni.hideLoading()
				uni.showToast({
					title: '上传成功',
					icon: 'success'
				})
			}, 1500)
		},
		
		// 衣橱相关
		viewStats() {
			uni.navigateTo({
				url: '/pages/wardrobeStats/wardrobeStats'
			})
		},
		
		selectCategory(category) {
			this.currentCategory = category
		},
		
		toggleWornToday(item) {
			item.wornToday = !item.wornToday
			if (item.wornToday) {
				item.wornCount++
			} else {
				item.wornCount--
			}
		},
		
		markPending(item) {
			item.pending = !item.pending
			uni.showToast({
				title: item.pending ? '已标记待处理' : '已取消标记',
				icon: 'none'
			})
		},
		
		deleteItem(item) {
			uni.showModal({
				title: '确认删除',
				content: `确定要删除 ${item.name} 吗？`,
				success: (res) => {
					if (res.confirm) {
						const index = this.wardrobeItems.findIndex(i => i.id === item.id)
						if (index > -1) {
							this.wardrobeItems.splice(index, 1)
						}
						uni.showToast({
							title: '已删除',
							icon: 'success'
						})
					}
				}
			})
		},
		
		addNewItem() {
			uni.navigateTo({
				url: '/pages/addWardrobeItem/addWardrobeItem'
			})
		},
		
		uploadOutfit() {
			uni.navigateTo({
				url: '/pages/upload/upload'
			})
		}
	}
}
</script>

<style lang="scss" scoped>
.wardrobe-page {
	min-height: 100vh;
	background: #F8F8F8;
	padding-bottom: 100rpx;
}

.tab-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	background: white;
	padding: 0 30rpx;
	position: sticky;
	top: 0;
	z-index: 10;
	
	.tab-container {
		display: flex;
		flex: 1;
	}
	
	.tab-item {
		flex: 1;
		padding: 30rpx 0;
		text-align: center;
		font-size: 30rpx;
		color: #666;
		position: relative;
		
		&.active {
			color: #7C3AED;
			font-weight: 500;
			
			&::after {
				content: '';
				position: absolute;
				bottom: 0;
				left: 50%;
				transform: translateX(-50%);
				width: 60rpx;
				height: 6rpx;
				background: linear-gradient(90deg, #7C3AED 0%, #C364F9 100%);
				border-radius: 3rpx;
			}
		}
	}
	
	.stats-icon-btn {
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #F5F5F5;
		border-radius: 50%;
		font-size: 32rpx;
		margin-left: 20rpx;
		
		&:active {
			background: #E5E5E5;
		}
	}
}

// 虚拟试穿
.tryon-section {
	padding: 40rpx 30rpx;
	
	.tryon-card {
		background: linear-gradient(135deg, #FF6B9D 0%, #C364F9 100%);
		padding: 60rpx 40rpx;
		border-radius: 32rpx;
		text-align: center;
		color: white;
		margin-bottom: 40rpx;
		
		.card-icon {
			font-size: 100rpx;
			margin-bottom: 20rpx;
		}
		
		.card-title {
			display: block;
			font-size: 40rpx;
			font-weight: bold;
			margin-bottom: 16rpx;
		}
		
		.card-desc {
			display: block;
			font-size: 26rpx;
			opacity: 0.9;
			margin-bottom: 40rpx;
		}
		
		.upload-options {
			display: flex;
			gap: 20rpx;
			
			.upload-btn {
				flex: 1;
				padding: 30rpx;
				background: rgba(255, 255, 255, 0.25);
				border-radius: 20rpx;
				display: flex;
				flex-direction: column;
				align-items: center;
				gap: 12rpx;
				backdrop-filter: blur(10rpx);
				
				&:active {
					background: rgba(255, 255, 255, 0.35);
				}
				
				.icon {
					font-size: 48rpx;
				}
				
				text {
					font-size: 26rpx;
				}
			}
		}
	}
	
	.tips-section {
		background: white;
		padding: 40rpx;
		border-radius: 24rpx;
		margin-bottom: 40rpx;
		
		.tips-title {
			display: block;
			font-size: 32rpx;
			font-weight: 500;
			color: #333;
			margin-bottom: 30rpx;
		}
		
		.tip-item {
			display: flex;
			align-items: flex-start;
			gap: 16rpx;
			margin-bottom: 20rpx;
			
			&:last-child {
				margin-bottom: 0;
			}
			
			.icon {
				font-size: 28rpx;
				margin-top: 4rpx;
			}
			
			text:last-child {
				flex: 1;
				font-size: 26rpx;
				color: #666;
				line-height: 1.5;
			}
		}
	}
	
	.preview-section {
		.section-title {
			display: block;
			font-size: 32rpx;
			font-weight: 500;
			color: #333;
			margin-bottom: 20rpx;
		}
		
		.preview-scroll {
			white-space: nowrap;
			
			.preview-item {
				display: inline-block;
				width: 200rpx;
				height: 267rpx;
				margin-right: 20rpx;
				border-radius: 16rpx;
				overflow: hidden;
				
				.preview-image {
					width: 100%;
					height: 100%;
				}
			}
		}
	}
}

// 虚拟衣橱
.wardrobe-section {
	padding: 40rpx 30rpx 180rpx;
	
	.wardrobe-stats {
		background: linear-gradient(135deg, #7C3AED 0%, #C364F9 100%);
		padding: 40rpx;
		border-radius: 32rpx;
		color: white;
		margin-bottom: 40rpx;
		
		.stats-title {
			display: block;
			font-size: 40rpx;
			font-weight: bold;
			margin-bottom: 8rpx;
		}
		
		.stats-subtitle {
			display: block;
			font-size: 24rpx;
			opacity: 0.9;
			margin-bottom: 30rpx;
		}
		
		.stats-grid {
			display: flex;
			gap: 20rpx;
			margin-bottom: 30rpx;
			
			.stat-item {
				flex: 1;
				background: rgba(255, 255, 255, 0.2);
				padding: 30rpx 20rpx;
				border-radius: 20rpx;
				text-align: center;
				backdrop-filter: blur(10rpx);
				
				.stat-value {
					display: block;
					font-size: 48rpx;
					font-weight: bold;
					margin-bottom: 8rpx;
				}
				
				.stat-label {
					display: block;
					font-size: 22rpx;
					opacity: 0.9;
				}
			}
		}
		
		.stats-action {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 12rpx;
			padding: 24rpx;
			background: rgba(255, 255, 255, 0.15);
			border-radius: 16rpx;
			font-size: 26rpx;
			
			.icon {
				font-size: 28rpx;
			}
		}
	}
	
	.category-filters {
		margin-bottom: 30rpx;
		
		.filter-scroll {
			white-space: nowrap;
			
			.category-item {
				display: inline-flex;
				flex-direction: column;
				align-items: center;
				gap: 8rpx;
				padding: 20rpx 24rpx;
				margin-right: 16rpx;
				background: white;
				border-radius: 20rpx;
				border: 2rpx solid #F0F0F0;
				
				&.active {
					background: #7C3AED;
					border-color: #7C3AED;
					
					.category-icon,
					.category-name {
						color: white;
					}
				}
				
				.category-icon {
					font-size: 32rpx;
				}
				
				.category-name {
					font-size: 22rpx;
					color: #666;
				}
			}
		}
	}
	
	.wardrobe-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 20rpx;
		margin-bottom: 40rpx;
		
		.wardrobe-item {
			background: white;
			border-radius: 20rpx;
			overflow: hidden;
			
			.item-image-wrapper {
				position: relative;
				width: 100%;
				padding-bottom: 133%;
				
				.item-image {
					position: absolute;
					top: 0;
					left: 0;
					width: 100%;
					height: 100%;
				}
				
				.item-badge {
					position: absolute;
					top: 16rpx;
					left: 16rpx;
					padding: 8rpx 16rpx;
					background: #FFD700;
					color: #333;
					border-radius: 8rpx;
					font-size: 20rpx;
				}
				
				.item-actions {
					position: absolute;
					top: 16rpx;
					right: 16rpx;
					
					.action-btn {
						width: 48rpx;
						height: 48rpx;
						display: flex;
						align-items: center;
						justify-content: center;
						background: rgba(255, 255, 255, 0.9);
						border-radius: 50%;
						font-size: 28rpx;
					}
				}
			}
			
			.item-info {
				padding: 20rpx;
				
				.item-name {
					display: block;
					font-size: 26rpx;
					font-weight: 500;
					color: #333;
					margin-bottom: 8rpx;
					overflow: hidden;
					text-overflow: ellipsis;
					white-space: nowrap;
				}
				
				.item-worn {
					display: block;
					font-size: 22rpx;
					color: #999;
					margin-bottom: 4rpx;
				}
				
				.item-price {
					display: block;
					font-size: 24rpx;
					color: #7C3AED;
					font-weight: 500;
				}
			}
			
			.item-buttons {
				display: flex;
				gap: 10rpx;
				padding: 0 20rpx 20rpx;
				
				.btn-mark,
				.btn-pending {
					flex: 1;
					padding: 12rpx;
					text-align: center;
					border-radius: 12rpx;
					font-size: 22rpx;
				}
				
				.btn-mark {
					background: #F0F0F0;
					color: #666;
					
					&.worn {
						background: #7C3AED;
						color: white;
					}
				}
				
				.btn-pending {
					background: #F0F0F0;
					color: #666;
				}
			}
		}
	}
}

// 固定底部按钮
.fixed-bottom-actions {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	display: flex;
	gap: 20rpx;
	padding: 20rpx 30rpx;
	background: white;
	box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
	z-index: 100;
	
	.add-btn,
	.upload-outfit-btn {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12rpx;
		padding: 28rpx;
		border-radius: 24rpx;
		font-size: 28rpx;
		font-weight: 500;
		
		.icon {
			font-size: 32rpx;
		}
	}
	
	.add-btn {
		background: linear-gradient(135deg, #7C3AED 0%, #C364F9 100%);
		color: white;
	}
	
	.upload-outfit-btn {
		background: white;
		border: 2rpx solid #7C3AED;
		color: #7C3AED;
	}
}
</style>
