<template>
  <view class="page-container">
    <view class="page-header">
      <view>
        <view class="page-title">🗑️ 回收站</view>
        <view class="page-subtitle">已淘汰的衣物</view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="store.retiredClothes.length === 0" class="empty-state">
      <view class="empty-icon">🗑️</view>
      <view class="empty-text">回收站为空</view>
    </view>

    <!-- 淘汰衣物列表 -->
    <view v-else>
      <view class="grid-2">
        <view v-for="c in store.retiredClothes" :key="c.id">
          <view class="clothing-card" style="position: relative;">
            <view class="retire-badge">已淘汰</view>
            <view class="card-img">
              <image v-if="c.image" :src="c.image" mode="aspectFill" />
              <text v-else class="placeholder-text">👚</text>
            </view>
            <view class="card-body">
              <view class="card-name">{{ c.name }}</view>
              <view class="card-meta">
                <text class="tag tag-primary">{{ store.getCategoryName(c.categoryId) }}</text>
              </view>
              <view style="display: flex; align-items: center; justify-content: space-between;">
                <text class="card-price">¥{{ c.price }}</text>
                <text class="card-date">{{ c.purchaseDate }}</text>
              </view>
              <view class="card-actions">
                <button class="btn btn-success btn-sm" @tap="handleRestore(c)">♻️ 恢复</button>
                <button class="btn btn-ghost btn-sm" style="color: #e87a7a;" @tap="handleDelete(c.id)">🗑️ 永久删除</button>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, showConfirm } from '@/utils/helpers'

const store = useWardrobeStore()

function handleRestore(c) {
  store.restoreClothing(c.id)
  showToast('已恢复到衣橱')
}

async function handleDelete(id) {
  const yes = await showConfirm('⚠️ 永久删除后不可恢复！\n确定要永久删除这件衣物吗？', '永久删除')
  if (yes) {
    store.deleteClothing(id)
    showToast('已永久删除')
  }
}
</script>

<style scoped>
.placeholder-text { font-size: 80rpx; }
.card-img {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #faf6f9;
}
</style>
