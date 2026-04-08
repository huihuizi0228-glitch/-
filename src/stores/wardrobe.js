import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { loadAllData, saveAllData } from '../utils/storage'
import { genId, defaultCategories, flattenCategories, getTopCategories, getSubCategories, styles as defaultStyles, colorMap as defaultColorMap } from '../utils/helpers'
import { migrateAllImages, deleteImageFile, getImageStorageStats, isBase64Image } from '../utils/image-storage'

// 旧分类 -> 新一级/二级分类的映射表
const OLD_TO_NEW_MAP = {
  '上衣': { parent: '上衣' },
  'T恤': { parent: '上衣', sub: 'T恤' },
  '打底': { parent: '上衣', sub: '打底' },
  '毛衣': { parent: '上衣', sub: '毛衣' },
  '背心': { parent: '上衣', sub: '背心' },
  '衬衫': { parent: '上衣', sub: '衬衫' },
  '卫衣': { parent: '上衣', sub: '卫衣' },
  '裤子': { parent: '裤子' },
  '牛仔裤': { parent: '裤子', sub: '牛仔裤' },
  '休闲裤': { parent: '裤子', sub: '休闲裤' },
  '打底裤': { parent: '裤子', sub: '打底裤' },
  '阔腿裤': { parent: '裤子', sub: '阔腿裤' },
  '短裤': { parent: '裤子', sub: '短裤' },
  '半身裙': { parent: '裙子', sub: '半身裙' },
  '连衣裙': { parent: '裙子', sub: '连衣裙' },
  '短裙': { parent: '裙子', sub: '短裙' },
  '裙子': { parent: '裙子' },
  '大衣': { parent: '外套', sub: '大衣' },
  '羽绒服': { parent: '外套', sub: '羽绒服' },
  '风衣': { parent: '外套', sub: '风衣' },
  '夹克': { parent: '外套', sub: '夹克' },
  '西装': { parent: '外套', sub: '西装' },
  '外套': { parent: '外套' },
  '秋衣': { parent: '内搭', sub: '秋衣' },
  '保暖内衣': { parent: '内搭', sub: '保暖内衣' },
  '内搭': { parent: '内搭' },
}

/**
 * 迁移旧版扁平分类到新版一级/二级分类结构
 * 
 * 检测条件（满足任一即触发迁移）：
 * 1. 分类数组中所有项都没有 parentId 字段
 * 2. 分类数组中没有任何 parentId 为非 null 的项（即没有真正的二级分类）
 * 3. 二级分类的名称（如 半身裙/连衣裙/毛衣 等）出现在一级分类位置
 */
function migrateCategories(oldCats, clothesList) {
  // 判断是否需要迁移
  const needsMigration = detectNeedsMigration(oldCats)
  if (!needsMigration) return oldCats

  console.log('[wardrobe] 检测到旧分类数据，开始迁移为一级/二级结构...')

  // 生成新的默认分类结构
  const newFlat = flattenCategories(defaultCategories)
  const idMapping = {} // 旧id -> 新id

  oldCats.forEach(oldCat => {
    const mapping = OLD_TO_NEW_MAP[oldCat.name]
    if (mapping) {
      if (mapping.sub) {
        // 旧分类映射为二级分类
        const newSub = newFlat.find(c => c.name === mapping.sub && c.parentId)
        if (newSub) {
          idMapping[oldCat.id] = newSub.id
        }
      } else {
        // 旧分类映射为一级分类
        const newTop = newFlat.find(c => c.name === mapping.parent && !c.parentId)
        if (newTop) {
          idMapping[oldCat.id] = newTop.id
        }
      }
    }
  })

  // 处理用户自定义的旧分类（不在映射表中的）：保留为一级分类
  oldCats.forEach(oldCat => {
    if (!idMapping[oldCat.id]) {
      newFlat.push({ id: oldCat.id, name: oldCat.name, parentId: null })
      idMapping[oldCat.id] = oldCat.id
    }
  })

  // 更新衣物的 categoryId
  if (clothesList) {
    clothesList.forEach(c => {
      if (c.categoryId && idMapping[c.categoryId]) {
        c.categoryId = idMapping[c.categoryId]
      }
    })
  }

  console.log('[wardrobe] 分类迁移完成，共 ' + newFlat.length + ' 个分类')
  return newFlat
}

/**
 * 检测是否需要迁移
 * 核心逻辑：如果"应该是二级分类的名称"出现在了一级（parentId 为 null/undefined）的位置，说明数据结构不正确
 */
function detectNeedsMigration(cats) {
  if (!cats || cats.length === 0) return false

  // 条件1：所有分类都没有 parentId 字段
  const hasAnyParentId = cats.some(c => c.parentId !== undefined && c.parentId !== null)
  if (!hasAnyParentId) {
    // 没有任何一个分类有真正的 parentId，一定需要迁移
    return true
  }

  // 条件2：本应是二级分类的名称出现在一级位置
  const shouldBeSubNames = new Set()
  Object.entries(OLD_TO_NEW_MAP).forEach(([name, mapping]) => {
    if (mapping.sub) shouldBeSubNames.add(name)
  })

  const topCats = cats.filter(c => !c.parentId)
  const misplacedSub = topCats.some(c => shouldBeSubNames.has(c.name))
  if (misplacedSub) {
    return true
  }

  return false
}

export const useWardrobeStore = defineStore('wardrobe', () => {
  // === 核心数据 ===
  const stored = loadAllData()
  const rawClothes = stored?.clothes || []
  const rawCategories = stored?.categories || null

  console.log('[wardrobe] Store 初始化 v2.0')
  console.log('[wardrobe] rawCategories 长度:', rawCategories?.length || 0)
  if (rawCategories && rawCategories.length > 0) {
    console.log('[wardrobe] 第一个分类:', JSON.stringify(rawCategories[0]))
    console.log('[wardrobe] 有 parentId 的分类数:', rawCategories.filter(c => c.parentId).length)
    console.log('[wardrobe] 没有 parentId 的分类数:', rawCategories.filter(c => !c.parentId).length)
  }

  // 如果有旧数据则迁移，否则用默认值
  const migratedCategories = rawCategories
    ? migrateCategories(rawCategories, rawClothes)
    : flattenCategories(defaultCategories)

  console.log('[wardrobe] 最终分类数量:', migratedCategories.length)
  console.log('[wardrobe] 一级分类:', migratedCategories.filter(c => !c.parentId).map(c => c.name).join(', '))
  console.log('[wardrobe] 二级分类:', migratedCategories.filter(c => c.parentId).map(c => c.name).join(', '))

  const clothes = ref(rawClothes)
  const categories = ref(migratedCategories)

  // === 图片 base64 → 文件系统 自动迁移 ===
  // 首次加载时检查是否有旧 base64 图片需要迁移
  const _migrationDone = ref(false)
  ;(async () => {
    const stats = getImageStorageStats(clothes.value)
    if (stats.base64Count > 0) {
      console.log(`[wardrobe] 检测到 ${stats.base64Count} 张 base64 图片（约 ${stats.estimatedBase64SizeMB}MB），开始迁移...`)
      const result = await migrateAllImages(clothes.value)
      if (result.migratedCount > 0) {
        console.log(`[wardrobe] 图片迁移完成，成功迁移 ${result.migratedCount} 张`)
        // 触发持久化（迁移后 image 字段已从 base64 变为文件路径）
        clothes.value = [...clothes.value]
      }
    }
    _migrationDone.value = true
  })()

  // === 风格和颜色列表（可增删，持久化） ===
  const styleList = ref(stored?.styles || [...defaultStyles])
  const userColorMap = ref(stored?.colors || defaultColorMap.map(c => ({ ...c })))

  // 一级/二级分类辅助方法
  const topCategories = computed(() => getTopCategories(categories.value))
  function subCategories(parentId) {
    return getSubCategories(categories.value, parentId)
  }
  // 获取一级分类下的所有衣物（包含所有二级分类的衣物）
  function clothesByTopCategory(topCatId) {
    const subIds = categories.value.filter(c => c.parentId === topCatId).map(c => c.id)
    const allIds = [topCatId, ...subIds]
    return activeClothes.value.filter(c => allIds.includes(c.categoryId))
  }
  const outfits = ref(stored?.outfits || [])

  // === 穿搭日记 ===
  const dailyWears = ref(stored?.dailyWears || [])
  // 数据结构: { date: 'YYYY-MM-DD', clothingIds: [], outfitId?: '', mood?: '', note?: '' }

  // 自动持久化
  function persist() {
    saveAllData({
      clothes: clothes.value,
      categories: categories.value,
      outfits: outfits.value,
      styles: styleList.value,
      colors: userColorMap.value,
      dailyWears: dailyWears.value
    })
  }
  watch([clothes, categories, outfits, styleList, userColorMap, dailyWears], persist, { deep: true })

  // === 计算属性 ===
  const activeClothes = computed(() => clothes.value.filter(c => !c.retired))
  const retiredClothes = computed(() => clothes.value.filter(c => c.retired))
  const totalPrice = computed(() => activeClothes.value.reduce((s, c) => s + (c.price || 0), 0))
  
  const recentPurchases = computed(() => {
    return [...activeClothes.value]
      .sort((a, b) => (b.purchaseDate || '').localeCompare(a.purchaseDate || ''))
      .slice(0, 5)
  })

  const activeOutfits = computed(() => {
    return outfits.value.filter(o => 
      o.clothingIds.some(cid => {
        const c = clothes.value.find(x => x.id === cid)
        return c && !c.retired
      })
    )
  })

  // === 方法 ===
  function getCategoryName(catId) {
    const cat = categories.value.find(c => c.id === catId)
    return cat ? cat.name : '未分类'
  }

  function getClothing(id) {
    return clothes.value.find(c => c.id === id)
  }

  function clothesByCategory(catId) {
    return activeClothes.value.filter(c => c.categoryId === catId)
  }

  // -- 衣物操作 --
  function addClothing(form) {
    const item = { ...form, id: genId() }
    clothes.value.push(item)
    return item
  }

  function updateClothing(form) {
    const idx = clothes.value.findIndex(c => c.id === form.id)
    if (idx >= 0) {
      clothes.value[idx] = { ...form }
      return true
    }
    return false
  }

  function deleteClothing(id) {
    // 删除衣物时同步清理图片文件
    const item = clothes.value.find(c => c.id === id)
    if (item && item.image) {
      deleteImageFile(item.image)
    }
    clothes.value = clothes.value.filter(c => c.id !== id)
    // 同时清理搭配中的引用
    outfits.value.forEach(o => {
      o.clothingIds = o.clothingIds.filter(cid => cid !== id)
    })
  }

  function retireClothing(id) {
    const idx = clothes.value.findIndex(c => c.id === id)
    if (idx >= 0) {
      clothes.value[idx].retired = true
    }
  }

  function restoreClothing(id) {
    const idx = clothes.value.findIndex(c => c.id === id)
    if (idx >= 0) {
      clothes.value[idx].retired = false
    }
  }

  // -- 分类操作 --
  function addCategory(name, parentId = null) {
    if (categories.value.some(c => c.name === name && c.parentId === parentId)) return false
    categories.value.push({ id: 'cat_' + genId(), name, parentId })
    return true
  }

  function updateCategory(id, name) {
    const idx = categories.value.findIndex(c => c.id === id)
    if (idx >= 0) {
      categories.value[idx].name = name
      return true
    }
    return false
  }

  function deleteCategory(id) {
    // 如果删除的是一级分类，同时删除所有子分类
    const subIds = categories.value.filter(c => c.parentId === id).map(c => c.id)
    const removeIds = [id, ...subIds]
    categories.value = categories.value.filter(c => !removeIds.includes(c.id))
  }

  function reorderCategories(fromIndex, toIndex) {
    const list = [...categories.value]
    const [moved] = list.splice(fromIndex, 1)
    list.splice(toIndex, 0, moved)
    categories.value = list
  }

  // -- 风格操作 --
  function addStyle(name) {
    if (!name || styleList.value.includes(name)) return false
    styleList.value.push(name)
    return true
  }

  function deleteStyle(name) {
    styleList.value = styleList.value.filter(s => s !== name)
    return true
  }

  // -- 颜色操作 --
  function addColor(name, hex) {
    if (!name || userColorMap.value.some(c => c.name === name)) return false
    userColorMap.value.push({ name, hex: hex || '#cccccc' })
    return true
  }

  function deleteColor(name) {
    userColorMap.value = userColorMap.value.filter(c => c.name !== name)
    return true
  }

  // -- 搭配操作 --
  function addOutfit(form) {
    const item = { ...form, id: genId() }
    outfits.value.push(item)
    return item
  }

  function updateOutfit(form) {
    const idx = outfits.value.findIndex(o => o.id === form.id)
    if (idx >= 0) {
      outfits.value[idx] = { ...form }
      return true
    }
    return false
  }

  function deleteOutfit(id) {
    outfits.value = outfits.value.filter(o => o.id !== id)
  }

  // -- 穿搭日记操作 --
  function getDailyWear(date) {
    return dailyWears.value.find(d => d.date === date)
  }

  function saveDailyWear(record) {
    const idx = dailyWears.value.findIndex(d => d.date === record.date)
    if (idx >= 0) {
      dailyWears.value[idx] = { ...record }
    } else {
      dailyWears.value.push({ ...record })
    }
  }

  function deleteDailyWear(date) {
    dailyWears.value = dailyWears.value.filter(d => d.date !== date)
  }

  // 获取某月有穿搭记录的日期集合
  function getMonthWearDates(yearMonth) {
    // yearMonth 格式: '2026-04'
    return dailyWears.value
      .filter(d => d.date.startsWith(yearMonth))
      .map(d => d.date)
  }

  // -- 穿着频率统计 --
  const wearCountMap = computed(() => {
    const map = {}
    dailyWears.value.forEach(d => {
      (d.clothingIds || []).forEach(cid => {
        map[cid] = (map[cid] || 0) + 1
      })
    })
    return map
  })

  // 穿着排行（按穿着次数降序）
  const wearRanking = computed(() => {
    return activeClothes.value
      .map(c => ({
        ...c,
        wearCount: wearCountMap.value[c.id] || 0,
        costPerWear: (wearCountMap.value[c.id] || 0) > 0
          ? Math.round((c.price || 0) / wearCountMap.value[c.id])
          : null
      }))
      .filter(c => c.wearCount > 0)
      .sort((a, b) => b.wearCount - a.wearCount)
  })

  // 闲置衣物（超过30天未穿且从未穿过）
  const idleClothing = computed(() => {
    const wornIds = new Set()
    dailyWears.value.forEach(d => {
      (d.clothingIds || []).forEach(cid => wornIds.add(cid))
    })
    return activeClothes.value.filter(c => !wornIds.has(c.id))
  })

  // 本月穿搭天数
  const monthWearDays = computed(() => {
    const now = new Date()
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    return dailyWears.value.filter(d => d.date.startsWith(ym)).length
  })

  // -- 统计 --
  const clothingRanking = computed(() => {
    const countMap = {}
    outfits.value.forEach(o => {
      o.clothingIds.forEach(cid => {
        countMap[cid] = (countMap[cid] || 0) + 1
      })
    })
    return activeClothes.value
      .map(c => ({ ...c, count: countMap[c.id] || 0 }))
      .filter(c => c.count > 0)
      .sort((a, b) => b.count - a.count)
  })

  const lowUsageClothing = computed(() => {
    const countMap = {}
    outfits.value.forEach(o => {
      o.clothingIds.forEach(cid => {
        countMap[cid] = (countMap[cid] || 0) + 1
      })
    })
    return activeClothes.value
      .map(c => ({ ...c, count: countMap[c.id] || 0 }))
      .filter(c => c.count === 0)
      .slice(0, 20)
  })

  // -- 数据导入导出 --
  async function importData(data) {
    // 导入时把 base64 图片存到文件系统
    if (data.clothes && data.clothes.length > 0) {
      const stats = getImageStorageStats(data.clothes)
      if (stats.base64Count > 0) {
        console.log(`[wardrobe] 导入数据含 ${stats.base64Count} 张 base64 图片，迁移到文件系统...`)
        await migrateAllImages(data.clothes)
      }
    }
    clothes.value = data.clothes
    categories.value = data.categories
    outfits.value = data.outfits || []
    dailyWears.value = data.dailyWears || []
    if (data.styles) styleList.value = data.styles
    if (data.colors) userColorMap.value = data.colors
  }

  function getExportData() {
    return {
      clothes: clothes.value,
      categories: categories.value,
      outfits: outfits.value,
      styles: styleList.value,
      colors: userColorMap.value,
      dailyWears: dailyWears.value
    }
  }

  /**
   * 导出带图片的完整数据（异步）
   * 将文件系统中的图片读回 base64，确保导出文件可跨设备使用
   */
  async function getExportDataWithImages() {
    // #ifdef MP-WEIXIN
    const fs = uni.getFileSystemManager()
    const clothesCopy = clothes.value.map(c => ({ ...c }))

    for (const item of clothesCopy) {
      if (item.image && !isBase64Image(item.image)) {
        try {
          const data = fs.readFileSync(item.image, 'base64')
          const ext = item.image.split('.').pop() || 'jpg'
          item.image = `data:image/${ext};base64,${data}`
        } catch (e) {
          console.warn('[wardrobe] 导出时读取图片失败:', item.image, e)
          // 读取失败保留原路径（不影响其他数据）
        }
      }
    }

    return {
      clothes: clothesCopy,
      categories: categories.value,
      outfits: outfits.value,
      styles: styleList.value,
      colors: userColorMap.value,
      dailyWears: dailyWears.value
    }
    // #endif

    // #ifndef MP-WEIXIN
    return getExportData()
    // #endif
  }

  return {
    // 数据
    clothes, categories, outfits, dailyWears,
    styleList, userColorMap,
    // 计算
    activeClothes, retiredClothes, totalPrice,
    recentPurchases, activeOutfits,
    clothingRanking, lowUsageClothing,
    topCategories,
    wearCountMap, wearRanking, idleClothing, monthWearDays,
    // 方法
    getCategoryName, getClothing, clothesByCategory,
    clothesByTopCategory, subCategories,
    addClothing, updateClothing, deleteClothing,
    retireClothing, restoreClothing,
    addCategory, updateCategory, deleteCategory, reorderCategories,
    addStyle, deleteStyle, addColor, deleteColor,
    addOutfit, updateOutfit, deleteOutfit,
    getDailyWear, saveDailyWear, deleteDailyWear, getMonthWearDates,
    importData, getExportData, getExportDataWithImages
  }
})
