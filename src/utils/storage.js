/**
 * 本地存储服务
 * 封装 uni.setStorageSync / uni.getStorageSync
 */

const STORAGE_KEY = 'smart-wardrobe-data'

// 加载所有数据
export function loadAllData() {
  try {
    const data = uni.getStorageSync(STORAGE_KEY)
    if (data) {
      return typeof data === 'string' ? JSON.parse(data) : data
    }
  } catch (e) {
    console.error('加载数据失败:', e)
  }
  return null
}

// 保存所有数据
export function saveAllData(data) {
  try {
    uni.setStorageSync(STORAGE_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('保存数据失败:', e)
  }
}

// 导出数据为 JSON 字符串
export function exportDataToJSON(data) {
  return JSON.stringify({
    ...data,
    exportDate: new Date().toISOString()
  }, null, 2)
}

// 解析导入的 JSON 数据
export function parseImportData(jsonStr) {
  try {
    const data = JSON.parse(jsonStr)
    if (data.clothes && data.categories) {
      return {
        clothes: data.clothes,
        categories: data.categories,
        outfits: data.outfits || []
      }
    }
  } catch (e) {
    console.error('解析导入数据失败:', e)
  }
  return null
}
