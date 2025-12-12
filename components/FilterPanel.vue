<template>
	<view class="filter-panel">
		<!-- 快捷筛选标签 -->
		<view class="quick-filters">
			<view 
				class="filter-btn" 
				:class="{ active: showAdvanced }"
				@click="toggleAdvanced"
			>
				<text class="icon">☰</text>
				<text>筛选</text>
			</view>
			
			<scroll-view class="filter-tags" scroll-x>
				<view 
					v-for="(tag, index) in quickTags" 
					:key="index"
					class="filter-tag"
					:class="{ active: isTagActive(tag) }"
					@click="toggleTag(tag)"
				>
					{{ tag }}
				</view>
			</scroll-view>
		</view>
		
		<!-- 高级筛选面板 -->
		<view v-if="showAdvanced" class="advanced-panel">
			<!-- 性别 -->
			<view class="filter-section">
				<text class="section-title">性别</text>
				<view class="section-options">
					<view 
						v-for="gender in genderOptions" 
						:key="gender"
						class="option-btn"
						:class="{ active: filters.gender === gender }"
						@click="selectGender(gender)"
					>
						{{ gender }}
					</view>
				</view>
			</view>
			
			<!-- 季节 -->
			<view class="filter-section">
				<text class="section-title">季节</text>
				<view class="section-options">
					<view 
						v-for="season in seasonOptions" 
						:key="season"
						class="option-btn"
						:class="{ active: filters.season === season }"
						@click="selectSeason(season)"
					>
						{{ season }}
					</view>
				</view>
			</view>
			
			<!-- 场合 (最多2个) -->
			<view class="filter-section">
				<text class="section-title">场合 (最多2个)</text>
				<view class="section-options">
					<view 
						v-for="scene in sceneOptions" 
						:key="scene"
						class="option-btn"
						:class="{ active: filters.scenes.includes(scene), disabled: !canSelectScene(scene) }"
						@click="toggleScene(scene)"
					>
						{{ scene }}
					</view>
				</view>
			</view>
			
			<!-- 风格偏好 (最多3个) -->
			<view class="filter-section">
				<text class="section-title">风格偏好 (最多3个)</text>
				<view class="section-options">
					<view 
						v-for="style in styleOptions" 
						:key="style"
						class="option-btn"
						:class="{ active: filters.styles.includes(style), disabled: !canSelectStyle(style) }"
						@click="toggleStyle(style)"
					>
						{{ style }}
					</view>
				</view>
			</view>
			
			<!-- 操作按钮 -->
			<view class="filter-actions">
				<view class="action-btn reset" @click="resetFilters">重置</view>
				<view class="action-btn confirm" @click="confirmFilters">确定</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'FilterPanel',
	props: {
		defaultGender: {
			type: String,
			default: '不限'
		}
	},
	data() {
		return {
			showAdvanced: false,
			filters: {
				gender: '不限',
				season: '',
				scenes: [],
				styles: []
			},
			genderOptions: ['不限', '男', '女'],
			seasonOptions: ['春季', '夏季', '秋季', '冬季'],
			sceneOptions: ['日常', '通勤', '约会', '运动', '派对', '旅行'],
			maleQuickTags: ['运动系', '商务风', '日系工装', '港风复古', '极简'],
			femaleQuickTags: ['Clean Fit', 'Y2K', '轻奢干练', '法式风情', '韩系简约', '美式亚裔'],
			unisexQuickTags: ['极简', '运动系', '商务风', 'Clean Fit', '日系工装']
		}
	},
	computed: {
		quickTags() {
			if (this.filters.gender === '男') {
				return this.maleQuickTags
			} else if (this.filters.gender === '女') {
				return this.femaleQuickTags
			}
			return this.unisexQuickTags
		},
		styleOptions() {
			if (this.filters.gender === '男') {
				return ['运动系', '商务风', '日系工装', '港风复古', '极简', '街头潮流', '学院风']
			} else if (this.filters.gender === '女') {
				return ['极简', 'Clean Fit', 'Y2K', '商务风', '法式风情', '韩系简约', '日系工装', '港风复古', '轻奢干练', '美式亚裔']
			}
			return ['极简', '运动系', '商务风', 'Clean Fit', '基础款', '高级感']
		}
	},
	mounted() {
		this.filters.gender = this.defaultGender
	},
	methods: {
		toggleAdvanced() {
			this.showAdvanced = !this.showAdvanced
		},
		isTagActive(tag) {
			return this.filters.styles.includes(tag)
		},
		toggleTag(tag) {
			const index = this.filters.styles.indexOf(tag)
			if (index > -1) {
				this.filters.styles.splice(index, 1)
			} else if (this.filters.styles.length < 3) {
				this.filters.styles.push(tag)
			} else {
				uni.showToast({
					title: '最多选择3个风格',
					icon: 'none'
				})
			}
			this.$emit('change', this.filters)
		},
		selectGender(gender) {
			this.filters.gender = gender
			// 切换性别时清空风格选择
			this.filters.styles = []
		},
		selectSeason(season) {
			this.filters.season = this.filters.season === season ? '' : season
		},
		canSelectScene(scene) {
			return this.filters.scenes.includes(scene) || this.filters.scenes.length < 2
		},
		toggleScene(scene) {
			const index = this.filters.scenes.indexOf(scene)
			if (index > -1) {
				this.filters.scenes.splice(index, 1)
			} else if (this.filters.scenes.length < 2) {
				this.filters.scenes.push(scene)
			} else {
				uni.showToast({
					title: '最多选择2个场合',
					icon: 'none'
				})
			}
		},
		canSelectStyle(style) {
			return this.filters.styles.includes(style) || this.filters.styles.length < 3
		},
		toggleStyle(style) {
			const index = this.filters.styles.indexOf(style)
			if (index > -1) {
				this.filters.styles.splice(index, 1)
			} else if (this.filters.styles.length < 3) {
				this.filters.styles.push(style)
			} else {
				uni.showToast({
					title: '最多选择3个风格',
					icon: 'none'
				})
			}
		},
		resetFilters() {
			this.filters = {
				gender: '不限',
				season: '',
				scenes: [],
				styles: []
			}
			this.$emit('change', this.filters)
		},
		confirmFilters() {
			this.showAdvanced = false
			this.$emit('change', this.filters)
			this.$emit('confirm', this.filters)
		}
	}
}
</script>

<style lang="scss" scoped>
.filter-panel {
	background: white;
	margin-bottom: 20rpx;
}

.quick-filters {
	display: flex;
	align-items: center;
	padding: 20rpx 30rpx;
	gap: 20rpx;
	
	.filter-btn {
		display: flex;
		align-items: center;
		gap: 8rpx;
		padding: 12rpx 24rpx;
		background: #F5F5F5;
		border-radius: 30rpx;
		font-size: 26rpx;
		color: #333;
		white-space: nowrap;
		
		&.active {
			background: #7C3AED;
			color: white;
		}
		
		.icon {
			font-size: 28rpx;
		}
	}
	
	.filter-tags {
		flex: 1;
		white-space: nowrap;
		
		.filter-tag {
			display: inline-block;
			padding: 12rpx 24rpx;
			margin-right: 16rpx;
			background: #F5F5F5;
			border-radius: 30rpx;
			font-size: 26rpx;
			color: #333;
			
			&.active {
				background: #7C3AED;
				color: white;
			}
		}
	}
}

.advanced-panel {
	padding: 30rpx;
	background: #FAFAFA;
	border-top: 1px solid #F0F0F0;
	
	.filter-section {
		margin-bottom: 30rpx;
		
		.section-title {
			display: block;
			font-size: 28rpx;
			font-weight: 500;
			color: #333;
			margin-bottom: 20rpx;
		}
		
		.section-options {
			display: flex;
			flex-wrap: wrap;
			gap: 16rpx;
			
			.option-btn {
				padding: 14rpx 28rpx;
				background: white;
				border: 2rpx solid #E5E5E5;
				border-radius: 30rpx;
				font-size: 26rpx;
				color: #666;
				
				&.active {
					background: #7C3AED;
					border-color: #7C3AED;
					color: white;
				}
				
				&.disabled {
					opacity: 0.4;
				}
			}
		}
	}
	
	.filter-actions {
		display: flex;
		gap: 20rpx;
		margin-top: 40rpx;
		
		.action-btn {
			flex: 1;
			height: 80rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 40rpx;
			font-size: 28rpx;
			font-weight: 500;
			
			&.reset {
				background: white;
				border: 2rpx solid #E5E5E5;
				color: #666;
			}
			
			&.confirm {
				background: linear-gradient(135deg, #7C3AED 0%, #C364F9 100%);
				color: white;
			}
		}
	}
}
</style>
