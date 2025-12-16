# SVG图标CSS样式指南

所有SVG文件已复制到 `/static/icons/` 目录下。

## 使用方式

将表情符号替换为：
```vue
<image class="icon-class-name" src="/static/icons/xxx.svg" mode="aspectFit"></image>
```

## 各页面SVG CSS样式

### 1. home/home.vue

**空状态图标** (👗 → clothespress.svg)
```css
.empty-icon {
	width: 120rpx;
	height: 120rpx;
	margin-bottom: 30rpx;
	opacity: 0.3;
}
```

---

### 2. login/login.vue

**Logo图标** (👗 → clothespress.svg)
```css
.logo {
	width: 120rpx;
	height: 120rpx;
	display: block;
	margin-bottom: 20rpx;
}
```

**环境提示区域** (💡 → hint.svg)
```css
.env-tips {
	margin-top: 20rpx;
	padding: 20rpx 30rpx;
	background: rgba(255, 255, 255, 0.9);
	border-radius: 15rpx;
	max-width: 600rpx;
	display: flex;
	align-items: center;
	gap: 10rpx;
}

.hint-icon {
	width: 32rpx;
	height: 32rpx;
	flex-shrink: 0;
}
```

**系统诊断** (🔧 → setting.svg)
```css
.debug-entry {
	margin-top: 20rpx;
	padding: 20rpx;
	text-align: center;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10rpx;
}

.setting-icon {
	width: 32rpx;
	height: 32rpx;
}
```

---

### 3. upload/upload.vue

**相册和相机图标** (🖼️ → photo.svg, 📷 → camera.svg)
```css
.option-icon {
	display: block;
	width: 80rpx;
	height: 80rpx;
	margin-bottom: 20rpx;
}
```

---

### 4. wardrobe/wardrobe.vue

**统计按钮图标** (📊 → statistic.svg)
```css
.stats-icon-btn {
	width: 56rpx;
	height: 56rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #F5F5F5;
	border-radius: 50%;
	margin-left: 20rpx;
	
	&:active {
		background: #E5E5E5;
	}
}

.stats-icon {
	width: 32rpx;
	height: 32rpx;
}
```

**虚拟试穿卡片图标** (👔 → clothespress.svg)
```css
.card-icon {
	width: 100rpx;
	height: 100rpx;
	margin-bottom: 20rpx;
}
```

**上传按钮图标** (📷 → camera.svg, 🖼️ → photo.svg)
```css
.upload-btn {
	.icon {
		width: 48rpx;
		height: 48rpx;
	}
}
```

**查看详细统计** (📊 → statistic.svg)
```css
.stats-action {
	.icon {
		width: 32rpx;
		height: 32rpx;
	}
}
```

**删除按钮** (🗑️ → 可保留表情或使用自定义图标)
```css
.action-btn.delete {
	/* 如果使用SVG图标 */
	.delete-icon {
		width: 24rpx;
		height: 24rpx;
	}
}
```

---

### 5. profile/profile.vue

**个人资料图标** (👤 → user.svg)
```css
.card-header {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 24rpx;
	padding-bottom: 24rpx;
	border-bottom: 1rpx solid #F0F0F0;
	
	.icon {
		width: 32rpx;
		height: 32rpx;
	}
}
```

**菜单图标** (❤️ → like.svg, ⚙️ → setting.svg)
```css
.menu-icon {
	width: 36rpx;
	height: 36rpx;
	margin-right: 20rpx;
	flex-shrink: 0;
}
```

**退出登录按钮图标** (如需SVG)
```css
.logout-btn {
	.icon {
		width: 32rpx;
		height: 32rpx;
	}
}
```

---

### 6. admin/admin.vue

**菜单图标** (👥 → user.svg, 👔 → clothespress.svg, 📊 → statistic.svg, ⚙️ → setting.svg)
```css
.menu-icon {
	width: 48rpx;
	height: 48rpx;
	margin-right: 20rpx;
	flex-shrink: 0;
}
```

---

### 7. outfitDetail/outfitDetail.vue

**收藏图标** (❤️ → like.svg, 🤍 → shoucang.svg)
```css
.action-btn {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #F5F5F5;
	border-radius: 50%;
	
	&:active {
		background: #E5E5E5;
	}
}

.favorite-icon {
	width: 32rpx;
	height: 32rpx;
}
```

**分享图标** (🔗 → charulianjie.svg 或保留表情)
```css
.share-icon {
	width: 32rpx;
	height: 32rpx;
}
```

---

### 8. tryon/tryon.vue

**上传图标** (👤 → user.svg, 👔 → clothespress.svg)
```css
.upload-icon {
	width: 60rpx;
	height: 60rpx;
	margin-bottom: 10rpx;
}
```

---

### 9. wardrobeStats/wardrobeStats.vue

**统计卡片图标** (👔 → clothespress.svg, 📈 → statistic.svg, 📊 → statistic.svg, 💰 → 保留表情)
```css
.card-icon {
	width: 40rpx;
	height: 40rpx;
	margin-bottom: 16rpx;
}
```

**章节图标** (📊 → statistic.svg, 💡 → hint.svg)
```css
.section-icon {
	width: 32rpx;
	height: 32rpx;
}
```

---

## SVG图标文件映射表

| 表情符号 | SVG文件名 | 用途 |
|---------|----------|------|
| 👗 | clothespress.svg | 衣柜/衣服 |
| 👔 | clothespress.svg | 衣服/服装 |
| 📷 | camera.svg | 相机/拍照 |
| 🖼️ | photo.svg | 照片/相册 |
| 👤 | user.svg 或 person.svg | 用户/个人 |
| 👥 | user.svg | 用户管理 |
| ❤️ | like.svg | 喜欢/收藏 |
| 🤍 | shoucang.svg | 收藏 |
| 🔍 | search.svg | 搜索 |
| ⚙️ | setting.svg | 设置 |
| 📊 | statistic.svg | 统计 |
| 💡 | hint.svg | 提示/建议 |
| 🏠 | home.svg | 首页 |
| 🔧 | setting.svg | 工具/设置 |
| 🔗 | charulianjie.svg | 链接 |
| 🎨 | color.svg | 颜色/设计 |
| 🧍 | stand.svg | 站立/人物 |
| 📐 | sanjiaochi.svg | 三角尺/测量 |
| 🔄 | refresh.svg | 刷新 |
| 📍 | location.svg | 定位 |

---

## 通用样式建议

### 图标容器
```css
.icon-container {
	display: flex;
	align-items: center;
	justify-content: center;
}
```

### 带间距的图标
```css
.icon-with-text {
	display: flex;
	align-items: center;
	gap: 10rpx;
	
	.icon {
		width: 32rpx;
		height: 32rpx;
		flex-shrink: 0;
	}
}
```

### 圆形图标按钮
```css
.icon-btn {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #F5F5F5;
	border-radius: 50%;
	
	&:active {
		background: #E5E5E5;
	}
	
	.icon {
		width: 32rpx;
		height: 32rpx;
	}
}
```

---

## 注意事项

1. **图片路径**: 所有SVG路径使用 `/static/icons/xxx.svg`
2. **mode属性**: `<image>` 标签使用 `mode="aspectFit"` 保持图标比例
3. **尺寸规范**:
   - 小图标: 24-32rpx
   - 中等图标: 48rpx
   - 大图标: 60-80rpx
   - 特大图标: 100-120rpx
4. **flex-shrink**: 在flex布局中的图标建议添加 `flex-shrink: 0` 防止被压缩
5. **间距**: 使用 `gap` 属性设置图标与文字间距，通常为 8-12rpx

---

## 替换步骤示例

### 原代码（表情符号）
```vue
<text class="icon">👗</text>
```

### 替换后（SVG）
```vue
<image class="icon" src="/static/icons/clothespress.svg" mode="aspectFit"></image>
```

### CSS调整
```css
/* 原样式 */
.icon {
	font-size: 32rpx;
}

/* 新样式 */
.icon {
	width: 32rpx;
	height: 32rpx;
}
```
