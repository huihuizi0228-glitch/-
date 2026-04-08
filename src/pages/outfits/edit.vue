<template>
  <view class="page-container">
    <!-- 搭配名称 -->
    <view class="form-group">
      <view class="form-label">搭配名称 <text class="required">*</text></view>
      <input class="form-input" v-model="form.name" placeholder="例如：春日通勤装" />
    </view>

    <!-- 季节 -->
    <view class="form-group">
      <view class="form-label">适用季节</view>
      <view class="filter-options">
        <text v-for="s in seasons" :key="s" class="filter-btn"
              :class="{ active: form.seasons.includes(s) }" @tap="toggleSeason(s)">
          {{ s }}
        </text>
      </view>
    </view>

    <!-- 场景 -->
    <view class="form-group">
      <view class="form-label">适用场景</view>
      <view class="filter-options">
        <text v-for="s in scenes" :key="s" class="filter-btn"
              :class="{ active: form.scenes.includes(s) }" @tap="toggleScene(s)">
          {{ s }}
        </text>
      </view>
    </view>

    <!-- 选择衣物 -->
    <view class="form-group">
      <view class="form-label">选择衣物 <text class="required">*</text></view>
      <view v-if="store.activeClothes.length === 0" style="color: #8a7e8d; font-size: 26rpx; padding: 40rpx 0;">
        暂无可选衣物
      </view>
      <view v-else class="selector-grid">
        <view v-for="c in store.activeClothes" :key="c.id"
              class="selector-item" :class="{ selected: form.clothingIds.includes(c.id) }"
              @tap="toggleClothing(c.id)">
          <view v-if="form.clothingIds.includes(c.id)" class="check-mark">✓</view>
          <image v-if="c.image" :src="c.image" mode="aspectFill" />
          <view v-else style="width: 100%; height: 140rpx; display: flex; align-items: center; justify-content: center; background: #faf6f9;">
            <text style="font-size: 44rpx;">👚</text>
          </view>
          <view class="item-name">{{ c.name }}</view>
        </view>
      </view>
    </view>

    <!-- 搭配心得 -->
    <view class="form-group">
      <view class="form-label">搭配心得</view>
      <view class="note-wrapper">
        <textarea class="form-input note-input" v-model="form.note" placeholder="搭配心得" :maxlength="100" />
        <view class="note-count">{{ (form.note || '').length }}/100</view>
      </view>
    </view>

    <!-- 提交 -->
    <button class="btn btn-primary btn-block" style="margin-top: 40rpx;" @tap="handleSave">
      ✏️ 保存修改
    </button>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, seasons, scenes } from '@/utils/helpers'

const store = useWardrobeStore()

const form = ref({
  id: '',
  name: '',
  seasons: [],
  scenes: [],
  clothingIds: [],
  note: ''
})

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = currentPage?.options?.id || currentPage?.$page?.options?.id
  if (id) {
    const item = store.outfits.find(o => o.id === id)
    if (item) {
      form.value = {
        ...item,
        seasons: [...item.seasons],
        scenes: [...item.scenes],
        clothingIds: [...item.clothingIds]
      }
    }
  }
})

function toggleArr(arr, val) {
  const idx = arr.indexOf(val)
  if (idx >= 0) arr.splice(idx, 1)
  else arr.push(val)
}
function toggleSeason(s) { toggleArr(form.value.seasons, s) }
function toggleScene(s) { toggleArr(form.value.scenes, s) }
function toggleClothing(id) { toggleArr(form.value.clothingIds, id) }

function handleSave() {
  if (!form.value.name?.trim()) {
    showToast('请输入搭配名称', 'error')
    return
  }
  if (form.value.clothingIds.length === 0) {
    showToast('请至少选择一件衣物', 'error')
    return
  }
  store.updateOutfit({ ...form.value })
  showToast('搭配已更新')
  setTimeout(() => {
    uni.navigateBack()
  }, 500)
}
</script>

<style scoped>
.required { color: #e87a7a; }
.note-wrapper {
  position: relative;
}
.note-input {
  height: 140rpx !important;
  min-height: 140rpx !important;
  max-height: 140rpx !important;
  padding: 20rpx 28rpx !important;
  line-height: 1.6;
  resize: none;
  overflow-y: auto;
}
.note-count {
  position: absolute;
  right: 20rpx;
  bottom: 12rpx;
  font-size: 22rpx;
  color: #bbb;
}
</style>
