<template>
	<view class="outfit-card" @click="viewDetail">
		<view class="image-wrapper">
			<image 
				:src="outfit.image" 
				mode="aspectFill" 
				class="outfit-image"
				:lazy-load="true"
			/>
			<view class="favorite-btn" @click.stop="toggleFavorite">
				<text class="icon">{{ isFavorite ? '❤️' : '🤍' }}</text>
			</view>
		</view>
		
		<view class="card-content">
			<text class="outfit-title">{{ outfit.title }}</text>
			
			<view class="outfit-tags">
				<text 
					v-for="(tag, index) in displayTags" 
					:key="index"
					class="tag"
				>
					{{ tag }}
				</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'OutfitCard',
	props: {
		outfit: {
			type: Object,
			required: true
		}
	},
	computed: {
		isFavorite() {
			// 这里应该从store中获取收藏状态
			return this.outfit.isFavorite || false
		},
		displayTags() {
			const tags = []
			if (this.outfit.style) tags.push(this.outfit.style)
			if (this.outfit.season) tags.push(this.outfit.season)
			if (this.outfit.scene) tags.push(this.outfit.scene)
			return tags.slice(0, 3)
		}
	},
	methods: {
		viewDetail() {
			this.$emit('view-detail', this.outfit)
		},
		toggleFavorite() {
			this.$emit('toggle-favorite', this.outfit)
		}
	}
}
</script>

<style lang="scss" scoped>
.outfit-card {
	background: white;
	border-radius: 20rpx;
	overflow: hidden;
	margin-bottom: 20rpx;
}

.image-wrapper {
	position: relative;
	width: 100%;
	padding-bottom: 133%; // 3:4 aspect ratio
	background: #F5F5F5;
	overflow: hidden;
	
	.outfit-image {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
	}
	
	.favorite-btn {
		position: absolute;
		top: 20rpx;
		right: 20rpx;
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.9);
		border-radius: 50%;
		backdrop-filter: blur(10rpx);
		
		.icon {
			font-size: 36rpx;
		}
	}
}

.card-content {
	padding: 20rpx;
	
	.outfit-title {
		display: block;
		font-size: 28rpx;
		font-weight: 500;
		color: #333;
		margin-bottom: 12rpx;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	
	.outfit-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8rpx;
		
		.tag {
			padding: 6rpx 16rpx;
			background: #F5F5F5;
			border-radius: 20rpx;
			font-size: 22rpx;
			color: #666;
		}
	}
}
</style>
