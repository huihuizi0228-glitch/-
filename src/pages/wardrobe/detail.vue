<template>
  <view class="page-container" v-if="clothing">
    <!-- 大图区域 -->
    <view class="detail-img" @tap="previewImage">
      <image v-if="clothing.image" :src="clothing.image" mode="aspectFill" />
      <view v-else class="detail-img-placeholder">
        <text class="placeholder-icon">👚</text>
        <text class="placeholder-text">暂无图片</text>
      </view>
    </view>

    <!-- 基本信息卡片 -->
    <view class="card">
      <view class="detail-name">{{ clothing.name }}</view>
      <view class="detail-tags">
        <text class="tag tag-primary">{{ store.getCategoryName(clothing.categoryId) }}</text>
        <text v-if="clothing.style" class="tag tag-accent">{{ clothing.style }}</text>
        <text v-if="clothing.color" class="tag tag-secondary">
          <text class="color-dot" :style="{ background: getColorHex(clothing.color) }"></text>
          {{ clothing.color }}
        </text>
      </view>

      <view class="detail-info-grid">
        <view class="info-item">
          <text class="info-label">💰 价格</text>
          <text class="info-value price">¥{{ clothing.price || 0 }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">📅 购入日期</text>
          <text class="info-value">{{ clothing.purchaseDate || '未记录' }}</text>
        </view>
        <view v-if="clothing.platform" class="info-item">
          <text class="info-label">📦 购买平台</text>
          <text class="info-value">{{ clothing.platform }}</text>
        </view>
        <view v-if="clothing.brand" class="info-item">
          <text class="info-label">🏷️ 品牌</text>
          <text class="info-value">{{ clothing.brand }}</text>
        </view>
      </view>

      <view v-if="clothing.note" class="detail-note">
        <text class="info-label">📝 备注</text>
        <view class="note-content">{{ clothing.note }}</view>
      </view>
    </view>

    <!-- 搭配引用 -->
    <view class="card" v-if="relatedOutfits.length > 0">
      <view class="card-title">✨ 出现在 {{ relatedOutfits.length }} 套搭配中</view>
      <view v-for="o in relatedOutfits" :key="o.id" class="outfit-ref-item" @tap="goOutfitDetail(o.id)">
        <view class="outfit-ref-thumbs">
          <image v-for="cid in o.clothingIds.slice(0, 3)" :key="cid"
                 :src="getClothingImage(cid)" mode="aspectFill" class="outfit-ref-thumb" />
          <text v-if="o.clothingIds.length > 3" class="outfit-ref-more">+{{ o.clothingIds.length - 3 }}</text>
        </view>
        <view class="outfit-ref-info">
          <text class="outfit-ref-name">{{ o.name }}</text>
          <view class="outfit-ref-tags">
            <text v-for="s in o.seasons.slice(0, 2)" :key="s" class="tag tag-primary" style="font-size: 20rpx; padding: 4rpx 12rpx;">{{ s }}</text>
          </view>
        </view>
        <text class="menu-arrow">›</text>
      </view>
    </view>
    <view class="card" v-else>
      <view class="card-title">✨ 搭配引用</view>
      <view class="empty-ref">暂未被任何搭配引用</view>
    </view>

    <!-- 底部操作栏 -->
    <view class="detail-actions">
      <button class="btn btn-primary" style="flex: 1;" @tap="goEdit">✏️ 编辑</button>
      <button class="btn btn-ghost" @tap="handleRetire" v-if="!clothing.retired">🗑️ 淘汰</button>
    </view>
  </view>

  <!-- 加载失败 -->
  <view v-else class="page-container">
    <view class="empty-state">
      <view class="empty-icon">❓</view>
      <view class="empty-text">找不到这件衣物</view>
      <button class="btn btn-primary" @tap="goBack">返回衣橱</button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, showConfirm, getColorHex } from '@/utils/helpers'

const store = useWardrobeStore()

// 从 URL 获取衣物 ID
const id = ref('')
onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  id.value = currentPage?.options?.id || currentPage?.$page?.options?.id || ''
})

const clothing = computed(() => store.getClothing(id.value))

// 该衣物出现在哪些搭配中
const relatedOutfits = computed(() => {
  if (!id.value) return []
  return store.outfits.filter(o => o.clothingIds.includes(id.value))
})

function getClothingImage(cid) {
  const c = store.getClothing(cid)
  return c?.image || ''
}

function previewImage() {
  if (clothing.value?.image) {
    uni.previewImage({
      urls: [clothing.value.image],
      current: clothing.value.image
    })
  }
}

function goEdit() {
  uni.navigateTo({ url: `/pages/wardrobe/edit?id=${id.value}` })
}

function goOutfitDetail(outfitId) {
  uni.navigateTo({ url: `/pages/outfits/detail?id=${outfitId}` })
}

async function handleRetire() {
  const yes = await showConfirm(`确定要淘汰「${clothing.value.name}」吗？`)
  if (yes) {
    store.retireClothing(id.value)
    showToast('已淘汰，可在回收站找到')
    setTimeout(() => uni.navigateBack(), 500)
  }
}

function goBack() {
  uni.navigateBack()
}
</script>

<style scoped>
/* 大图 */
.detail-img {
  width: 100%;
  height: 560rpx;
  border-radius: 24rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
  background: #fff;
  box-shadow: 0 4rpx 24rpx rgba(61,48,64,0.06);
}
.detail-img image {
  width: 100%;
  height: 100%;
}
.detail-img-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #faf6f9;
}
.placeholder-icon { font-size: 100rpx; }
.placeholder-text { font-size: 24rpx; color: #8a7e8d; margin-top: 12rpx; }

/* 名称 */
.detail-name {
  font-size: 38rpx;
  font-weight: 700;
  margin-bottom: 16rpx;
}

/* 标签 */
.detail-tags {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 24rpx;
}

/* 信息网格 */
.detail-info-grid {
  display: flex;
  flex-wrap: wrap;
}
.info-item {
  width: 50%;
  margin-bottom: 20rpx;
}
.info-label {
  font-size: 24rpx;
  color: #8a7e8d;
  display: block;
  margin-bottom: 6rpx;
}
.info-value {
  font-size: 28rpx;
  font-weight: 500;
}
.info-value.price {
  font-size: 34rpx;
  font-weight: 700;
  color: #d4789e;
}

/* 备注 */
.detail-note {
  margin-top: 8rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid #efe8ed;
}
.note-content {
  font-size: 28rpx;
  line-height: 1.8;
  color: #3d3040;
  margin-top: 8rpx;
}

/* 搭配引用 */
.outfit-ref-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #efe8ed;
}
.outfit-ref-item:last-child { border-bottom: none; }
.outfit-ref-thumbs {
  display: flex;
  align-items: center;
  margin-right: 16rpx;
}
.outfit-ref-thumb {
  width: 64rpx;
  height: 64rpx;
  border-radius: 10rpx;
  margin-right: 6rpx;
}
.outfit-ref-more {
  font-size: 20rpx;
  color: #8a7e8d;
  margin-left: 4rpx;
}
.outfit-ref-info { flex: 1; }
.outfit-ref-name { font-size: 28rpx; font-weight: 600; }
.outfit-ref-tags { margin-top: 6rpx; }
.empty-ref { font-size: 26rpx; color: #8a7e8d; text-align: center; padding: 24rpx 0; }

/* 底部操作栏 */
.detail-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
  padding-bottom: 40rpx;
}
</style>
