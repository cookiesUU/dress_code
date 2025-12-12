<template>
	<view class="masonry-grid">
		<view class="masonry-column" v-for="(column, columnIndex) in columns" :key="columnIndex">
			<view 
				v-for="(item, index) in column" 
				:key="item.id || index"
				class="masonry-item"
			>
				<slot :item="item" :index="index"></slot>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'MasonryGrid',
	props: {
		items: {
			type: Array,
			default: () => []
		},
		columnCount: {
			type: Number,
			default: 2
		}
	},
	data() {
		return {
			columns: []
		}
	},
	watch: {
		items: {
			handler() {
				this.distributeItems()
			},
			immediate: true,
			deep: true
		}
	},
	methods: {
		distributeItems() {
			// 初始化列
			const cols = Array.from({ length: this.columnCount }, () => [])
			
			// 分配items到各列（简单的轮询分配）
			this.items.forEach((item, index) => {
				const columnIndex = index % this.columnCount
				cols[columnIndex].push(item)
			})
			
			this.columns = cols
		}
	}
}
</script>

<style lang="scss" scoped>
.masonry-grid {
	display: flex;
	gap: 20rpx;
	padding: 0 30rpx;
}

.masonry-column {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.masonry-item {
	break-inside: avoid;
}
</style>
