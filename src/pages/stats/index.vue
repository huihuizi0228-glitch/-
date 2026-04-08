<template>
  <view class="page-container">
    <view class="page-header">
      <view>
        <view class="page-title">🔥 百搭排行</view>
        <view class="page-subtitle">看看哪些衣物最受搭配青睐</view>
      </view>
    </view>

    <!-- 搭配次数排行 -->
    <view class="card">
      <view class="card-title">👑 搭配次数排行榜</view>
      <view v-if="store.clothingRanking.length === 0" class="empty-state" style="padding: 60rpx;">
        <view class="empty-text">暂无搭配数据</view>
      </view>
      <view v-else>
        <view v-for="(item, idx) in store.clothingRanking" :key="item.id" class="rank-item">
          <view :class="['rank-num', idx < 3 ? 'rank-' + (idx + 1) : 'rank-other']">
            {{ idx + 1 }}
          </view>
          <view class="rank-thumb">
            <image v-if="item.image" :src="item.image" mode="aspectFill" />
            <view v-else class="rank-placeholder">👚</view>
          </view>
          <view class="rank-info">
            <view class="rank-name">{{ item.name }}</view>
            <view class="rank-count">搭配 {{ item.count }} 次 · {{ store.getCategoryName(item.categoryId) }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 低频使用 -->
    <view class="card">
      <view class="card-title">❄️ 低频使用衣物</view>
      <view v-if="store.lowUsageClothing.length === 0" class="empty-state" style="padding: 60rpx;">
        <view class="empty-text">所有衣物都被搭配过了！🎉</view>
      </view>
      <view v-else>
        <view v-for="item in store.lowUsageClothing" :key="item.id" class="rank-item">
          <view class="rank-num rank-other">-</view>
          <view class="rank-thumb">
            <image v-if="item.image" :src="item.image" mode="aspectFill" />
            <view v-else class="rank-placeholder">👚</view>
          </view>
          <view class="rank-info">
            <view class="rank-name">{{ item.name }}</view>
            <view class="rank-count">搭配 {{ item.count }} 次 · {{ store.getCategoryName(item.categoryId) }}</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useWardrobeStore } from '@/stores/wardrobe'

const store = useWardrobeStore()
</script>

<style scoped>
.rank-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #faf6f9;
  font-size: 36rpx;
}
</style>
