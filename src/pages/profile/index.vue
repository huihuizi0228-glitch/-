<template>
  <view class="page-container">
    <view class="page-header">
      <view>
        <view class="page-title">👤 我的</view>
        <view class="page-subtitle">管理你的衣橱</view>
      </view>
    </view>

    <!-- 概览卡片 -->
    <view class="card profile-card">
      <view class="profile-avatar">👗</view>
      <view class="profile-info">
        <view class="profile-name">智能衣橱</view>
        <view class="profile-desc">v1.0.3 · 个人衣橱管理工具</view>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="card" style="padding: 0;">
      <view class="menu-item" @tap="goTo('/pages/calendar/index')">
        <text class="menu-icon">📅</text>
        <text class="menu-text">穿搭日历</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="goTo('/pages/calendar/stats')">
        <text class="menu-icon">📊</text>
        <text class="menu-text">穿着统计</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="goTo('/pages/categories/index')">
        <text class="menu-icon">🏷️</text>
        <text class="menu-text">分类管理</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="goTo('/pages/stats/index')">
        <text class="menu-icon">🔥</text>
        <text class="menu-text">百搭排行</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="goTo('/pages/charts/index')">
        <text class="menu-icon">📈</text>
        <text class="menu-text">图表分析</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="goTo('/pages/recycle/index')">
        <text class="menu-icon">🗑️</text>
        <text class="menu-text">回收站</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" style="border-bottom: none;" @tap="goTo('/pages/data/index')">
        <text class="menu-icon">💾</text>
        <text class="menu-text">数据管理</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

  </view>
</template>

<script setup>
import { useWardrobeStore } from '@/stores/wardrobe'

const store = useWardrobeStore()

function goTo(url) {
  uni.navigateTo({ url })
}
</script>

<style scoped>
.profile-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
}
.profile-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #e8a0bf, #f0c27a);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
}
.profile-info { flex: 1; }
.profile-name { font-size: 34rpx; font-weight: 700; }
.profile-desc { font-size: 24rpx; color: #8a7e8d; margin-top: 4rpx; }

.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx 32rpx;
  border-bottom: 2rpx solid #efe8ed;
}
.menu-icon { font-size: 36rpx; margin-right: 20rpx; }
.menu-text { flex: 1; font-size: 30rpx; }
.menu-arrow { font-size: 32rpx; color: #8a7e8d; }
</style>
