<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <view>
        <view class="page-title">👚 我的衣橱</view>
        <view class="page-subtitle">共 {{ filteredList.length }} 件衣物</view>
      </view>
    </view>

    <!-- 右下角悬浮添加按钮 -->
    <view class="fab-btn" @tap="goAdd">
      <text class="fab-icon">＋</text>
    </view>

    <!-- 搜索栏 -->
    <view class="search-bar">
      <text class="search-icon">🔍</text>
      <input class="search-input" v-model="searchKeyword" placeholder="搜索名称、风格、平台…" confirm-type="search" />
      <text v-if="searchKeyword" class="search-clear" @tap="searchKeyword = ''">✕</text>
    </view>

    <!-- 分类筛选（点击弹出选择面板） -->
    <view class="filter-bar">
      <view class="filter-label">分类筛选</view>
      <view class="filter-trigger" @tap="showCatPicker = true">
        <text class="filter-trigger-text">{{ filterCatLabel }}</text>
        <text class="filter-trigger-arrow">▼</text>
      </view>
    </view>

    <!-- 分类选择弹窗（左右分栏） -->
    <view v-if="showCatPicker" class="cat-popup-mask" @tap="showCatPicker = false">
      <view class="cat-popup" @tap.stop>
        <!-- 弹窗头部 -->
        <view class="cat-popup-header">
          <text class="cat-popup-title">选择分类</text>
          <text class="cat-popup-close" @tap="showCatPicker = false">✕</text>
        </view>
        <!-- 左右分栏主体 -->
        <view class="cat-body">
          <!-- 左侧：一级分类 -->
          <scroll-view class="cat-left" scroll-y>
            <view class="cat-left-item" :class="{ active: activeCatTab === '' }" @tap="activeCatTab = ''">
              <text>全部</text>
            </view>
            <view v-for="top in store.topCategories" :key="top.id"
                  class="cat-left-item" :class="{ active: activeCatTab === top.id }"
                  @tap="activeCatTab = top.id">
              <text>{{ top.name }}</text>
              <text class="cat-left-count">{{ countByTopCat(top.id) }}</text>
            </view>
          </scroll-view>
          <!-- 右侧：二级分类 -->
          <scroll-view class="cat-right" scroll-y>
            <!-- 当选中"全部"时 -->
            <view v-if="activeCatTab === ''">
              <view class="cat-right-item" :class="{ selected: filterCat === '' }" @tap="selectCat('')">
                <text class="cat-right-name">全部分类</text>
                <text class="cat-right-count">{{ store.activeClothes.length }}件</text>
                <text v-if="filterCat === ''" class="cat-check">✓</text>
              </view>
            </view>
            <!-- 当选中某个一级分类时 -->
            <view v-else>
              <view class="cat-right-item" :class="{ selected: filterCat === activeCatTab }" @tap="selectCat(activeCatTab)">
                <text class="cat-right-name">全部{{ getTopCatName(activeCatTab) }}</text>
                <text class="cat-right-count">{{ countByTopCat(activeCatTab) }}件</text>
                <text v-if="filterCat === activeCatTab" class="cat-check">✓</text>
              </view>
              <view v-for="sub in store.subCategories(activeCatTab)" :key="sub.id"
                    class="cat-right-item" :class="{ selected: filterCat === sub.id }"
                    @tap="selectCat(sub.id)">
                <text class="cat-right-name">{{ sub.name }}</text>
                <text class="cat-right-count">{{ countByCat(sub.id) }}件</text>
                <text v-if="filterCat === sub.id" class="cat-check">✓</text>
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
    </view>

    <!-- 时间筛选 -->
    <view class="filter-bar">
      <view class="filter-label">时间</view>
      <view class="filter-options">
        <text class="filter-btn" :class="{ active: timePeriod === '' }" @tap="setTimePeriod('')">全部</text>
        <text class="filter-btn" :class="{ active: timePeriod === 'month' }" @tap="setTimePeriod('month')">本月</text>
        <text class="filter-btn" :class="{ active: timePeriod === 'quarter' }" @tap="setTimePeriod('quarter')">本季度</text>
        <text class="filter-btn" :class="{ active: timePeriod === 'year' }" @tap="setTimePeriod('year')">本年</text>
        <text class="filter-btn" :class="{ active: timePeriod === 'custom' }" @tap="openCustomTime">自定义</text>
      </view>
      <!-- 自定义时间选择器 -->
      <view v-if="timePeriod === 'custom'" class="custom-time-row">
        <picker mode="date" :value="customStart" :end="today" @change="onStartChange">
          <view class="date-picker-box">
            <text class="date-picker-text">{{ customStart || '开始日期' }}</text>
            <text class="date-picker-arrow">📅</text>
          </view>
        </picker>
        <text class="date-sep">至</text>
        <picker mode="date" :value="customEnd" :start="customStart" :end="today" @change="onEndChange">
          <view class="date-picker-box">
            <text class="date-picker-text">{{ customEnd || '结束日期' }}</text>
            <text class="date-picker-arrow">📅</text>
          </view>
        </picker>
        <view v-if="customStart && customEnd" class="date-clear-btn" @tap="clearCustomTime">
          <text class="date-clear-icon">✕</text>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="filteredList.length === 0" class="empty-state">
      <view class="empty-icon">👗</view>
      <view class="empty-text">衣橱空空如也，快来添加吧！</view>
      <button class="btn btn-primary" @tap="goAdd">➕ 添加衣物</button>
    </view>

    <!-- 衣物列表 -->
    <view v-else>
      <view class="grid-2">
        <view v-for="c in filteredList" :key="c.id">
          <view class="clothing-card" @tap="goDetail(c.id)">
            <view class="card-img" @tap.stop="previewImg(c.image)">
              <image v-if="c.image" :src="c.image" mode="aspectFill" />
              <text v-else class="placeholder-text">👚</text>
            </view>
            <view class="card-body">
              <view class="card-name">{{ c.name }}</view>
              <view class="card-meta">
                <text class="tag tag-primary">{{ store.getCategoryName(c.categoryId) }}</text>
                <text v-if="c.style" class="tag tag-accent">{{ c.style }}</text>
              </view>
              <view style="display: flex; align-items: center; justify-content: space-between;">
                <text class="card-price">¥{{ c.price }}</text>
                <text class="card-date">{{ c.purchaseDate }}</text>
              </view>
              <view v-if="c.platform" style="font-size: 22rpx; color: #8a7e8d; margin-top: 6rpx;">
                📦 {{ c.platform }}
              </view>
              <view class="card-actions">
                <button class="btn btn-accent btn-sm" @tap.stop="goEdit(c.id)">✏️ 编辑</button>
                <button class="btn btn-ghost btn-sm" @tap.stop="handleRetire(c)">🗑️ 淘汰</button>
              </view>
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
import { showToast, showConfirm } from '@/utils/helpers'

const store = useWardrobeStore()

const searchKeyword = ref('')
const filterCat = ref('')
const showCatPicker = ref(false)
const activeCatTab = ref('')  // 左侧当前激活的一级分类
const timePeriod = ref('')
const dateStart = ref('')
const dateEnd = ref('')

// 监听从总览页跳转过来的分类筛选事件
function onFilterCatFromDashboard(catId) {
  filterCat.value = catId
  // 如果是二级分类，找到其父级设为activeCatTab
  const isTop = store.topCategories.some(c => c.id === catId)
  if (isTop) {
    activeCatTab.value = catId
  } else {
    // 找到父级分类
    for (const top of store.topCategories) {
      const subs = store.subCategories(top.id)
      if (subs.some(s => s.id === catId)) {
        activeCatTab.value = top.id
        break
      }
    }
  }
}

onMounted(() => {
  uni.$on('wardrobeFilterCat', onFilterCatFromDashboard)
})

onUnmounted(() => {
  uni.$off('wardrobeFilterCat', onFilterCatFromDashboard)
})

// 当前选中分类的显示名称
const filterCatLabel = computed(() => {
  if (!filterCat.value) return '全部分类'
  return store.getCategoryName(filterCat.value)
})

// 选中某个分类并关闭弹窗
function selectCat(catId) {
  filterCat.value = catId
  showCatPicker.value = false
}

// 某一级分类下的衣物数量（包含子分类）
function countByTopCat(topId) {
  const subIds = store.subCategories(topId).map(c => c.id)
  const allIds = [topId, ...subIds]
  return store.activeClothes.filter(c => allIds.includes(c.categoryId)).length
}

// 某二级分类下的衣物数量
function countByCat(catId) {
  return store.activeClothes.filter(c => c.categoryId === catId).length
}

// 获取一级分类名称
function getTopCatName(topId) {
  const cat = store.topCategories.find(c => c.id === topId)
  return cat ? cat.name : ''
}

// 自定义时间
const customStart = ref('')
const customEnd = ref('')
const today = new Date().toISOString().slice(0, 10)

function setTimePeriod(p) {
  timePeriod.value = p
  const now = new Date()
  if (p === 'month') {
    dateStart.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
    dateEnd.value = now.toISOString().slice(0, 10)
  } else if (p === 'quarter') {
    const qm = Math.floor(now.getMonth() / 3) * 3
    dateStart.value = `${now.getFullYear()}-${String(qm + 1).padStart(2, '0')}-01`
    dateEnd.value = now.toISOString().slice(0, 10)
  } else if (p === 'year') {
    dateStart.value = `${now.getFullYear()}-01-01`
    dateEnd.value = now.toISOString().slice(0, 10)
  } else {
    dateStart.value = ''
    dateEnd.value = ''
  }
}

function openCustomTime() {
  timePeriod.value = 'custom'
  // 保留上次选择的自定义日期，或者清空
  if (customStart.value && customEnd.value) {
    dateStart.value = customStart.value
    dateEnd.value = customEnd.value
  } else {
    dateStart.value = ''
    dateEnd.value = ''
  }
}

function onStartChange(e) {
  customStart.value = e.detail.value
  dateStart.value = e.detail.value
  // 如果结束日期早于开始日期，自动调整
  if (customEnd.value && customEnd.value < customStart.value) {
    customEnd.value = customStart.value
    dateEnd.value = customStart.value
  }
}

function onEndChange(e) {
  customEnd.value = e.detail.value
  dateEnd.value = e.detail.value
}

function clearCustomTime() {
  customStart.value = ''
  customEnd.value = ''
  dateStart.value = ''
  dateEnd.value = ''
}

const filteredList = computed(() => {
  let list = store.activeClothes
  // 搜索关键词过滤（名称、风格、平台）
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(c =>
      (c.name && c.name.toLowerCase().includes(kw)) ||
      (c.style && c.style.toLowerCase().includes(kw)) ||
      (c.platform && c.platform.toLowerCase().includes(kw))
    )
  }
  if (filterCat.value) {
    // 判断是一级分类还是二级分类
    const isTop = store.topCategories.some(c => c.id === filterCat.value)
    if (isTop) {
      // 一级分类筛选：包含该一级分类及其所有子分类
      const subIds = store.subCategories(filterCat.value).map(c => c.id)
      const allIds = [filterCat.value, ...subIds]
      list = list.filter(c => allIds.includes(c.categoryId))
    } else {
      // 二级分类筛选：精确匹配
      list = list.filter(c => c.categoryId === filterCat.value)
    }
  }
  if (dateStart.value) list = list.filter(c => c.purchaseDate >= dateStart.value)
  if (dateEnd.value) list = list.filter(c => c.purchaseDate <= dateEnd.value)
  return [...list].sort((a, b) => (b.purchaseDate || '').localeCompare(a.purchaseDate || ''))
})

function goAdd() {
  uni.navigateTo({ url: '/pages/wardrobe/add' })
}

function goDetail(id) {
  uni.navigateTo({ url: `/pages/wardrobe/detail?id=${id}` })
}

function goEdit(id) {
  uni.navigateTo({ url: `/pages/wardrobe/edit?id=${id}` })
}

async function handleRetire(c) {
  const yes = await showConfirm(`确定要淘汰「${c.name}」吗？\n淘汰后可在回收站找到。`)
  if (yes) {
    store.retireClothing(c.id)
    showToast('已淘汰，可在回收站找到')
  }
}

function previewImg(url) {
  if (url) {
    uni.previewImage({ urls: [url], current: url })
  }
}
</script>

<style scoped>
/* 搜索栏 */
.search-bar {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 40rpx;
  padding: 16rpx 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(61,48,64,0.05);
}
.search-icon {
  font-size: 30rpx;
  margin-right: 12rpx;
}
.search-input {
  flex: 1;
  font-size: 26rpx;
  color: #3d3040;
  height: 48rpx;
  line-height: 48rpx;
}
.search-clear {
  font-size: 28rpx;
  color: #8a7e8d;
  padding: 0 8rpx;
}

.placeholder-text {
  font-size: 80rpx;
}
.card-img {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #faf6f9;
}

/* === 分类筛选触发器 === */
.filter-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border: 2rpx solid #e8c8d8;
  border-radius: 16rpx;
  padding: 16rpx 24rpx;
  margin-top: 12rpx;
}
.filter-trigger-text {
  font-size: 28rpx;
  color: #3d3040;
  font-weight: 500;
}
.filter-trigger-arrow {
  font-size: 22rpx;
  color: #8a7e8d;
}

/* === 分类弹窗 === */
.cat-popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.45);
  z-index: 999;
  display: flex;
  align-items: flex-end;
}
.cat-popup {
  width: 100%;
  height: 60vh;
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  display: flex;
  flex-direction: column;
}
.cat-popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx 20rpx;
  border-bottom: 2rpx solid #f0e4eb;
  flex-shrink: 0;
}
.cat-popup-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #3d3040;
}
.cat-popup-close {
  font-size: 32rpx;
  color: #8a7e8d;
  padding: 8rpx;
}

/* 左右分栏主体 */
.cat-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 左侧一级分类 */
.cat-left {
  width: 200rpx;
  flex-shrink: 0;
  background: #f7f2f5;
  height: 100%;
}
.cat-left-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 20rpx;
  font-size: 28rpx;
  color: #5a4d5e;
  border-left: 6rpx solid transparent;
  position: relative;
}
.cat-left-item.active {
  background: #fff;
  color: #d4678c;
  font-weight: 600;
  border-left-color: #d4678c;
}
.cat-left-count {
  font-size: 22rpx;
  color: #b89db5;
  background: #f0e4eb;
  border-radius: 16rpx;
  padding: 2rpx 12rpx;
  min-width: 36rpx;
  text-align: center;
}
.cat-left-item.active .cat-left-count {
  background: #fce4ec;
  color: #d4678c;
}

/* 右侧二级分类 */
.cat-right {
  flex: 1;
  background: #fff;
  height: 100%;
  padding-bottom: env(safe-area-inset-bottom);
}
.cat-right-item {
  display: flex;
  align-items: center;
  padding: 26rpx 32rpx;
  border-bottom: 1rpx solid #f5f0f4;
  transition: background 0.15s;
}
.cat-right-item.selected {
  background: #fdf0f5;
}
.cat-right-name {
  flex: 1;
  font-size: 28rpx;
  color: #3d3040;
}
.cat-right-item.selected .cat-right-name {
  color: #d4678c;
  font-weight: 600;
}
.cat-right-count {
  font-size: 24rpx;
  color: #b89db5;
  margin-right: 16rpx;
}

/* 选中勾号 */
.cat-check {
  font-size: 30rpx;
  color: #d4678c;
  font-weight: 700;
}

/* 自定义时间选择器 */
.custom-time-row {
  display: flex;
  align-items: center;
  margin-top: 16rpx;
  padding: 12rpx 0;
}
.date-picker-box {
  display: flex;
  align-items: center;
  background: #fff;
  border: 2rpx solid #e8c8d8;
  border-radius: 16rpx;
  padding: 14rpx 20rpx;
  min-width: 200rpx;
}
.date-picker-text {
  font-size: 26rpx;
  color: #3d3040;
  flex: 1;
}
.date-picker-box .date-picker-text:first-child:not([class*="placeholder"]) {
  color: #3d3040;
}
.date-picker-arrow {
  font-size: 28rpx;
  margin-left: 10rpx;
}
.date-sep {
  font-size: 26rpx;
  color: #8a7e8d;
  margin: 0 16rpx;
}
.date-clear-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  margin-left: 16rpx;
  background: #f0e4eb;
  border-radius: 50%;
}
.date-clear-icon {
  font-size: 24rpx;
  color: #8a7e8d;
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
