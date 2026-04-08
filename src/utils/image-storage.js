/**
 * 图片文件存储服务
 * 
 * 核心优化：将图片从 Storage（10MB 上限）迁移到文件系统（200MB 上限）
 * Storage 只存储文件路径引用，大幅降低存储压力
 * 
 * 图片链路：选图 → Canvas 缩小尺寸 → compressImage 压缩 → 保存到文件系统 → 返回文件路径
 */

// 图片存储目录
const IMG_DIR = 'wardrobe_images'

/**
 * 获取图片存储基础路径
 */
function getImageBasePath() {
  // #ifdef MP-WEIXIN
  return `${wx.env.USER_DATA_PATH}/${IMG_DIR}`
  // #endif
  // #ifndef MP-WEIXIN
  return ''
  // #endif
}

/**
 * 确保图片目录存在
 */
function ensureImageDir() {
  // #ifdef MP-WEIXIN
  const fs = uni.getFileSystemManager()
  const dirPath = getImageBasePath()
  try {
    fs.accessSync(dirPath)
  } catch (e) {
    try {
      fs.mkdirSync(dirPath, true)
    } catch (err) {
      console.error('[image-storage] 创建图片目录失败:', err)
    }
  }
  // #endif
}

/**
 * 生成图片文件名
 */
function generateImageName() {
  const ts = Date.now().toString(36)
  const rand = Math.random().toString(36).substr(2, 6)
  return `img_${ts}_${rand}.jpg`
}

/**
 * 通过 Canvas 压缩图片尺寸（限制最大宽高为 800px）
 * 返回 Promise<临时文件路径>
 */
function resizeImage(tempPath, maxSize = 800) {
  return new Promise((resolve) => {
    uni.getImageInfo({
      src: tempPath,
      success(info) {
        let { width, height } = info
        // 如果图片尺寸已经够小，直接返回
        if (width <= maxSize && height <= maxSize) {
          resolve(tempPath)
          return
        }
        // 计算缩放比例
        const ratio = Math.min(maxSize / width, maxSize / height)
        const targetW = Math.round(width * ratio)
        const targetH = Math.round(height * ratio)

        // #ifdef MP-WEIXIN
        // 使用离屏 Canvas（微信小程序）
        const canvas = wx.createOffscreenCanvas({ type: '2d', width: targetW, height: targetH })
        const ctx = canvas.getContext('2d')
        const img = canvas.createImage()
        img.onload = () => {
          ctx.drawImage(img, 0, 0, targetW, targetH)
          // 导出为临时文件
          wx.canvasToTempFilePath({
            canvas,
            x: 0,
            y: 0,
            width: targetW,
            height: targetH,
            destWidth: targetW,
            destHeight: targetH,
            fileType: 'jpg',
            quality: 0.8,
            success(res) {
              resolve(res.tempFilePath)
            },
            fail() {
              resolve(tempPath)
            }
          })
        }
        img.onerror = () => {
          resolve(tempPath)
        }
        img.src = tempPath
        // #endif

        // #ifndef MP-WEIXIN
        resolve(tempPath)
        // #endif
      },
      fail() {
        resolve(tempPath)
      }
    })
  })
}

/**
 * 选择并处理图片
 * 完整链路：选图 → 缩小尺寸 → 压缩质量 → 保存到文件系统
 * @returns Promise<string> 图片文件路径（文件系统路径）
 */
export function chooseAndSaveImage() {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        const tempPath = res.tempFilePaths[0]
        processAndSaveImage(tempPath).then(resolve).catch(reject)
      },
      fail(err) {
        reject(err)
      }
    })
  })
}

/**
 * 处理并保存图片到文件系统
 * @param {string} tempPath 临时文件路径
 * @returns Promise<string> 保存后的文件路径
 */
export async function processAndSaveImage(tempPath) {
  // 1. 缩小尺寸（最大 800px）
  const resizedPath = await resizeImage(tempPath, 800)

  // 2. 质量压缩
  const compressedPath = await new Promise((resolve) => {
    uni.compressImage({
      src: resizedPath,
      quality: 50,
      success(res) {
        resolve(res.tempFilePath)
      },
      fail() {
        resolve(resizedPath)
      }
    })
  })

  // 3. 保存到文件系统
  // #ifdef MP-WEIXIN
  ensureImageDir()
  const fileName = generateImageName()
  const savePath = `${getImageBasePath()}/${fileName}`

  return new Promise((resolve) => {
    const fs = uni.getFileSystemManager()
    fs.copyFile({
      srcPath: compressedPath,
      destPath: savePath,
      success() {
        resolve(savePath)
      },
      fail(err) {
        console.error('[image-storage] 保存图片失败:', err)
        // 保存失败回退到 base64（兼容旧逻辑）
        readAsBase64Fallback(compressedPath).then(resolve)
      }
    })
  })
  // #endif

  // #ifndef MP-WEIXIN
  return compressedPath
  // #endif
}

/**
 * 删除图片文件
 * @param {string} imagePath 图片路径
 */
export function deleteImageFile(imagePath) {
  if (!imagePath || !isLocalFilePath(imagePath)) return

  // #ifdef MP-WEIXIN
  try {
    const fs = uni.getFileSystemManager()
    fs.unlink({
      filePath: imagePath,
      fail(err) {
        console.warn('[image-storage] 删除图片失败:', err)
      }
    })
  } catch (e) {
    // 静默失败
  }
  // #endif
}

/**
 * 判断图片路径是否为本地文件系统路径（非 base64）
 */
export function isLocalFilePath(path) {
  if (!path) return false
  return !path.startsWith('data:') && (
    path.includes('usr_') ||
    path.includes('store_') ||
    path.includes(IMG_DIR) ||
    path.startsWith('http://usr') ||
    path.startsWith('wxfile://') ||
    path.startsWith('http://store')
  )
}

/**
 * 判断图片路径是否为 base64 格式
 */
export function isBase64Image(path) {
  return path && path.startsWith('data:image/')
}

/**
 * 将 base64 图片迁移到文件系统
 * @param {string} base64Str base64 图片字符串
 * @returns Promise<string> 新的文件路径
 */
export function migrateBase64ToFile(base64Str) {
  // #ifdef MP-WEIXIN
  if (!isBase64Image(base64Str)) return Promise.resolve(base64Str)

  ensureImageDir()
  const fileName = generateImageName()
  const savePath = `${getImageBasePath()}/${fileName}`

  // 提取纯 base64 数据
  const pure = base64Str.replace(/^data:image\/\w+;base64,/, '')

  return new Promise((resolve) => {
    const fs = uni.getFileSystemManager()
    fs.writeFile({
      filePath: savePath,
      data: pure,
      encoding: 'base64',
      success() {
        resolve(savePath)
      },
      fail(err) {
        console.error('[image-storage] base64 迁移失败:', err)
        resolve(base64Str) // 失败则保留原始 base64
      }
    })
  })
  // #endif

  // #ifndef MP-WEIXIN
  return Promise.resolve(base64Str)
  // #endif
}

/**
 * 批量迁移衣物数据中的 base64 图片到文件系统
 * @param {Array} clothesList 衣物数组
 * @returns Promise<{ migratedCount, totalSize }>
 */
export async function migrateAllImages(clothesList) {
  let migratedCount = 0
  const tasks = []

  for (const item of clothesList) {
    if (isBase64Image(item.image)) {
      tasks.push(
        migrateBase64ToFile(item.image).then(newPath => {
          if (newPath !== item.image) {
            item.image = newPath
            migratedCount++
          }
        })
      )
    }
  }

  // 分批处理，避免同时创建太多文件
  const batchSize = 5
  for (let i = 0; i < tasks.length; i += batchSize) {
    await Promise.all(tasks.slice(i, i + batchSize))
  }

  return { migratedCount }
}

/**
 * 获取图片存储占用空间估算
 * @param {Array} clothesList 衣物数组
 * @returns {{ fileCount, base64Count, estimatedSizeMB }}
 */
export function getImageStorageStats(clothesList) {
  let fileCount = 0
  let base64Count = 0
  let base64Size = 0

  for (const item of clothesList) {
    if (!item.image) continue
    if (isBase64Image(item.image)) {
      base64Count++
      // base64 字符串长度 ≈ 实际字节数 * 4/3，在 JSON 中还会被转义
      base64Size += item.image.length
    } else if (isLocalFilePath(item.image)) {
      fileCount++
    }
  }

  return {
    fileCount,
    base64Count,
    estimatedBase64SizeMB: (base64Size / 1024 / 1024).toFixed(2)
  }
}

/**
 * base64 回退（保存图片到文件系统失败时使用）
 */
function readAsBase64Fallback(filePath) {
  return new Promise((resolve) => {
    // #ifdef MP-WEIXIN
    const fs = uni.getFileSystemManager()
    fs.readFile({
      filePath,
      encoding: 'base64',
      success(data) {
        const suffix = filePath.split('.').pop() || 'jpg'
        resolve(`data:image/${suffix};base64,${data.data}`)
      },
      fail() {
        resolve(filePath)
      }
    })
    // #endif
    // #ifndef MP-WEIXIN
    resolve(filePath)
    // #endif
  })
}
