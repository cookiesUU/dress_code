<template>
	<view class="weather-card">
		<!-- 天气信息 -->
		<view class="weather-info">
			<view class="location" @click="changeCity">
				<text class="icon">📍</text>
				<text class="city">{{ city }}</text>
				<text class="switch-icon">▼</text>
			</view>
			<view class="actions">
				<view class="action-btn">
					<text class="icon">✈️</text>
				</view>
				<view class="action-btn" @click="refresh">
					<text class="icon">🔄</text>
				</view>
			</view>
		</view>
		
		<view class="temperature-section">
			<view class="temp-main">
				<text class="temp-value">{{ temperature }}°</text>
				<text class="weather-icon">{{ weatherIcon }}</text>
			</view>
			<text class="weather-desc">{{ weatherDesc }}</text>
			<text class="temp-range">{{ tempMin }}° ~ {{ tempMax }}°</text>
		</view>
		
		<view class="weather-details">
			<view class="detail-item">
				<text class="icon">💨</text>
				<text>{{ windLevel }}级</text>
			</view>
			<view class="detail-item">
				<text class="icon">💧</text>
				<text>{{ humidity }}%</text>
			</view>
			<view class="detail-item">
				<text class="icon">☀️</text>
				<text>{{ airQuality }}</text>
			</view>
		</view>
		
		<!-- 今日穿搭推荐 -->
		<view class="daily-recommendation">
			<view class="rec-header">
				<text class="icon">✨</text>
				<text class="title">今日穿搭推荐</text>
			</view>
			
			<view class="rec-tags">
				<view class="tag" v-for="(tag, index) in recommendTags" :key="index">
					{{ tag }}
				</view>
			</view>
			
			<view class="rec-style">
				<text class="icon">🍂</text>
				<text class="style-text">{{ styleRec }}</text>
				<text class="icon rainbow">🌈</text>
				<text class="color-text">{{ luckyColor }}</text>
			</view>
			
			<view class="rec-tip">
				<text class="icon">💡</text>
				<text class="tip-text">{{ tip }}</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'WeatherCard',
	props: {
		city: {
			type: String,
			default: '北京'
		},
		temperature: {
			type: Number,
			default: 18
		},
		tempMax: {
			type: Number,
			default: 23
		},
		tempMin: {
			type: Number,
			default: 15
		},
		weatherDesc: {
			type: String,
			default: '晴'
		},
		weatherIcon: {
			type: String,
			default: '☀️'
		},
		windLevel: {
			type: Number,
			default: 3
		},
		humidity: {
			type: Number,
			default: 45
		},
		airQuality: {
			type: String,
			default: '优'
		},
		recommendTags: {
			type: Array,
			default: () => ['轻薄外套', 'T恤衫', '运动鞋']
		},
		styleRec: {
			type: String,
			default: '休闲风'
		},
		luckyColor: {
			type: String,
			default: '天蓝色'
		},
		tip: {
			type: String,
			default: '早晚温差大，建议带件外套'
		}
	},
	methods: {
		changeCity() {
			this.$emit('change-city')
		},
		refresh() {
			this.$emit('refresh')
		}
	}
}
</script>

<style lang="scss" scoped>
.weather-card {
	margin: 20rpx;
	padding: 40rpx;
	border-radius: 40rpx;
	background: linear-gradient(135deg, #FF9A56 0%, #FF6B9D 50%, #C364F9 100%);
	color: white;
}

.weather-info {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
	
	.location {
		display: flex;
		align-items: center;
		gap: 10rpx;
		font-size: 28rpx;
		padding: 8rpx 16rpx;
		border-radius: 30rpx;
		background: rgba(255, 255, 255, 0.15);
		cursor: pointer;
		transition: all 0.3s;
		
		&:active {
			background: rgba(255, 255, 255, 0.25);
			transform: scale(0.98);
		}
		
		.icon {
			font-size: 32rpx;
		}
		
		.city {
			font-weight: 500;
		}
		
		.switch-icon {
			font-size: 20rpx;
			margin-left: 4rpx;
			opacity: 0.8;
		}
	}
	
	.actions {
		display: flex;
		gap: 20rpx;
		
		.action-btn {
			width: 60rpx;
			height: 60rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			background: rgba(255, 255, 255, 0.2);
			border-radius: 50%;
			cursor: pointer;
			transition: all 0.3s;
			
			&:active {
				background: rgba(255, 255, 255, 0.3);
				transform: scale(0.95);
			}
			
			.icon {
				font-size: 32rpx;
			}
		}
	}
}

.temperature-section {
	margin-bottom: 30rpx;
	
	.temp-main {
		display: flex;
		align-items: flex-start;
		gap: 20rpx;
		margin-bottom: 10rpx;
		
		.temp-value {
			font-size: 100rpx;
			font-weight: 300;
			line-height: 1;
		}
		
		.weather-icon {
			font-size: 60rpx;
			margin-top: 10rpx;
		}
	}
	
	.weather-desc {
		font-size: 32rpx;
		opacity: 0.9;
		margin-bottom: 8rpx;
	}
	
	.temp-range {
		font-size: 32rpx;
		font-weight: 500;
		opacity: 0.9;
		color: rgba(255, 255, 255, 0.95);
		margin-top: 4rpx;
	}
}

.weather-details {
	display: flex;
	gap: 30rpx;
	margin-bottom: 40rpx;
	
	.detail-item {
		display: flex;
		align-items: center;
		gap: 8rpx;
		padding: 10rpx 20rpx;
		background: rgba(255, 255, 255, 0.2);
		border-radius: 20rpx;
		font-size: 24rpx;
		
		.icon {
			font-size: 28rpx;
		}
	}
}

.daily-recommendation {
	padding: 30rpx;
	background: rgba(255, 255, 255, 0.15);
	border-radius: 24rpx;
	backdrop-filter: blur(10rpx);
	
	.rec-header {
		display: flex;
		align-items: center;
		gap: 10rpx;
		margin-bottom: 20rpx;
		
		.icon {
			font-size: 32rpx;
		}
		
		.title {
			font-size: 28rpx;
			font-weight: 500;
		}
	}
	
	.rec-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		margin-bottom: 20rpx;
		
		.tag {
			padding: 12rpx 24rpx;
			background: rgba(255, 255, 255, 0.25);
			border-radius: 30rpx;
			font-size: 24rpx;
		}
	}
	
	.rec-style {
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin-bottom: 20rpx;
		font-size: 24rpx;
		
		.icon {
			font-size: 28rpx;
			
			&.rainbow {
				font-size: 28rpx;
			}
		}
		
		.style-text,
		.color-text {
			font-weight: 500;
		}
	}
	
	.rec-tip {
		display: flex;
		align-items: flex-start;
		gap: 10rpx;
		padding: 20rpx;
		background: rgba(255, 255, 255, 0.15);
		border-radius: 16rpx;
		
		.icon {
			font-size: 28rpx;
			margin-top: 2rpx;
		}
		
		.tip-text {
			flex: 1;
			font-size: 24rpx;
			line-height: 1.5;
			opacity: 0.95;
		}
	}
}
</style>
