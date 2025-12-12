/**
 * 变换数学计算工具
 * 用于试穿功能中的图层变换计算
 */

/**
 * 计算两点之间的距离
 */
export function distance(p1, p2) {
	const dx = p2.x - p1.x
	const dy = p2.y - p1.y
	return Math.sqrt(dx * dx + dy * dy)
}

/**
 * 计算两点之间的角度
 */
export function angle(p1, p2) {
	return Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI
}

/**
 * 矩阵变换
 */
export function matrixTransform(x, y, transform) {
	const { dx, dy, scale, rotation } = transform
	const rad = rotation * Math.PI / 180
	
	// 先缩放
	let nx = x * scale
	let ny = y * scale
	
	// 再旋转
	const cos = Math.cos(rad)
	const sin = Math.sin(rad)
	const rx = nx * cos - ny * sin
	const ry = nx * sin + ny * cos
	
	// 最后平移
	return {
		x: rx + dx,
		y: ry + dy
	}
}

/**
 * 获取设备像素比
 */
export function getDevicePixelRatio() {
	return uni.getSystemInfoSync().pixelRatio || 1
}

/**
 * 将rpx转换为px
 */
export function rpxToPx(rpx) {
	const systemInfo = uni.getSystemInfoSync()
	return rpx * systemInfo.windowWidth / 750
}

/**
 * 将px转换为rpx
 */
export function pxToRpx(px) {
	const systemInfo = uni.getSystemInfoSync()
	return px * 750 / systemInfo.windowWidth
}

/**
 * 限制数值范围
 */
export function clamp(value, min, max) {
	return Math.min(Math.max(value, min), max)
}

/**
 * 计算边界框
 */
export function getBoundingBox(width, height, transform) {
	const { dx, dy, scale, rotation } = transform
	const rad = rotation * Math.PI / 180
	
	const cos = Math.abs(Math.cos(rad))
	const sin = Math.abs(Math.sin(rad))
	
	const newWidth = (width * cos + height * sin) * scale
	const newHeight = (width * sin + height * cos) * scale
	
	return {
		x: dx - newWidth / 2,
		y: dy - newHeight / 2,
		width: newWidth,
		height: newHeight
	}
}

/**
 * 检测点是否在矩形内
 */
export function isPointInRect(point, rect) {
	return point.x >= rect.x && 
		   point.x <= rect.x + rect.width &&
		   point.y >= rect.y && 
		   point.y <= rect.y + rect.height
}

/**
 * 获取Canvas缩放比例（用于高清显示）
 */
export function getCanvasScale() {
	const pixelRatio = getDevicePixelRatio()
	return Math.min(pixelRatio, 2) // 最大2倍，避免性能问题
}

export default {
	distance,
	angle,
	matrixTransform,
	getDevicePixelRatio,
	rpxToPx,
	pxToRpx,
	clamp,
	getBoundingBox,
	isPointInRect,
	getCanvasScale
}
