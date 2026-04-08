<template>
  <view class="page-container">
    <view class="page-header">
      <view>
        <view class="page-title">📈 图表分析</view>
        <view class="page-subtitle">从时间和价格维度分析购衣趋势</view>
      </view>
    </view>

    <!-- 时间粒度 -->
    <view class="filter-bar">
      <view class="filter-label">时间粒度</view>
      <view class="filter-options">
        <text class="filter-btn" :class="{ active: timeAxis === 'month' }" @tap="timeAxis = 'month'">按月份</text>
        <text class="filter-btn" :class="{ active: timeAxis === 'year' }" @tap="timeAxis = 'year'">按年度</text>
      </view>
    </view>

    <!-- 数据为空 -->
    <view v-if="buckets.length === 0" class="empty-state">
      <view class="empty-icon">📈</view>
      <view class="empty-text">暂无足够的数据生成图表</view>
    </view>

    <template v-else>
      <!-- 购买数量统计 -->
      <view class="card">
        <view class="card-title">📊 购买数量趋势</view>
        <view class="chart-area">
          <view v-for="(b, idx) in buckets" :key="b.label" class="bar-group" @tap="showDetail(b)">
            <view class="bar-wrapper">
              <view class="bar bar-count" :style="{ height: getBarHeight(b.items.length, maxCount) + 'rpx' }">
                <text class="bar-value">{{ b.items.length }}</text>
              </view>
            </view>
            <text class="bar-label">{{ shortLabel(b.label) }}</text>
          </view>
        </view>
      </view>

      <!-- 花费统计 -->
      <view class="card">
        <view class="card-title">💰 花费总额趋势</view>
        <view class="chart-area">
          <view v-for="(b, idx) in buckets" :key="b.label" class="bar-group" @tap="showDetail(b)">
            <view class="bar-wrapper">
              <view class="bar bar-price" :style="{ height: getBarHeight(getTotal(b), maxPrice) + 'rpx' }">
                <text class="bar-value">¥{{ getTotal(b) }}</text>
              </view>
            </view>
            <text class="bar-label">{{ shortLabel(b.label) }}</text>
          </view>
        </view>
      </view>

      <!-- 分类占比 -->
      <view class="card">
        <view class="card-title">🏷️ 分类占比</view>
        <view v-for="cat in categoryStats" :key="cat.name" class="proportion-item">
          <view class="proportion-header">
            <text class="proportion-name">{{ cat.name }}</text>
            <text class="proportion-count">{{ cat.count }} 件 ({{ cat.percent }}%)</text>
          </view>
          <view class="proportion-bar-bg">
            <view class="proportion-bar-fill" :style="{ width: cat.percent + '%' }"></view>
          </view>
        </view>
      </view>
    </template>

    <!-- 详情弹窗 -->
    <view v-if="showDetailModal" class="modal-overlay">
      <view class="modal-mask-bg" @tap="showDetailModal = false"></view>
      <view class="modal-dialog">
        <view class="modal-title">📋 {{ detailTitle }}</view>
        <view v-if="detailItems.length === 0" class="empty-state" style="padding: 40rpx;">
          <view class="empty-text">该时段没有衣物记录</view>
        </view>
        <scroll-view v-else scroll-y style="max-height: 60vh;">
          <view v-for="c in detailItems" :key="c.id" class="detail-item">
            <view class="detail-thumb">
              <image v-if="c.image" :src="c.image" mode="aspectFill" />
              <view v-else class="rank-placeholder">👚</view>
            </view>
            <view class="detail-info">
              <view class="detail-name">{{ c.name }}</view>
              <view class="detail-sub">{{ store.getCategoryName(c.categoryId) }} · ¥{{ c.price }} · {{ c.purchaseDate }}</view>
            </view>
          </view>
        </scroll-view>
        <button class="btn btn-ghost btn-block" style="margin-top: 28rpx;" @tap="showDetailModal = false">关闭</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'

const store = useWardrobeStore()
const timeAxis = ref('month')

const buckets = computed(() => {
  const all = store.activeClothes
  if (all.length === 0) return []
  const map = {}
  all.forEach(c => {
    if (!c.purchaseDate) return
    const key = timeAxis.value === 'month' ? c.purchaseDate.slice(0, 7) : c.purchaseDate.slice(0, 4)
    if (!map[key]) map[key] = []
    map[key].push(c)
  })
  const keys = Object.keys(map).sort()
  if (keys.length === 0) return []
  const result = []
  if (timeAxis.value === 'month') {
    let [y, m] = keys[0].split('-').map(Number)
    const [ey, em] = keys[keys.length - 1].split('-').map(Number)
    while (y < ey || (y === ey && m <= em)) {
      const k = `${y}-${String(m).padStart(2, '0')}`
      result.push({ label: k, items: map[k] || [] })
      m++
      if (m > 12) { m = 1; y++ }
    }
  } else {
    let y = parseInt(keys[0])
    const ey = parseInt(keys[keys.length - 1])
    while (y <= ey) {
      const k = String(y)
      result.push({ label: k, items: map[k] || [] })
      y++
    }
  }
  return result
})

const maxCount = computed(() => Math.max(1, ...buckets.value.map(b => b.items.length)))
const maxPrice = computed(() => Math.max(1, ...buckets.value.map(b => getTotal(b))))

function getTotal(b) {
  return b.items.reduce((s, c) => s + (c.price || 0), 0)
}

function getBarHeight(val, max) {
  if (max === 0) return 0
  return Math.max(8, Math.round((val / max) * 280))
}

function shortLabel(label) {
  if (label.length === 7) return label.slice(5) + '月'
  return label + '年'
}

// 分类占比
const categoryStats = computed(() => {
  const total = store.activeClothes.length
  if (total === 0) return []
  return store.categories
    .map(cat => {
      const count = store.clothesByCategory(cat.id).length
      return {
        name: cat.name,
        count,
        percent: Math.round((count / total) * 100)
      }
    })
    .filter(x => x.count > 0)
    .sort((a, b) => b.count - a.count)
})

// 详情弹窗
const showDetailModal = ref(false)
const detailTitle = ref('')
const detailItems = ref([])

function showDetail(b) {
  detailTitle.value = `${b.label} 购入衣物`
  detailItems.value = b.items
  showDetailModal.value = true
}
</script>

<style scoped>
.chart-area {
  display: flex;
  align-items: flex-end;
  overflow-x: auto;
  padding: 20rpx 0;
  min-height: 400rpx;
}
.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 80rpx;
  flex: 1;
}
.bar-wrapper {
  height: 300rpx;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.bar {
  width: 48rpx;
  border-radius: 8rpx 8rpx 0 0;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-height: 8rpx;
  transition: height 0.3s;
}
.bar-count { background: rgba(232,160,191,0.6); }
.bar-price { background: rgba(240,194,122,0.6); }
.bar-value {
  font-size: 18rpx;
  color: #3d3040;
  white-space: nowrap;
  transform: translateY(-30rpx);
}
.bar-label {
  font-size: 20rpx;
  color: #8a7e8d;
  margin-top: 8rpx;
  white-space: nowrap;
}

.proportion-item { margin-bottom: 24rpx; }
.proportion-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8rpx;
}
.proportion-name { font-size: 26rpx; font-weight: 500; }
.proportion-count { font-size: 24rpx; color: #8a7e8d; }
.proportion-bar-bg {
  height: 16rpx;
  background: #efe8ed;
  border-radius: 8rpx;
  overflow: hidden;
}
.proportion-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #e8a0bf, #f0c27a);
  border-radius: 8rpx;
  transition: width 0.5s;
}

.detail-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 2rpx solid #efe8ed;
}
.detail-item:last-child { border-bottom: none; }
.detail-thumb {
  width: 88rpx;
  height: 88rpx;
  border-radius: 14rpx;
  overflow: hidden;
  flex-shrink: 0;
  margin-right: 20rpx;
}
.detail-thumb image { width: 100%; height: 100%; }
.detail-info { flex: 1; }
.detail-name { font-weight: 600; font-size: 28rpx; }
.detail-sub { font-size: 24rpx; color: #8a7e8d; margin-top: 4rpx; }

/* 弹窗三层分离 */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-mask-bg {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(61,48,64,0.5);
}
.modal-dialog {
  position: relative;
  z-index: 1000;
  width: 90%;
  max-height: 80vh;
  background: #fff;
  border-radius: 24rpx;
  padding: 40rpx;
  overflow: hidden;
}
</style>
