<template>
  <view class="page-container" v-if="outfit">
    <!-- 搭配大图预览 -->
    <view class="outfit-preview-card">
      <view class="preview-grid">
        <view v-for="item in sortedClothes" :key="item.id" class="preview-cell" @tap="goClothingDetail(item.id)">
          <view class="preview-cell-inner">
            <image v-if="item.image" :src="item.image" mode="aspectFill" class="preview-img" />
            <view v-else class="preview-placeholder">
              <text class="preview-placeholder-icon">👚</text>
              <text class="preview-placeholder-name">{{ item.name }}</text>
            </view>
            <view class="preview-label">{{ store.getCategoryName(item.categoryId) }}</view>
          </view>
        </view>
      </view>
      <view class="preview-title">{{ outfit.name }}</view>
      <view class="preview-tags">
        <text v-for="s in outfit.seasons" :key="s" class="tag tag-primary">{{ s }}</text>
        <text v-for="s in outfit.scenes" :key="s" class="tag tag-accent">{{ s }}</text>
      </view>
    </view>

    <!-- 衣物清单 -->
    <view class="card">
      <view class="card-title">👗 包含 {{ outfit.clothingIds.length }} 件衣物</view>
      <view v-for="cid in outfit.clothingIds" :key="cid" class="clothing-item" @tap="goClothingDetail(cid)">
        <view class="clothing-item-img">
          <image v-if="getClothing(cid)?.image" :src="getClothing(cid).image" mode="aspectFill" />
          <text v-else class="item-placeholder">👚</text>
        </view>
        <view class="clothing-item-info">
          <text class="clothing-item-name">{{ getClothing(cid)?.name || '已删除的衣物' }}</text>
          <view class="clothing-item-meta">
            <text v-if="getClothing(cid)" class="tag tag-primary" style="font-size: 20rpx; padding: 4rpx 12rpx;">
              {{ store.getCategoryName(getClothing(cid).categoryId) }}
            </text>
            <text v-if="getClothing(cid)?.style" class="tag tag-accent" style="font-size: 20rpx; padding: 4rpx 12rpx;">
              {{ getClothing(cid).style }}
            </text>
          </view>
        </view>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 搭配心得/备注 -->
    <view class="card" v-if="outfit.note">
      <view class="card-title">💬 搭配心得</view>
      <view class="note-content">{{ outfit.note }}</view>
    </view>

    <!-- 底部操作栏 -->
    <view class="detail-actions">
      <button class="btn btn-primary" style="flex: 1;" @tap="goEdit">✏️ 编辑</button>
      <button class="btn btn-ghost" style="color: #e87a7a;" @tap="handleDelete">✕ 删除</button>
    </view>
  </view>

  <!-- 加载失败 -->
  <view v-else class="page-container">
    <view class="empty-state">
      <view class="empty-icon">❓</view>
      <view class="empty-text">找不到这套搭配</view>
      <button class="btn btn-primary" @tap="goBack">返回</button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, showConfirm } from '@/utils/helpers'

const store = useWardrobeStore()

const id = ref('')
onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  id.value = currentPage?.options?.id || currentPage?.$page?.options?.id || ''
})

const outfit = computed(() => store.outfits.find(o => o.id === id.value))

// 按分类顺序排列衣物（用于大图拼贴预览）
const sortedClothes = computed(() => {
  if (!outfit.value) return []
  // 获取分类顺序表：一级分类在 categories 数组中的位置
  const topCats = store.topCategories
  const catOrderMap = {}
  topCats.forEach((cat, idx) => {
    catOrderMap[cat.id] = idx
  })
  // 把所有子分类映射到其父分类的序号
  store.categories.forEach(cat => {
    if (cat.parentId && catOrderMap[cat.parentId] !== undefined) {
      catOrderMap[cat.id] = catOrderMap[cat.parentId]
    }
  })

  const items = outfit.value.clothingIds
    .map(cid => store.getClothing(cid))
    .filter(Boolean)

  // 按分类顺序排列
  items.sort((a, b) => {
    const orderA = catOrderMap[a.categoryId] ?? 999
    const orderB = catOrderMap[b.categoryId] ?? 999
    return orderA - orderB
  })
  return items
})

function getClothing(cid) {
  return store.getClothing(cid)
}

function goClothingDetail(cid) {
  const c = store.getClothing(cid)
  if (c) {
    uni.navigateTo({ url: `/pages/wardrobe/detail?id=${cid}` })
  }
}

function goEdit() {
  uni.navigateTo({ url: `/pages/outfits/edit?id=${id.value}` })
}

async function handleDelete() {
  const yes = await showConfirm('确定删除该搭配方案？')
  if (yes) {
    store.deleteOutfit(id.value)
    showToast('搭配已删除')
    setTimeout(() => uni.navigateBack(), 500)
  }
}

function goBack() {
  uni.navigateBack()
}
</script>

<style scoped>
/* === 大图预览区域 === */
.outfit-preview-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 0 0 32rpx 0;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(61,48,64,0.06);
  overflow: hidden;
}
.preview-grid {
  display: flex;
  flex-wrap: wrap;
  background: #faf6f9;
}
/* 固定一行2列 */
.preview-cell {
  width: 50%;
  position: relative;
  overflow: hidden;
  background: #f5f0f4;
  padding-top: 66.66%;
}
.preview-cell-inner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
.preview-img {
  width: 100%;
  height: 100%;
}
.preview-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f0f4 0%, #efe8ed 100%);
}
.preview-placeholder-icon {
  font-size: 64rpx;
  margin-bottom: 8rpx;
}
.preview-placeholder-name {
  font-size: 22rpx;
  color: #8a7e8d;
  max-width: 90%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
}
.preview-label {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  padding: 6rpx 0;
  text-align: center;
  font-size: 20rpx;
  color: #fff;
  background: linear-gradient(transparent, rgba(61,48,64,0.6));
}
.preview-title {
  font-size: 38rpx;
  font-weight: 700;
  padding: 24rpx 32rpx 8rpx;
}
.preview-tags {
  display: flex;
  flex-wrap: wrap;
  padding: 0 32rpx;
}

/* === 衣物列表项 === */
.clothing-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #efe8ed;
}
.clothing-item:last-child { border-bottom: none; }
.clothing-item-img {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  overflow: hidden;
  flex-shrink: 0;
  margin-right: 20rpx;
  background: #faf6f9;
  display: flex;
  align-items: center;
  justify-content: center;
}
.clothing-item-img image {
  width: 100%;
  height: 100%;
}
.item-placeholder { font-size: 48rpx; }
.clothing-item-info { flex: 1; }
.clothing-item-name {
  font-size: 28rpx;
  font-weight: 600;
  margin-bottom: 8rpx;
}
.clothing-item-meta {
  display: flex;
  flex-wrap: wrap;
}
.menu-arrow {
  font-size: 32rpx;
  color: #8a7e8d;
  margin-left: 12rpx;
}

/* 备注 */
.note-content {
  font-size: 28rpx;
  line-height: 1.8;
  color: #3d3040;
}

/* 底部操作栏 */
.detail-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
  padding-bottom: 40rpx;
}
</style>
