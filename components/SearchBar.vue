<template>
	<view class="search-bar">
		<view class="search-input-wrapper">
			<text class="search-icon">🔍</text>
			<input 
				class="search-input" 
				type="text" 
				:placeholder="placeholder"
				:value="value"
				@input="onInput"
				@confirm="onSearch"
			/>
			<text v-if="value" class="clear-icon" @click="onClear">✕</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'SearchBar',
	props: {
		placeholder: {
			type: String,
			default: '搜索穿搭风格、单品（如：蓬蓬裙）'
		},
		value: {
			type: String,
			default: ''
		}
	},
	methods: {
		onInput(e) {
			this.$emit('input', e.detail.value)
		},
		onSearch() {
			this.$emit('search', this.value)
		},
		onClear() {
			this.$emit('input', '')
			this.$emit('clear')
		}
	}
}
</script>

<style lang="scss" scoped>
.search-bar {
	padding: 0 30rpx;
	margin-bottom: 20rpx;
}

.search-input-wrapper {
	display: flex;
	align-items: center;
	padding: 20rpx 30rpx;
	background: #F5F5F5;
	border-radius: 50rpx;
	
	.search-icon {
		font-size: 32rpx;
		margin-right: 16rpx;
		opacity: 0.5;
	}
	
	.search-input {
		flex: 1;
		font-size: 28rpx;
		color: #333;
		
		&::placeholder {
			color: #999;
		}
	}
	
	.clear-icon {
		font-size: 32rpx;
		color: #999;
		margin-left: 16rpx;
		padding: 0 10rpx;
	}
}
</style>
