<template>
	<view class="home-page">
		<!-- 天气卡片和今日推荐 -->
		<WeatherCard
			:city="weather.city"
			:temperature="weather.temperature"
			:tempMax="weather.tempMax"
			:tempMin="weather.tempMin"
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
				tempMax: 23,
				tempMin: 15,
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
				uni.showLoading({
					title: '获取天气中...'
				})
				
				// 1. 尝试获取用户位置
				const location = await this.getLocation()
				
				// 2. 调用云函数获取天气
				let requestData = {}
				
				// 如果是默认位置（北京），直接用城市名查询更可靠
				if (location.latitude === 39.9042 && location.longitude === 116.4074) {
					console.log('使用默认城市：北京')
					requestData = { city: '北京' }
				} else {
					console.log('使用定位坐标查询')
					requestData = {
						latitude: location.latitude,
						longitude: location.longitude
					}
				}
				
				const res = await wx.cloud.callFunction({
					name: 'getWeather',
					data: requestData
				})
				
				uni.hideLoading()
				
				if (res.result.code === 0) {
					const data = res.result.data
					this.weather = {
						city: data.city,
						temperature: data.temperature,
						tempMax: data.tempMax || data.temperature + 5,      // 今日最高温
						tempMin: data.tempMin || data.temperature - 3,      // 今日最低温
						desc: data.weather,
						icon: this.getWeatherEmoji(data.weather),
						windLevel: parseInt(data.windLevel) || 3,
						humidity: parseInt(data.humidity) || 50,
						airQuality: '优'
					}
					
					// 3. 根据天气更新推荐
					this.updateRecommendationByWeather(data)
				} else {
					console.error('获取天气失败:', res.result.message)
					this.useDefaultWeather()
				}
			} catch (error) {
				console.error('获取天气信息失败:', error)
				uni.hideLoading()
				this.useDefaultWeather()
			}
		},
		
		// 获取用户位置
		getLocation() {
			return new Promise((resolve, reject) => {
				// 先检查权限
				uni.getSetting({
					success: (settingRes) => {
						console.log('权限设置:', settingRes)
						
						// 如果已授权，直接获取位置
						if (settingRes.authSetting['scope.userLocation']) {
							this.doGetLocation(resolve)
						} else {
							// 未授权，请求授权
							uni.authorize({
								scope: 'scope.userLocation',
								success: () => {
									console.log('授权成功')
									this.doGetLocation(resolve)
								},
								fail: () => {
									console.log('授权失败')
									// 授权失败，引导用户手动开启
									uni.showModal({
										title: '需要定位权限',
										content: '为了获取当前城市天气，需要您授权位置信息。是否前往设置？',
										success: (modalRes) => {
											if (modalRes.confirm) {
												uni.openSetting()
											}
										}
									})
									// 使用默认位置
									resolve({
										latitude: 39.9042,
										longitude: 116.4074
									})
								}
							})
						}
					},
					fail: () => {
						// 获取设置失败，直接尝试定位
						this.doGetLocation(resolve)
					}
				})
			})
		},
		
		// 执行定位
		doGetLocation(resolve) {
			uni.getLocation({
				type: 'gcj02',
				success: (res) => {
					console.log('定位成功:', res)
					resolve({
						latitude: res.latitude,
						longitude: res.longitude
					})
				},
				fail: (err) => {
					console.error('定位失败:', err)
					uni.showToast({
						title: '定位失败，使用默认城市',
						icon: 'none',
						duration: 2000
					})
					// 定位失败，返回默认位置（北京）
					resolve({
						latitude: 39.9042,
						longitude: 116.4074
					})
				}
			})
		},
		
		// 使用默认天气
		useDefaultWeather() {
			this.weather = {
				city: '北京',
				temperature: 18,
				desc: '晴',
				icon: '☀️',
				windLevel: 3,
				humidity: 45,
				airQuality: '优'
			}
		},
		
		// 根据天气描述返回表情符号
		getWeatherEmoji(weather) {
			const weatherMap = {
				'晴': '☀️',
				'多云': '⛅',
				'阴': '☁️',
				'雨': '🌧️',
				'小雨': '🌦️',
				'中雨': '🌧️',
				'大雨': '⛈️',
				'雷阵雨': '⛈️',
				'雪': '❄️',
				'小雪': '🌨️',
				'中雪': '❄️',
				'大雪': '❄️',
				'雾': '🌫️',
				'霾': '😷'
			}
			
			for (let key in weatherMap) {
				if (weather.includes(key)) {
					return weatherMap[key]
				}
			}
			
			return '☀️'
		},
		
		async getDailyRecommendation() {
			try {
				const userStylePrefs = this.$store?.state?.user?.user?.stylePrefs || []
				const zodiacColor = this.$store?.state?.user?.user?.zodiacColor || '天蓝色'
				
				// 如果已经有天气数据，根据天气生成推荐
				const tags = this.getRecommendTagsByTemp(this.weather.temperature)
				
				this.dailyRec = {
					tags: tags,
					style: userStylePrefs[0] || '休闲风',
					luckyColor: zodiacColor,
					tip: this.getWeatherTip(this.weather.temperature, this.weather.desc)
				}
			} catch (error) {
				console.error('获取每日推荐失败:', error)
			}
		},
		
		// 根据天气更新穿搭推荐
		updateRecommendationByWeather(weatherData) {
			const temp = weatherData.temperature
			const weather = weatherData.weather
			
			// 更新推荐标签
			this.dailyRec.tags = this.getRecommendTagsByTemp(temp)
			
			// 更新穿搭建议
			this.dailyRec.tip = weatherData.suggestion || this.getWeatherTip(temp, weather)
		},
		
		// 根据温度生成推荐标签
		getRecommendTagsByTemp(temp) {
			if (temp < 0) {
				return ['羽绒服', '厚毛衣', '围巾', '保暖裤']
			} else if (temp < 10) {
				return ['大衣', '毛衣', '长裤', '靴子']
			} else if (temp < 18) {
				return ['风衣', '卫衣', '长裤', '运动鞋']
			} else if (temp < 25) {
				return ['T恤', '衬衫', '休闲裤', '小白鞋']
			} else if (temp < 30) {
				return ['短袖', '短裤', '连衣裙', '凉鞋']
			} else {
				return ['背心', '短裤', '凉鞋', '防晒衣']
			}
		},
		
		// 生成天气提示
		getWeatherTip(temp, weather) {
			let tip = ''
			
			if (temp < 10) {
				tip = '天气寒冷，注意保暖'
			} else if (temp > 28) {
				tip = '天气炎热，注意防晒和补水'
			} else {
				tip = '温度适宜，适合出行'
			}
			
			if (weather && weather.includes('雨')) {
				tip += '，记得带伞'
			} else if (weather && weather.includes('雪')) {
				tip += '，路面湿滑注意安全'
			}
			
			return tip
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
			console.log('点击了切换城市')
			
			// 城市分组
			const regions = [
				'华北地区',
				'华东地区', 
				'华南地区',
				'西南地区',
				'其他热门'
			]
			
			// 先选择地区
			uni.showActionSheet({
				itemList: regions,
				success: (res) => {
					this.showCityListByRegion(res.tapIndex)
				}
			})
		},
		
		// 根据地区显示城市列表
		showCityListByRegion(regionIndex) {
			const cityGroups = [
				['北京', '天津', '石家庄', '太原'],           // 华北
				['上海', '南京', '杭州', '苏州', '济南'],    // 华东
				['广州', '深圳', '厦门', '福州'],           // 华南
				['成都', '重庆', '昆明', '贵阳'],           // 西南
				['武汉', '西安', '郑州', '长沙', '沈阳']     // 其他
			]
			
			const cities = cityGroups[regionIndex]
			
			uni.showActionSheet({
				itemList: cities,
				success: async (res) => {
					const selectedCity = cities[res.tapIndex]
					console.log('选择了城市:', selectedCity)
					await this.getCityWeather(selectedCity)
				}
			})
		},
		
		// 根据城市名获取天气
		async getCityWeather(cityName) {
			try {
				console.log('开始获取城市天气:', cityName)
				
				uni.showLoading({
					title: '获取天气中...'
				})
				
				const res = await wx.cloud.callFunction({
					name: 'getWeather',
					data: {
						city: cityName
					}
				})
				
				console.log('云函数返回:', res.result)
				uni.hideLoading()
				
				if (res.result.code === 0) {
					const data = res.result.data
					console.log('天气数据:', data)
					
					this.weather = {
						city: data.city,
						temperature: data.temperature,
						tempMax: data.tempMax || data.temperature + 5,
						tempMin: data.tempMin || data.temperature - 3,
						desc: data.weather,
						icon: this.getWeatherEmoji(data.weather),
						windLevel: parseInt(data.windLevel) || 3,
						humidity: parseInt(data.humidity) || 50,
						airQuality: '优'
					}
					
					// 更新推荐
					this.updateRecommendationByWeather(data)
					
					uni.showToast({
						title: `已切换到${cityName}`,
						icon: 'success'
					})
				} else {
					console.error('获取天气失败:', res.result.message)
					uni.showToast({
						title: '获取天气失败',
						icon: 'none'
					})
				}
			} catch (error) {
				console.error('获取城市天气失败:', error)
				uni.hideLoading()
				uni.showToast({
					title: '获取天气失败',
					icon: 'none'
				})
			}
		},
		
		async refreshRecommendation() {
			uni.showLoading({
				title: '刷新中...'
			})
			
			// 刷新天气和推荐
			await this.getWeatherInfo()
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
