<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <view>
        <view class="page-title">📊 穿着统计</view>
        <view class="page-subtitle">数据驱动你的穿搭决策</view>
      </view>
    </view>

    <!-- 总览数据 -->
    <view class="grid-4">
      <view>
        <view class="stat-card">
          <view class="stat-icon">📅</view>
          <view class="stat-value">{{ totalWearDays }}</view>
          <view class="stat-label">记录天数</view>
        </view>
      </view>
      <view>
        <view class="stat-card">
          <view class="stat-icon">👗</view>
          <view class="stat-value">{{ wornItemCount }}</view>
          <view class="stat-label">穿过件数</view>
        </view>
      </view>
      <view>
        <view class="stat-card">
          <view class="stat-icon">💤</view>
          <view class="stat-value">{{ store.idleClothing.length }}</view>
          <view class="stat-label">从未穿过</view>
        </view>
      </view>
      <view>
        <view class="stat-card">
          <view class="stat-icon">🔥</view>
          <view class="stat-value">{{ store.monthWearDays }}</view>
          <view class="stat-label">本月天数</view>
        </view>
      </view>
    </view>

    <!-- 穿着频率排行 -->
    <view class="card">
      <view class="card-title">🔥 最常穿的衣物</view>
      <view v-if="store.wearRanking.length === 0" class="empty-hint">
        还没有穿搭记录，快去记录吧！
      </view>
      <view v-else>
        <view v-for="(item, idx) in store.wearRanking.slice(0, 10)" :key="item.id"
              class="rank-item" @tap="goDetail(item.id)">
          <view class="rank-num" :class="rankClass(idx)">{{ idx + 1 }}</view>
          <view class="rank-thumb">
            <image v-if="item.image" :src="item.image" mode="aspectFill" />
            <text v-else style="font-size: 36rpx;">👚</text>
          </view>
          <view class="rank-info">
            <view class="rank-name">{{ item.name }}</view>
            <view class="rank-meta">
              <text class="tag tag-primary" style="font-size: 20rpx; padding: 4rpx 12rpx;">穿了 {{ item.wearCount }} 次</text>
              <text v-if="item.costPerWear !== null" class="tag tag-success" style="font-size: 20rpx; padding: 4rpx 12rpx;">
                ¥{{ item.costPerWear }}/次
              </text>
            </view>
          </view>
          <text class="rank-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 单次穿着成本最低 -->
    <view class="card" v-if="bestValueItems.length > 0">
      <view class="card-title">💰 性价比之王</view>
      <view class="page-subtitle" style="margin-bottom: 16rpx;">按「单次穿着成本」排序</view>
      <view v-for="(item, idx) in bestValueItems" :key="item.id"
            class="value-item" @tap="goDetail(item.id)">
        <view class="value-rank">{{ idx + 1 }}</view>
        <view class="value-thumb">
          <image v-if="item.image" :src="item.image" mode="aspectFill" />
          <text v-else style="font-size: 32rpx;">👚</text>
        </view>
        <view class="value-info">
          <view class="value-name">{{ item.name }}</view>
          <view class="value-meta">
            原价 ¥{{ item.price || 0 }} · 穿了 {{ item.wearCount }} 次
          </view>
        </view>
        <view class="value-cost">
          <text class="value-cost-num">¥{{ item.costPerWear }}</text>
          <text class="value-cost-label">/次</text>
        </view>
      </view>
    </view>

    <!-- 闲置衣物 -->
    <view class="card" v-if="store.idleClothing.length > 0">
      <view class="card-title">💤 从未穿过的衣物</view>
      <view class="page-subtitle" style="margin-bottom: 16rpx;">买了但一次都没穿过，考虑搭配一下？</view>
      <view class="idle-grid">
        <view v-for="c in store.idleClothing.slice(0, 12)" :key="c.id"
              class="idle-item" @tap="goDetail(c.id)">
          <view class="idle-img">
            <image v-if="c.image" :src="c.image" mode="aspectFill" />
            <text v-else style="font-size: 36rpx;">👚</text>
          </view>
          <view class="idle-name">{{ c.name }}</view>
          <view class="idle-price">¥{{ c.price || 0 }}</view>
        </view>
      </view>
      <view v-if="store.idleClothing.length > 12" class="more-hint">
        还有 {{ store.idleClothing.length - 12 }} 件...
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'

const store = useWardrobeStore()

const totalWearDays = computed(() => store.dailyWears.length)

const wornItemCount = computed(() => {
  const worn = new Set()
  store.dailyWears.forEach(d => {
    (d.clothingIds || []).forEach(cid => worn.add(cid))
  })
  return worn.size
})

// 性价比排行（只看穿过且有价格的，单次成本最低的前10）
const bestValueItems = computed(() => {
  return store.wearRanking
    .filter(c => c.costPerWear !== null && c.costPerWear > 0)
    .sort((a, b) => a.costPerWear - b.costPerWear)
    .slice(0, 10)
})

function rankClass(idx) {
  if (idx === 0) return 'rank-1'
  if (idx === 1) return 'rank-2'
  if (idx === 2) return 'rank-3'
  return 'rank-other'
}

function goDetail(id) {
  uni.navigateTo({ url: `/pages/wardrobe/detail?id=${id}` })
}
</script>

<style scoped>
.rank-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 6rpx;
}
.rank-arrow {
  font-size: 32rpx;
  color: #8a7e8d;
  margin-left: 12rpx;
}

.empty-hint {
  text-align: center;
  padding: 40rpx;
  color: #8a7e8d;
  font-size: 26rpx;
}

/* 性价比列表 */
.value-item {
  display: flex;
  align-items: center;
  padding: 18rpx 0;
  border-bottom: 2rpx solid #efe8ed;
}
.value-item:last-child { border-bottom: none; }
.value-rank {
  width: 40rpx;
  font-size: 28rpx;
  font-weight: 700;
  color: #d4789e;
  text-align: center;
  flex-shrink: 0;
  margin-right: 12rpx;
}
.value-thumb {
  width: 80rpx;
  height: 80rpx;
  border-radius: 14rpx;
  overflow: hidden;
  flex-shrink: 0;
  margin-right: 16rpx;
  background: #faf6f9;
  display: flex;
  align-items: center;
  justify-content: center;
}
.value-thumb image { width: 100%; height: 100%; }
.value-info { flex: 1; }
.value-name { font-size: 28rpx; font-weight: 600; }
.value-meta { font-size: 22rpx; color: #8a7e8d; margin-top: 4rpx; }
.value-cost {
  display: flex;
  align-items: baseline;
  flex-shrink: 0;
  margin-left: 12rpx;
}
.value-cost-num {
  font-size: 32rpx;
  font-weight: 700;
  color: #7ac4a0;
}
.value-cost-label {
  font-size: 22rpx;
  color: #8a7e8d;
}

/* 闲置衣物网格 */
.idle-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.idle-item {
  width: calc(33.33% - 12rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.idle-img {
  width: 100%;
  height: 180rpx;
  border-radius: 16rpx;
  overflow: hidden;
  background: #faf6f9;
  display: flex;
  align-items: center;
  justify-content: center;
}
.idle-img image { width: 100%; height: 100%; }
.idle-name {
  font-size: 24rpx;
  font-weight: 500;
  margin-top: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
  text-align: center;
}
.idle-price {
  font-size: 22rpx;
  color: #d4789e;
  font-weight: 600;
}

.more-hint {
  text-align: center;
  padding: 16rpx;
  color: #8a7e8d;
  font-size: 24rpx;
}
</style>
