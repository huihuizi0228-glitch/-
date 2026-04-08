<template>
  <view class="page-container">
    <view class="page-header">
      <view>
        <view class="page-title">✨ 搭配方案</view>
        <view class="page-subtitle">{{ filteredList.length }} 套搭配</view>
      </view>
    </view>

    <!-- 右下角悬浮创建按钮 -->
    <view class="fab-btn" @tap="goAdd">
      <text class="fab-icon">＋</text>
    </view>

    <!-- 季节筛选 -->
    <view class="filter-bar">
      <view class="filter-label">季节</view>
      <view class="filter-options">
        <text class="filter-btn" :class="{ active: seasonFilter === '' }" @tap="seasonFilter = ''">全部</text>
        <text v-for="s in seasons" :key="s" class="filter-btn"
              :class="{ active: seasonFilter === s }" @tap="seasonFilter = s">
          {{ s }}
        </text>
      </view>
    </view>

    <!-- 场景筛选 -->
    <view class="filter-bar">
      <view class="filter-label">场景</view>
      <view class="filter-options">
        <text class="filter-btn" :class="{ active: sceneFilter === '' }" @tap="sceneFilter = ''">全部</text>
        <text v-for="s in scenes" :key="s" class="filter-btn"
              :class="{ active: sceneFilter === s }" @tap="sceneFilter = s">
          {{ s }}
        </text>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="filteredList.length === 0" class="empty-state">
      <view class="empty-icon">✨</view>
      <view class="empty-text">还没有搭配方案</view>
      <button class="btn btn-primary" @tap="goAdd">➕ 创建搭配</button>
    </view>

    <!-- 搭配列表（复用 grid-2 + clothing-card 风格） -->
    <view v-else class="grid-2">
      <view v-for="o in filteredList" :key="o.id">
        <view class="clothing-card" @tap="goDetail(o.id)">
          <!-- 缩略图区域（固定高度，2x2 宫格） -->
          <view class="card-img outfit-thumb-grid">
            <view v-for="i in 4" :key="i" class="thumb-cell">
              <image v-if="o.clothingIds[i-1] && getClothingImage(o.clothingIds[i-1])"
                     :src="getClothingImage(o.clothingIds[i-1])" mode="aspectFill" />
              <text v-else-if="o.clothingIds[i-1]" class="thumb-placeholder">👚</text>
            </view>
            <view v-if="o.clothingIds.length > 4" class="outfit-more-badge">
              +{{ o.clothingIds.length - 4 }}
            </view>
          </view>

          <!-- 内容区（和衣橱卡片一致的 card-body） -->
          <view class="card-body">
            <view class="card-name">{{ o.name }}</view>
            <view class="card-meta">
              <text v-for="s in o.seasons.slice(0, 2)" :key="s" class="tag tag-primary">{{ s }}</text>
              <text v-for="s in o.scenes.slice(0, 1)" :key="s" class="tag tag-accent">{{ s }}</text>
            </view>
            <view v-if="o.note" class="outfit-note">💬 {{ o.note }}</view>
            <view class="card-actions">
              <button class="btn btn-ghost btn-sm" @tap.stop="goEdit(o.id)">✏️ 编辑</button>
              <button class="btn btn-ghost btn-sm" style="color: #e87a7a;" @tap.stop="handleDelete(o.id)">✕ 删除</button>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, showConfirm, seasons, scenes } from '@/utils/helpers'

const store = useWardrobeStore()

const seasonFilter = ref('')
const sceneFilter = ref('')

// 监听从总览页跳转过来的重置筛选事件
function onResetFilter() {
  seasonFilter.value = ''
  sceneFilter.value = ''
}

onMounted(() => {
  uni.$on('outfitsResetFilter', onResetFilter)
})

onUnmounted(() => {
  uni.$off('outfitsResetFilter', onResetFilter)
})

const filteredList = computed(() => {
  let list = store.activeOutfits
  if (seasonFilter.value) list = list.filter(o => o.seasons.includes(seasonFilter.value))
  if (sceneFilter.value) list = list.filter(o => o.scenes.includes(sceneFilter.value))
  return list
})

function getClothingImage(cid) {
  const c = store.getClothing(cid)
  return c?.image || ''
}

function goAdd() {
  uni.navigateTo({ url: '/pages/outfits/add' })
}

function goDetail(id) {
  uni.navigateTo({ url: `/pages/outfits/detail?id=${id}` })
}

function goEdit(id) {
  uni.navigateTo({ url: `/pages/outfits/edit?id=${id}` })
}

async function handleDelete(id) {
  const yes = await showConfirm('确定删除该搭配？')
  if (yes) {
    store.deleteOutfit(id)
    showToast('搭配已删除')
  }
}
</script>

<style scoped>
/* grid-2 子元素强制等高对齐 */
.grid-2 > view {
  display: flex;
  flex-direction: column;
}
/* 卡片撑满格子并去掉多余 margin */
.grid-2 .clothing-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-bottom: 0;
}

/* 缩略图区域 — 固定高度 2x2 宫格 */
.clothing-card .outfit-thumb-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  padding: 16rpx;
  height: 312rpx;
  position: relative;
  box-sizing: border-box;
}
.thumb-cell {
  width: calc(50% - 4rpx);
  height: calc(50% - 4rpx);
  border-radius: 12rpx;
  overflow: hidden;
  background: #f5f0f4;
  display: flex;
  align-items: center;
  justify-content: center;
}
.thumb-cell image {
  width: 100%;
  height: 100%;
}
.thumb-placeholder {
  font-size: 40rpx;
}

/* 内容区弹性填充 */
.clothing-card .card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
}
/* 操作按钮贴底 */
.clothing-card .card-actions {
  margin-top: auto;
}

/* 超过4件的角标 */
.outfit-more-badge {
  position: absolute;
  right: 12rpx;
  bottom: 12rpx;
  min-width: 40rpx;
  height: 40rpx;
  line-height: 40rpx;
  text-align: center;
  padding: 0 10rpx;
  background: rgba(61, 48, 64, 0.65);
  color: #fff;
  border-radius: 20rpx;
  font-size: 20rpx;
  font-weight: 600;
}

/* 备注 */
.outfit-note {
  font-size: 22rpx;
  color: #8a7e8d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4rpx;
}

/* 右下角悬浮按钮 */
.fab-btn {
  position: fixed;
  right: 40rpx;
  bottom: calc(180rpx + env(safe-area-inset-bottom));
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #e8a0bf, #d4789e);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(212,120,158,0.5);
  z-index: 100;
}
.fab-btn:active {
  transform: scale(0.92);
  opacity: 0.9;
}
.fab-icon {
  font-size: 48rpx;
  color: #fff;
  font-weight: 700;
  line-height: 1;
}
</style>
