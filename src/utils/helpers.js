/**
 * 工具函数模块
 */

// 生成唯一 ID
export function genId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6)
}

// 颜色映射
export const colorMap = [
  { name: '黑色', hex: '#333333' },
  { name: '白色', hex: '#f5f5f5' },
  { name: '灰色', hex: '#999999' },
  { name: '红色', hex: '#e74c3c' },
  { name: '粉色', hex: '#e8a0bf' },
  { name: '橙色', hex: '#e67e22' },
  { name: '黄色', hex: '#f1c40f' },
  { name: '绿色', hex: '#27ae60' },
  { name: '蓝色', hex: '#3498db' },
  { name: '紫色', hex: '#9b59b6' },
  { name: '棕色', hex: '#8B4513' },
  { name: '米色', hex: '#F5F5DC' },
  { name: '卡其色', hex: '#C3B091' },
  { name: '藏青色', hex: '#003153' }
]

// 获取颜色 hex 值
export function getColorHex(name) {
  const c = colorMap.find(x => x.name === name)
  return c ? c.hex : '#cccccc'
}

// 常量
export const seasons = ['春', '夏', '秋', '冬']
export const scenes = ['通勤', '约会', '休闲', '运动', '旅行', '正式', '居家']
export const styles = ['简约', '韩系', '日系', '法式', '甜美', '复古', '中性', '街头', '学院', '商务']

// 默认分类（一级 + 二级）
export const defaultCategories = [
  { id: 'cat_1', name: '上衣', parentId: null, children: [
    { id: 'cat_1_1', name: 'T恤', parentId: 'cat_1' },
    { id: 'cat_1_2', name: '打底', parentId: 'cat_1' },
    { id: 'cat_1_3', name: '毛衣', parentId: 'cat_1' },
    { id: 'cat_1_4', name: '背心', parentId: 'cat_1' },
    { id: 'cat_1_5', name: '衬衫', parentId: 'cat_1' },
    { id: 'cat_1_6', name: '卫衣', parentId: 'cat_1' },
  ]},
  { id: 'cat_2', name: '裤子', parentId: null, children: [
    { id: 'cat_2_1', name: '牛仔裤', parentId: 'cat_2' },
    { id: 'cat_2_2', name: '休闲裤', parentId: 'cat_2' },
    { id: 'cat_2_3', name: '打底裤', parentId: 'cat_2' },
    { id: 'cat_2_4', name: '阔腿裤', parentId: 'cat_2' },
    { id: 'cat_2_5', name: '短裤', parentId: 'cat_2' },
  ]},
  { id: 'cat_3', name: '裙子', parentId: null, children: [
    { id: 'cat_3_1', name: '半身裙', parentId: 'cat_3' },
    { id: 'cat_3_2', name: '连衣裙', parentId: 'cat_3' },
    { id: 'cat_3_3', name: '短裙', parentId: 'cat_3' },
  ]},
  { id: 'cat_4', name: '外套', parentId: null, children: [
    { id: 'cat_4_1', name: '大衣', parentId: 'cat_4' },
    { id: 'cat_4_2', name: '羽绒服', parentId: 'cat_4' },
    { id: 'cat_4_3', name: '风衣', parentId: 'cat_4' },
    { id: 'cat_4_4', name: '夹克', parentId: 'cat_4' },
    { id: 'cat_4_5', name: '西装', parentId: 'cat_4' },
  ]},
  { id: 'cat_5', name: '内搭', parentId: null, children: [
    { id: 'cat_5_1', name: '秋衣', parentId: 'cat_5' },
    { id: 'cat_5_2', name: '保暖内衣', parentId: 'cat_5' },
  ]},
]

// 将树状分类展平为一维数组（兼容旧版本）
export function flattenCategories(cats) {
  const result = []
  cats.forEach(cat => {
    result.push({ id: cat.id, name: cat.name, parentId: cat.parentId || null })
    if (cat.children && cat.children.length > 0) {
      cat.children.forEach(child => {
        result.push({ id: child.id, name: child.name, parentId: child.parentId })
      })
    }
  })
  return result
}

// 获取所有一级分类
export function getTopCategories(flatCats) {
  return flatCats.filter(c => !c.parentId)
}

// 获取某一级分类下的所有二级分类
export function getSubCategories(flatCats, parentId) {
  return flatCats.filter(c => c.parentId === parentId)
}

// 显示 Toast
export function showToast(msg, type = 'success') {
  const iconMap = {
    success: 'success',
    error: 'error',
    info: 'none'
  }
  uni.showToast({
    title: msg,
    icon: iconMap[type] || 'none',
    duration: 2000
  })
}

// 确认弹窗
export function showConfirm(content, title = '提示') {
  return new Promise((resolve) => {
    uni.showModal({
      title,
      content,
      confirmColor: '#e8a0bf',
      success(res) {
        resolve(res.confirm)
      }
    })
  })
}

// 格式化日期
export function formatDate(date) {
  if (!date) return ''
  if (typeof date === 'string') return date.slice(0, 10)
  const d = new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// 获取今天日期字符串
export function getToday() {
  return formatDate(new Date())
}
