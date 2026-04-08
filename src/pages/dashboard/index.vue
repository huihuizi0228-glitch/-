<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <view>
        <view class="page-title">📊 数据总览</view>
        <view class="page-subtitle">掌控你的衣橱，理性消费</view>
      </view>
    </view>

    <!-- 右下角悬浮添加按钮 -->
    <view class="fab-btn" @tap="goAddClothing">
      <text class="fab-icon">＋</text>
    </view>

    <!-- 统计卡片（点击可跳转） -->
    <view class="grid-4">
      <view>
        <view class="stat-card stat-card-tap" @tap="goWardrobeAll">
          <view class="stat-icon">👗</view>
          <view class="stat-value">{{ store.activeClothes.length }}</view>
          <view class="stat-label">衣物总数</view>
        </view>
      </view>
      <view>
        <view class="stat-card stat-card-tap" @tap="goOutfitsAll">
          <view class="stat-icon">✨</view>
          <view class="stat-value">{{ store.activeOutfits.length }}</view>
          <view class="stat-label">搭配方案</view>
        </view>
      </view>
      <view>
        <view class="stat-card stat-card-tap" @tap="goCategories">
          <view class="stat-icon">📦</view>
          <view class="stat-value">{{ store.topCategories.length }}</view>
          <view class="stat-label">分类数</view>
        </view>
      </view>
      <view>
        <view class="stat-card stat-card-tap" @tap="goCharts">
          <view class="stat-icon">💰</view>
          <view class="stat-value">¥{{ store.totalPrice.toLocaleString() }}</view>
          <view class="stat-label">总花费</view>
        </view>
      </view>
    </view>

    <!-- 各分类衣物数量（按一级/二级展示） -->
    <view class="card">
      <view class="card-title">🏷️ 各分类衣物数量</view>
      <view v-if="store.topCategories.length === 0" class="empty-state" style="padding: 40rpx;">
        <view class="empty-text">还没有创建分类</view>
      </view>
      <view v-else>
        <view v-for="topCat in store.topCategories" :key="topCat.id" class="top-cat-section">
          <view class="top-cat-header" @tap="toggleCat(topCat.id)">
            <view class="top-cat-left">
              <text class="top-cat-name">{{ topCat.name }}</text>
              <text class="top-cat-count" @tap.stop="goWardrobe(topCat.id)">{{ store.clothesByTopCategory(topCat.id).length }} 件 ›</text>
            </view>
            <text class="top-cat-arrow" :class="{ expanded: expandedCats.includes(topCat.id) }">▶</text>
          </view>
          <!-- 二级分类展开 -->
          <view v-if="expandedCats.includes(topCat.id)" class="sub-cat-list">
            <view v-for="sub in store.subCategories(topCat.id)" :key="sub.id"
                  class="sub-cat-item sub-cat-link" @tap.stop="goWardrobe(sub.id)">
              <text class="sub-cat-name">{{ sub.name }}</text>
              <view class="sub-cat-right">
                <text class="sub-cat-count">{{ store.clothesByCategory(sub.id).length }} 件</text>
                <text class="sub-cat-go">›</text>
              </view>
            </view>
            <view v-if="store.subCategories(topCat.id).length === 0" class="sub-cat-empty">
              暂无子分类
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 最近购入（最多5条） -->
    <view class="card">
      <view class="card-title">🛍️ 最近购入</view>
      <view v-if="store.recentPurchases.length === 0" class="empty-state" style="padding: 40rpx;">
        <view class="empty-text">暂无衣物记录</view>
      </view>
      <view v-else>
        <view v-for="c in store.recentPurchases" :key="c.id" class="recent-item">
          <view class="recent-thumb">
            <image v-if="c.image" :src="c.image" mode="aspectFill" />
            <text v-else class="placeholder-text">👚</text>
          </view>
          <view class="recent-info">
            <view class="recent-name">{{ c.name }}</view>
            <view class="recent-meta">
              <text class="tag tag-primary">{{ store.getCategoryName(c.categoryId) }}</text>
            </view>
          </view>
          <view class="recent-right">
            <view class="recent-price">¥{{ c.price }}</view>
            <view class="recent-date">{{ c.purchaseDate }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 快捷入口 -->
    <view class="card">
      <view class="card-title-row">
        <view class="card-title" style="margin-bottom:0">⚡ 快捷入口</view>
        <view class="edit-btn" @tap="openShortcutEditor">
          <text class="edit-btn-icon">✏️</text>
          <text class="edit-btn-text">编辑</text>
        </view>
      </view>
      <view class="shortcut-grid">
        <view
          v-for="item in selectedShortcuts"
          :key="item.key"
          class="shortcut-item"
          @tap="goTo(item.path)"
        >
          <text class="shortcut-icon">{{ item.icon }}</text>
          <text class="shortcut-text">{{ item.name }}</text>
        </view>
      </view>
    </view>

    <!-- 快捷入口编辑弹窗 -->
    <view v-if="showEditor" class="sc-overlay">
      <view class="sc-mask-bg" @tap="closeEditor"></view>
      <view class="sc-dialog">
        <view class="sc-header">
          <text class="sc-title">自定义快捷入口</text>
          <text class="sc-hint">已选 {{ tempSelected.length }}/4 个常用功能</text>
        </view>
        <scroll-view scroll-y class="sc-body">
          <view
            v-for="item in allShortcuts"
            :key="item.key"
            class="opt-row"
            :class="{
              'opt-active': tempSelected.includes(item.key),
              'opt-disabled': !tempSelected.includes(item.key) && tempSelected.length >= 4
            }"
            @tap="toggleOption(item.key)"
          >
            <view class="opt-icon-wrap">
              <text class="opt-icon">{{ item.icon }}</text>
            </view>
            <text class="opt-name">{{ item.name }}</text>
            <view class="opt-checkbox" :class="{ checked: tempSelected.includes(item.key) }">
              <text v-if="tempSelected.includes(item.key)" class="opt-check-mark">✓</text>
            </view>
          </view>
        </scroll-view>
        <view class="sc-footer">
          <view class="sc-btn sc-btn-cancel" @tap="closeEditor">取消</view>
          <view class="sc-btn sc-btn-confirm" :class="{ 'sc-btn-disabled': tempSelected.length !== 4 }" @tap="saveShortcuts">确定（{{ tempSelected.length }}/4）</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'

const store = useWardrobeStore()

// === 分类展开收起 ===
const expandedCats = ref([])

function toggleCat(catId) {
  const idx = expandedCats.value.indexOf(catId)
  if (idx >= 0) {
    expandedCats.value.splice(idx, 1)
  } else {
    expandedCats.value.push(catId)
  }
}

// === 快捷添加衣物 ===
function goAddClothing() {
  uni.navigateTo({ url: '/pages/wardrobe/add' })
}

// === 统计卡片跳转 ===
// 衣物总数 → 衣橱页（全选状态）
function goWardrobeAll() {
  uni.switchTab({
    url: '/pages/wardrobe/index',
    success() {
      uni.$emit('wardrobeFilterCat', '')
    }
  })
}

// 搭配方案 → 搭配页（全选状态）
function goOutfitsAll() {
  uni.switchTab({
    url: '/pages/outfits/index',
    success() {
      uni.$emit('outfitsResetFilter')
    }
  })
}

// 分类数 → 分类管理页
function goCategories() {
  uni.navigateTo({ url: '/pages/categories/index' })
}

// 总花费 → 图表分析页
function goCharts() {
  uni.navigateTo({ url: '/pages/charts/index' })
}

// === 跳转衣橱并筛选分类 ===
function goWardrobe(catId) {
  uni.switchTab({
    url: '/pages/wardrobe/index',
    success() {
      // 通过全局事件通道传递分类ID
      uni.$emit('wardrobeFilterCat', catId)
    }
  })
}

// === 快捷入口功能 ===
const SHORTCUT_STORAGE_KEY = 'smart-wardrobe-shortcuts'

// 所有可选的快捷功能
const allShortcuts = [
  { key: 'calendar', icon: '📅', name: '穿搭日历', path: '/pages/calendar/index' },
  { key: 'wearStats', icon: '📊', name: '穿着统计', path: '/pages/calendar/stats' },
  { key: 'categories', icon: '🏷️', name: '分类管理', path: '/pages/categories/index' },
  { key: 'stats', icon: '🔥', name: '百搭排行', path: '/pages/stats/index' },
  { key: 'charts', icon: '📈', name: '图表分析', path: '/pages/charts/index' },
  { key: 'recycle', icon: '🗑️', name: '回收站', path: '/pages/recycle/index' },
  { key: 'addClothing', icon: '👗', name: '添加衣物', path: '/pages/wardrobe/add' },
  { key: 'addOutfit', icon: '✨', name: '创建搭配', path: '/pages/outfits/add' },
  { key: 'dataManage', icon: '💾', name: '数据管理', path: '/pages/data/index' },
]

// 默认选中的4个
const defaultKeys = ['categories', 'stats', 'charts', 'recycle']

// 从本地存储读取用户选择
function loadSelectedKeys() {
  try {
    const saved = uni.getStorageSync(SHORTCUT_STORAGE_KEY)
    if (saved) {
      const keys = typeof saved === 'string' ? JSON.parse(saved) : saved
      if (Array.isArray(keys) && keys.length === 4) return keys
    }
  } catch (e) { /* ignore */ }
  return [...defaultKeys]
}

const selectedKeys = ref(loadSelectedKeys())

const selectedShortcuts = computed(() => {
  return selectedKeys.value
    .map(key => allShortcuts.find(s => s.key === key))
    .filter(Boolean)
})

// 编辑弹窗
const showEditor = ref(false)
const tempSelected = ref([])

function openShortcutEditor() {
  tempSelected.value = [...selectedKeys.value]
  showEditor.value = true
}

function closeEditor() {
  showEditor.value = false
}

function toggleOption(key) {
  const idx = tempSelected.value.indexOf(key)
  if (idx >= 0) {
    tempSelected.value.splice(idx, 1)
  } else if (tempSelected.value.length < 4) {
    tempSelected.value.push(key)
  }
}

function saveShortcuts() {
  if (tempSelected.value.length !== 4) return
  selectedKeys.value = [...tempSelected.value]
  try {
    uni.setStorageSync(SHORTCUT_STORAGE_KEY, JSON.stringify(selectedKeys.value))
  } catch (e) { /* ignore */ }
  showEditor.value = false
  uni.showToast({ title: '已保存', icon: 'success' })
}

function goTo(url) {
  uni.navigateTo({ url })
}
</script>

<style scoped>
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

/* 统计卡片点击反馈 */
.stat-card-tap {
  transition: transform 0.15s, box-shadow 0.15s;
}
.stat-card-tap:active {
  transform: scale(0.96);
  box-shadow: 0 2rpx 8rpx rgba(212,120,158,0.3);
}

/* 一级分类 */
.top-cat-section {
  margin-bottom: 8rpx;
}
.top-cat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 16rpx;
  background: #faf6f9;
  border-radius: 12rpx;
  margin-bottom: 4rpx;
}
.top-cat-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.top-cat-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #3d3040;
}
.top-cat-count {
  font-size: 24rpx;
  color: #d4789e;
  font-weight: 600;
}
.top-cat-arrow {
  font-size: 22rpx;
  color: #8a7e8d;
  transition: transform 0.2s;
}
.top-cat-arrow.expanded {
  transform: rotate(90deg);
}

/* 二级分类 */
.sub-cat-list {
  padding: 8rpx 0 8rpx 40rpx;
}
.sub-cat-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14rpx 16rpx;
  border-bottom: 2rpx solid #f5f0f4;
}
.sub-cat-item:last-child {
  border-bottom: none;
}
.sub-cat-link {
  border-radius: 8rpx;
  transition: background 0.15s;
}
.sub-cat-link:active {
  background: #fdf0f5;
}
.sub-cat-name {
  font-size: 26rpx;
  color: #5a4e5d;
}
.sub-cat-right {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.sub-cat-count {
  font-size: 24rpx;
  color: #8a7e8d;
}
.sub-cat-go {
  font-size: 28rpx;
  color: #c4b0c0;
}
.sub-cat-empty {
  font-size: 24rpx;
  color: #bbb;
  padding: 12rpx 16rpx;
}

.recent-item {
  display: flex;
  align-items: center;
  padding: 18rpx 0;
  border-bottom: 2rpx solid #efe8ed;
}
.recent-item:last-child { border-bottom: none; }
.recent-thumb {
  width: 80rpx;
  height: 80rpx;
  border-radius: 14rpx;
  overflow: hidden;
  flex-shrink: 0;
  margin-right: 20rpx;
  background: #faf6f9;
  display: flex;
  align-items: center;
  justify-content: center;
}
.recent-thumb image {
  width: 100%;
  height: 100%;
}
.placeholder-text { font-size: 36rpx; }
.recent-info { flex: 1; }
.recent-name {
  font-size: 28rpx;
  font-weight: 600;
  margin-bottom: 6rpx;
}
.recent-meta { display: flex; flex-wrap: wrap; }
.recent-right { text-align: right; flex-shrink: 0; }
.recent-price {
  font-size: 28rpx;
  font-weight: 700;
  color: #d4789e;
}
.recent-date {
  font-size: 22rpx;
  color: #8a7e8d;
  margin-top: 4rpx;
}

.shortcut-grid {
  display: flex;
  justify-content: space-around;
}
.shortcut-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx;
}
.shortcut-icon { font-size: 52rpx; margin-bottom: 10rpx; }
.shortcut-text { font-size: 24rpx; color: #8a7e8d; }

/* 标题行（含编辑按钮） */
.card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}
.edit-btn {
  display: flex;
  align-items: center;
  padding: 10rpx 24rpx;
  border-radius: 24rpx;
  background: #f5d5e5;
  border: 2rpx solid #e8a0bf;
}
.edit-btn-icon { font-size: 28rpx; margin-right: 8rpx; }
.edit-btn-text { font-size: 26rpx; color: #d4789e; font-weight: 500; }

/* 弹窗 */
.sc-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sc-mask-bg {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.45);
}
.sc-dialog {
  position: relative;
  z-index: 1000;
  width: 92%;
  background: #fff;
  border-radius: 28rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 48rpx rgba(61,48,64,0.18);
}
.sc-header {
  padding: 36rpx 36rpx 24rpx;
  background: linear-gradient(135deg, #fdf5f9, #fff);
  border-bottom: 2rpx solid #f0e8ed;
}
.sc-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #3d3040;
  display: block;
}
.sc-hint {
  font-size: 24rpx;
  color: #d4789e;
  margin-top: 8rpx;
  display: block;
  font-weight: 500;
}
.sc-body {
  padding: 12rpx 16rpx;
  max-height: 640rpx;
  overflow-y: auto;
  box-sizing: border-box;
}

/* 选项行 */
.opt-row {
  display: flex;
  align-items: center;
  padding: 20rpx 12rpx;
  margin: 6rpx 0;
  border-radius: 16rpx;
  transition: background 0.15s, opacity 0.15s;
  box-sizing: border-box;
  overflow: visible;
}
.opt-row:active {
  background: #faf0f5;
}
.opt-active {
  background: #fdf0f6;
  box-shadow: inset 0 0 0 2rpx #f0c8db;
}
.opt-disabled {
  opacity: 0.35;
}

/* 图标容器 - 固定大小确保对齐 */
.opt-icon-wrap {
  width: 56rpx;
  height: 56rpx;
  border-radius: 14rpx;
  background: #faf6f9;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-right: 16rpx;
}
.opt-active .opt-icon-wrap {
  background: #f5dde8;
}
.opt-icon {
  font-size: 32rpx;
  line-height: 1;
}

/* 名称 */
.opt-name {
  flex: 1;
  font-size: 28rpx;
  color: #3d3040;
  font-weight: 500;
}
.opt-active .opt-name {
  color: #c0607e;
  font-weight: 600;
}

/* 自定义 checkbox */
.opt-checkbox {
  width: 40rpx;
  height: 40rpx;
  min-width: 40rpx;
  border-radius: 10rpx;
  border: 3rpx solid #d0c4cc;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-left: 12rpx;
  transition: all 0.15s;
}
.opt-checkbox.checked {
  background: linear-gradient(135deg, #e8a0bf, #d4789e);
  border-color: #d4789e;
}
.opt-check-mark {
  font-size: 24rpx;
  color: #fff;
  font-weight: 700;
  line-height: 1;
}

.sc-footer {
  display: flex;
  border-top: 2rpx solid #f0e8ed;
}
.sc-btn {
  flex: 1;
  text-align: center;
  padding: 28rpx 0;
  font-size: 30rpx;
  font-weight: 600;
}
.sc-btn-cancel {
  color: #8a7e8d;
  border-right: 2rpx solid #f0e8ed;
}
.sc-btn-confirm {
  color: #d4789e;
}
.sc-btn-disabled {
  opacity: 0.4;
}
</style>
