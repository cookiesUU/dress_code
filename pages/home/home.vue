<template>
	<view class="home-page">
		<!-- 天气卡片和今日推荐 -->
		<WeatherCard
			:city="weather.city"
			:temperature="weather.temperature"
			:weatherDesc="weather.desc"
			:weatherIcon="weather.icon"
			:windLevel="weather.windLevel"
			:humidity="weather.humidity"
			:airQuality="weather.airQuality"
			:recommendTags="dailyRec.tags"
			:styleRec="dailyRec.style"
			:luckyColor="dailyRec.luckyColor"
			:tip="dailyRec.tip"
			@change-city="showCityPicker"
			@refresh="refreshRecommendation"
		/>
		
		<!-- 搜索框 -->
		<SearchBar
			:value="searchQuery"
			@input="onSearchInput"
			@search="onSearch"
			@clear="onSearchClear"
		/>
		
		<!-- 筛选面板 -->
		<FilterPanel
			:defaultGender="userGender"
			@change="onFilterChange"
			@confirm="onFilterConfirm"
		/>
		
		<!-- 瀑布流穿搭列表 -->
		<MasonryGrid 
			:items="outfits" 
			:columnCount="2"
			v-if="outfits.length > 0"
		>
			<template v-slot="{ item }">
				<OutfitCard
					:outfit="item"
					@view-detail="viewOutfitDetail"
					@toggle-favorite="toggleFavorite"
				/>
			</template>
		</MasonryGrid>
		
		<!-- 加载状态 -->
		<view v-if="loading" class="loading-wrapper">
			<view class="loading-text">加载中...</view>
		</view>
		
		<!-- 空状态 -->
		<view v-if="!loading && outfits.length === 0" class="empty-wrapper">
			<text class="empty-icon">👗</text>
			<text class="empty-text">暂无穿搭推荐</text>
			<text class="empty-hint">试试调整筛选条件</text>
		</view>
		
		<!-- 加载更多 -->
		<view v-if="hasMore && !loading" class="load-more" @click="loadMore">
			<text>加载更多</text>
		</view>
	</view>
</template>

<script>
import WeatherCard from '@/components/WeatherCard.vue'
import SearchBar from '@/components/SearchBar.vue'
import FilterPanel from '@/components/FilterPanel.vue'
import MasonryGrid from '@/components/MasonryGrid.vue'
import OutfitCard from '@/components/OutfitCard.vue'

export default {
	components: {
		WeatherCard,
		SearchBar,
		FilterPanel,
		MasonryGrid,
		OutfitCard
	},
	data() {
		return {
			// 天气信息
			weather: {
				city: '北京',
				temperature: 18,
				desc: '晴',
				icon: '☀️',
				windLevel: 3,
				humidity: 45,
				airQuality: '优'
			},
			// 每日推荐
			dailyRec: {
				tags: ['轻薄外套', 'T恤衫', '运动鞋'],
				style: '休闲风',
				luckyColor: '天蓝色',
				tip: '早晚温差大，建议带件外套'
			},
			// 搜索和筛选
			searchQuery: '',
			filters: {
				gender: '不限',
				season: '',
				scenes: [],
				styles: []
			},
			// 穿搭列表
			outfits: [],
			loading: false,
			hasMore: true,
			currentPage: 1,
			pageSize: 20
		}
	},
	computed: {
		userGender() {
			// 从store获取用户性别
			return this.$store?.state?.user?.user?.gender || '不限'
		}
	},
	onLoad() {
		this.initPage()
	},
	onShow() {
		// 页面显示时刷新数据
		this.refreshData()
	},
	onReachBottom() {
		// 触底加载更多
		if (this.hasMore && !this.loading) {
			this.loadMore()
		}
	},
	methods: {
		async initPage() {
			// 获取天气信息
			await this.getWeatherInfo()
			// 获取每日推荐
			await this.getDailyRecommendation()
			// 加载穿搭列表
			await this.loadOutfits()
		},
		
		async getWeatherInfo() {
			try {
				// TODO: 调用天气API获取实际天气信息
				// 这里使用模拟数据
				this.weather = {
					city: '北京',
					temperature: 18,
					desc: '晴',
					icon: '☀️',
					windLevel: 3,
					humidity: 45,
					airQuality: '优'
				}
			} catch (error) {
				console.error('获取天气信息失败:', error)
			}
		},
		
		async getDailyRecommendation() {
			try {
				// TODO: 根据天气、用户偏好、星座等生成推荐
				const userStylePrefs = this.$store?.state?.user?.user?.stylePrefs || []
				const zodiacColor = this.$store?.state?.user?.user?.zodiacColor || '天蓝色'
				
				this.dailyRec = {
					tags: ['轻薄外套', 'T恤衫', '运动鞋'],
					style: userStylePrefs[0] || '休闲风',
					luckyColor: zodiacColor,
					tip: '早晚温差大，建议带件外套'
				}
			} catch (error) {
				console.error('获取每日推荐失败:', error)
			}
		},
		
		async loadOutfits(reset = false) {
			if (this.loading) return
			
			this.loading = true
			
			try {
				if (reset) {
					this.currentPage = 1
					this.outfits = []
					this.hasMore = true
				}
				
				// TODO: 调用云函数listOutfits获取穿搭列表
				// 这里使用模拟数据
				const mockOutfits = this.generateMockOutfits()
				
				if (reset) {
					this.outfits = mockOutfits
				} else {
					this.outfits = [...this.outfits, ...mockOutfits]
				}
				
				this.hasMore = mockOutfits.length >= this.pageSize
				this.currentPage++
			} catch (error) {
				console.error('加载穿搭列表失败:', error)
				uni.showToast({
					title: '加载失败',
					icon: 'none'
				})
			} finally {
				this.loading = false
			}
		},
		
		generateMockOutfits() {
			const styles = ['运动系', '商务风', '日系工装', '港风复古', '极简', 'Clean Fit', 'Y2K']
			const seasons = ['春季', '夏季', '秋季', '冬季']
			const scenes = ['日常', '通勤', '约会', '运动', '派对']
			
			return Array.from({ length: this.pageSize }, (_, i) => ({
				id: `outfit_${this.currentPage}_${i}`,
				title: `街头潮流穿搭 ${this.currentPage * this.pageSize + i}`,
				image: 'https://picsum.photos/400/600?random=' + (this.currentPage * this.pageSize + i),
				style: styles[Math.floor(Math.random() * styles.length)],
				season: seasons[Math.floor(Math.random() * seasons.length)],
				scene: scenes[Math.floor(Math.random() * scenes.length)],
				isFavorite: false
			}))
		},
		
		showCityPicker() {
			uni.showToast({
				title: '城市选择功能开发中',
				icon: 'none'
			})
		},
		
		async refreshRecommendation() {
			uni.showLoading({
				title: '刷新中...'
			})
			await this.getDailyRecommendation()
			uni.hideLoading()
			uni.showToast({
				title: '已刷新',
				icon: 'success'
			})
		},
		
		onSearchInput(value) {
			this.searchQuery = value
		},
		
		onSearch(query) {
			console.log('搜索:', query)
			this.loadOutfits(true)
		},
		
		onSearchClear() {
			this.searchQuery = ''
			this.loadOutfits(true)
		},
		
		onFilterChange(filters) {
			this.filters = filters
		},
		
		onFilterConfirm(filters) {
			console.log('确认筛选:', filters)
			this.filters = filters
			this.loadOutfits(true)
		},
		
		viewOutfitDetail(outfit) {
			uni.navigateTo({
				url: `/pages/outfitDetail/outfitDetail?id=${outfit.id}`
			})
		},
		
		toggleFavorite(outfit) {
			// TODO: 调用store更新收藏状态
			outfit.isFavorite = !outfit.isFavorite
			uni.showToast({
				title: outfit.isFavorite ? '已收藏' : '已取消收藏',
				icon: 'none'
			})
		},
		
		loadMore() {
			this.loadOutfits()
		},
		
		refreshData() {
			// 刷新数据
			this.loadOutfits(true)
		}
	}
}
</script>

<style lang="scss" scoped>
.home-page {
	min-height: 100vh;
	background: #F8F8F8;
	padding-bottom: 100rpx;
}

.loading-wrapper {
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 60rpx;
	
	.loading-text {
		font-size: 28rpx;
		color: #999;
	}
}

.empty-wrapper {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 120rpx 60rpx;
	
	.empty-icon {
		font-size: 120rpx;
		margin-bottom: 30rpx;
		opacity: 0.3;
	}
	
	.empty-text {
		font-size: 32rpx;
		color: #999;
		margin-bottom: 16rpx;
	}
	
	.empty-hint {
		font-size: 26rpx;
		color: #CCC;
	}
}

.load-more {
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 40rpx;
	font-size: 28rpx;
	color: #999;
}
</style>
