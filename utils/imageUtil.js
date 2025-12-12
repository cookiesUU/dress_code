/**
 * 图片处理工具
 */

/**
 * 压缩图片
 * @param {String} filePath - 图片路径
 * @param {Number} quality - 压缩质量 0-100
 * @returns {Promise} 返回压缩后的临时文件路径
 */
export function compressImage(filePath, quality = 80) {
	return new Promise((resolve, reject) => {
		uni.compressImage({
			src: filePath,
			quality,
			success: (res) => {
				resolve(res.tempFilePath)
			},
			fail: (err) => {
				reject(err)
			}
		})
	})
}

/**
 * 选择图片
 * @param {Object} options - 选择选项
 * @returns {Promise} 返回选择的图片路径数组
 */
export function chooseImage(options = {}) {
	const defaultOptions = {
		count: 1,
		sizeType: ['compressed'],
		sourceType: ['album', 'camera']
	}
	
	return new Promise((resolve, reject) => {
		uni.chooseImage({
			...defaultOptions,
			...options,
			success: (res) => {
				resolve(res.tempFilePaths)
			},
			fail: (err) => {
				reject(err)
			}
		})
	})
}

/**
 * 保存图片到相册
 * @param {String} filePath - 图片路径
 * @returns {Promise}
 */
export function saveImageToPhotosAlbum(filePath) {
	return new Promise((resolve, reject) => {
		uni.saveImageToPhotosAlbum({
			filePath,
			success: () => {
				resolve()
				uni.showToast({
					title: '保存成功',
					icon: 'success'
				})
			},
			fail: (err) => {
				reject(err)
				if (err.errMsg.indexOf('auth deny') !== -1) {
					uni.showModal({
						title: '提示',
						content: '需要您授权保存相册',
						success: (modalRes) => {
							if (modalRes.confirm) {
								uni.openSetting()
							}
						}
					})
				}
			}
		})
	})
}

/**
 * 获取图片信息
 * @param {String} src - 图片路径
 * @returns {Promise}
 */
export function getImageInfo(src) {
	return new Promise((resolve, reject) => {
		uni.getImageInfo({
			src,
			success: (res) => {
				resolve(res)
			},
			fail: (err) => {
				reject(err)
			}
		})
	})
}

/**
 * 预览图片
 * @param {Array} urls - 图片地址列表
 * @param {Number} current - 当前显示图片的索引
 */
export function previewImage(urls, current = 0) {
	uni.previewImage({
		urls,
		current
	})
}

export default {
	compressImage,
	chooseImage,
	saveImageToPhotosAlbum,
	getImageInfo,
	previewImage
}
