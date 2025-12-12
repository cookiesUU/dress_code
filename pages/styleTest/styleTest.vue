<template>
	<view class="style-test-page">
		<!-- 问卷模式 -->
		<view v-if="!showResult" class="questionnaire-section">
			<!-- 进度条 -->
			<view class="progress-wrapper">
				<text class="progress-text">问题 {{ currentQuestion + 1 }}/{{ questions.length }}</text>
				<text class="progress-percent">{{ Math.round(((currentQuestion + 1) / questions.length) * 100) }}%</text>
			</view>
			<view class="progress-bar">
				<view class="progress-fill" :style="{ width: ((currentQuestion + 1) / questions.length * 100) + '%' }"></view>
			</view>
			
			<!-- 问题 -->
			<view class="question-wrapper">
				<text class="question-title">{{ questions[currentQuestion].title }}</text>
				
				<view class="options-list">
					<view 
						v-for="(option, index) in questions[currentQuestion].options" 
						:key="index"
						class="option-item"
						@click="selectOption(option)"
					>
						<text class="option-text">{{ option.text }}</text>
						<text class="arrow">›</text>
					</view>
				</view>
			</view>
		</view>
		
		<!-- 结果展示 -->
		<view v-else class="result-section">
			<view class="result-header">
				<view class="success-icon">
					<text class="checkmark">✓</text>
				</view>
				<text class="result-title">测评完成！</text>
				<text class="result-subtitle">你的风格类型是</text>
			</view>
			
			<view class="style-result-card">
				<text class="style-name">{{ result.styleName }}</text>
				<text class="style-desc">{{ result.styleDesc }}</text>
				
				<view class="keywords-section">
					<text class="section-label">风格关键词</text>
					<view class="keywords-list">
						<text 
							v-for="(keyword, index) in result.keywords" 
							:key="index"
							class="keyword-tag"
						>
							{{ keyword }}
						</text>
					</view>
				</view>
				
				<view class="recommendations-section">
					<text class="section-label">推荐单品</text>
					<view class="recommendations-grid">
						<view 
							v-for="(item, index) in result.recommendItems" 
							:key="index"
							class="recommend-item"
						>
							<text>{{ item }}</text>
						</view>
					</view>
				</view>
			</view>
			
			<view class="action-buttons">
				<view class="btn-secondary" @click="retakeTest">
					<text>重新测评</text>
				</view>
				<view class="btn-primary" @click="viewRecommendations">
					<text>查看推荐穿搭</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			currentQuestion: 0,
			showResult: false,
			answers: [],
			questions: [
				{
					title: '你最喜欢的休闲活动是？',
					options: [
						{ text: '户外运动', value: 'sporty' },
						{ text: '咖啡馆阅读', value: 'minimal' },
						{ text: '逛街购物', value: 'trendy' },
						{ text: '看展览', value: 'artistic' }
					]
				},
				{
					title: '你更倾向于哪种颜色？',
					options: [
						{ text: '黑白灰中性色', value: 'minimal' },
						{ text: '明亮鲜艳色彩', value: 'trendy' },
						{ text: '大地色系', value: 'classic' },
						{ text: '柔和莫兰迪色', value: 'elegant' }
					]
				},
				{
					title: '你的日常通勤装是？',
					options: [
						{ text: '正装西装', value: 'business' },
						{ text: 'T恤牛仔裤', value: 'casual' },
						{ text: '连衣裙', value: 'elegant' },
						{ text: '运动装', value: 'sporty' }
					]
				},
				{
					title: '你更喜欢哪种面料？',
					options: [
						{ text: '棉麻天然面料', value: 'natural' },
						{ text: '丝绸缎面', value: 'elegant' },
						{ text: '功能性运动面料', value: 'sporty' },
						{ text: '牛仔帆布', value: 'casual' }
					]
				},
				{
					title: '你的配饰选择偏好？',
					options: [
						{ text: '简约无装饰', value: 'minimal' },
						{ text: '个性夸张饰品', value: 'trendy' },
						{ text: '经典款手表包包', value: 'classic' },
						{ text: '精致小巧饰品', value: 'elegant' }
					]
				}
			],
			result: {
				styleName: '极简主义',
				styleDesc: '你喜欢简洁利落的线条，偏爱基础款和中性色调。追求品质而非数量，注重细节和剪裁。',
				keywords: ['极简', 'Clean Fit', '基础款', '高级感'],
				recommendItems: ['白色T恤', '黑色阔腿裤', '针织开衫', '简约手袋']
			}
		}
	},
	methods: {
		selectOption(option) {
			this.answers.push(option.value)
			
			if (this.currentQuestion < this.questions.length - 1) {
				this.currentQuestion++
			} else {
				// 完成问卷，计算结果
				this.calculateResult()
			}
		},
		
		calculateResult() {
			// 统计答案中出现最多的风格类型
			const styleCount = {}
			this.answers.forEach(answer => {
				styleCount[answer] = (styleCount[answer] || 0) + 1
			})
			
			// 找出最多的风格
			let maxCount = 0
			let dominantStyle = 'minimal'
			Object.keys(styleCount).forEach(style => {
				if (styleCount[style] > maxCount) {
					maxCount = styleCount[style]
					dominantStyle = style
				}
			})
			
			// 根据风格类型设置结果
			const styleResults = {
				minimal: {
					styleName: '极简主义',
					styleDesc: '你喜欢简洁利落的线条，偏爱基础款和中性色调。追求品质而非数量，注重细节和剪裁。',
					keywords: ['极简', 'Clean Fit', '基础款', '高级感'],
					recommendItems: ['白色T恤', '黑色阔腿裤', '针织开衫', '简约手袋']
				},
				sporty: {
					styleName: '运动休闲',
					styleDesc: '你追求舒适和功能性，喜欢运动风格的服装。注重面料的透气性和活动自由度。',
					keywords: ['运动系', '舒适', '功能性', '活力'],
					recommendItems: ['运动卫衣', '运动裤', '跑鞋', '运动背包']
				},
				trendy: {
					styleName: 'Y2K潮流',
					styleDesc: '你喜欢跟随潮流，大胆尝试新鲜元素。色彩明亮，设计感强，充满个性。',
					keywords: ['Y2K', '潮流', '个性', '时尚'],
					recommendItems: ['彩色上衣', '低腰裤', '厚底鞋', '个性配饰']
				},
				elegant: {
					styleName: '优雅知性',
					styleDesc: '你偏爱优雅精致的风格，注重细节和品质。喜欢柔和的色彩和女性化的剪裁。',
					keywords: ['优雅', '知性', '精致', '女性化'],
					recommendItems: ['连衣裙', '高跟鞋', '珍珠项链', '手拿包']
				},
				classic: {
					styleName: '经典永恒',
					styleDesc: '你偏好经典款式，注重品质和耐用性。选择不过时的设计，追求稳重大方。',
					keywords: ['经典', '永恒', '质感', '大方'],
					recommendItems: ['白衬衫', '西装外套', '牛仔裤', '乐福鞋']
				},
				business: {
					styleName: '商务专业',
					styleDesc: '你的穿搭以专业和正式为主，注重职场形象。选择剪裁得体、颜色稳重的服装。',
					keywords: ['商务', '专业', '正式', '干练'],
					recommendItems: ['西装套装', '衬衫', '皮鞋', '公文包']
				},
				casual: {
					styleName: '休闲随性',
					styleDesc: '你喜欢轻松随性的穿搭，注重舒适度。偏爱棉质面料和宽松版型。',
					keywords: ['休闲', '随性', '舒适', '自在'],
					recommendItems: ['T恤', '牛仔裤', '帆布鞋', '背包']
				}
			}
			
			this.result = styleResults[dominantStyle] || styleResults.minimal
			
			// 保存结果到store
			if (this.$store) {
				this.$store.commit('user/SET_STYLE_PREFS', this.result.keywords.slice(0, 3))
			}
			
			this.showResult = true
		},
		
		retakeTest() {
			this.currentQuestion = 0
			this.showResult = false
			this.answers = []
		},
		
		viewRecommendations() {
			// 跳转到首页查看推荐
			uni.switchTab({
				url: '/pages/home/home'
			})
		}
	}
}
</script>

<style lang="scss" scoped>
.style-test-page {
	min-height: 100vh;
	background: #F8F8F8;
	padding: 40rpx;
}

// 问卷部分
.questionnaire-section {
	.progress-wrapper {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 20rpx;
		
		.progress-text {
			font-size: 28rpx;
			color: #666;
		}
		
		.progress-percent {
			font-size: 28rpx;
			color: #7C3AED;
			font-weight: 500;
		}
	}
	
	.progress-bar {
		height: 12rpx;
		background: #E5E5E5;
		border-radius: 6rpx;
		margin-bottom: 60rpx;
		overflow: hidden;
		
		.progress-fill {
			height: 100%;
			background: linear-gradient(90deg, #7C3AED 0%, #C364F9 100%);
			border-radius: 6rpx;
			transition: width 0.3s ease;
		}
	}
	
	.question-wrapper {
		.question-title {
			display: block;
			font-size: 40rpx;
			font-weight: 500;
			color: #333;
			margin-bottom: 60rpx;
			line-height: 1.4;
		}
		
		.options-list {
			.option-item {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 40rpx 30rpx;
				margin-bottom: 24rpx;
				background: white;
				border-radius: 24rpx;
				border: 2rpx solid #F0F0F0;
				
				&:active {
					background: #F8F8F8;
					border-color: #7C3AED;
				}
				
				.option-text {
					font-size: 32rpx;
					color: #333;
				}
				
				.arrow {
					font-size: 40rpx;
					color: #CCC;
				}
			}
		}
	}
}

// 结果部分
.result-section {
	.result-header {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 40rpx;
		
		.success-icon {
			width: 120rpx;
			height: 120rpx;
			border-radius: 50%;
			background: linear-gradient(135deg, #7C3AED 0%, #C364F9 100%);
			display: flex;
			align-items: center;
			justify-content: center;
			margin-bottom: 30rpx;
			box-shadow: 0 8rpx 24rpx rgba(124, 58, 237, 0.3);
			
			.checkmark {
				font-size: 60rpx;
				color: white;
				font-weight: bold;
			}
		}
		
		.result-title {
			font-size: 48rpx;
			font-weight: bold;
			color: #333;
			margin-bottom: 16rpx;
		}
		
		.result-subtitle {
			font-size: 28rpx;
			color: #999;
		}
	}
	
	.style-result-card {
		background: white;
		padding: 50rpx;
		border-radius: 32rpx;
		margin-bottom: 40rpx;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
		
		.style-name {
			display: block;
			font-size: 52rpx;
			font-weight: bold;
			color: #7C3AED;
			text-align: center;
			margin-bottom: 24rpx;
		}
		
		.style-desc {
			display: block;
			font-size: 28rpx;
			color: #666;
			line-height: 1.6;
			text-align: center;
			margin-bottom: 40rpx;
		}
		
		.keywords-section,
		.recommendations-section {
			margin-bottom: 40rpx;
			
			&:last-child {
				margin-bottom: 0;
			}
			
			.section-label {
				display: block;
				font-size: 26rpx;
				color: #999;
				margin-bottom: 20rpx;
			}
		}
		
		.keywords-list {
			display: flex;
			flex-wrap: wrap;
			gap: 16rpx;
			
			.keyword-tag {
				padding: 14rpx 28rpx;
				background: linear-gradient(135deg, #7C3AED 0%, #C364F9 100%);
				color: white;
				border-radius: 30rpx;
				font-size: 26rpx;
			}
		}
		
		.recommendations-grid {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: 20rpx;
			
			.recommend-item {
				padding: 24rpx;
				background: #F8F8F8;
				border-radius: 16rpx;
				text-align: center;
				font-size: 28rpx;
				color: #333;
			}
		}
	}
	
	.action-buttons {
		display: flex;
		gap: 20rpx;
		
		.btn-secondary,
		.btn-primary {
			flex: 1;
			height: 88rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 44rpx;
			font-size: 30rpx;
			font-weight: 500;
		}
		
		.btn-secondary {
			background: white;
			border: 2rpx solid #7C3AED;
			color: #7C3AED;
		}
		
		.btn-primary {
			background: linear-gradient(135deg, #7C3AED 0%, #C364F9 100%);
			color: white;
		}
	}
}
</style>
