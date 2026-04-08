<template>
  <view class="page-container">
    <!-- 日期 -->
    <view class="record-date-bar">
      <text class="record-date-icon">📅</text>
      <text class="record-date-text">{{ dateLabel }}</text>
    </view>

    <!-- 快捷：从搭配方案选 -->
    <view class="card" v-if="store.activeOutfits.length > 0">
      <view class="card-title">✨ 从搭配方案选择</view>
      <scroll-view scroll-x class="outfit-scroll">
        <view class="outfit-scroll-inner">
          <view v-for="o in store.activeOutfits" :key="o.id"
                class="outfit-chip"
                :class="{ selected: form.outfitId === o.id }"
                @tap="selectOutfit(o)">
            <text class="outfit-chip-name">{{ o.name }}</text>
            <text class="outfit-chip-count">{{ o.clothingIds.length }}件</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 选择衣物 -->
    <view class="card">
      <view class="card-title">👗 今天穿了什么 <text class="selected-count">（已选 {{ form.clothingIds.length }} 件）</text></view>

      <!-- 分类筛选 -->
      <view class="filter-options" style="margin-bottom: 16rpx;">
        <text class="filter-btn" :class="{ active: filterCat === '' }" @tap="filterCat = ''">全部</text>
        <text v-for="cat in store.topCategories" :key="cat.id"
              class="filter-btn" :class="{ active: filterCat === cat.id }"
              @tap="filterCat = cat.id">
          {{ cat.name }}
        </text>
      </view>

      <view v-if="filteredClothes.length === 0" class="empty-hint">
        暂无衣物，请先去添加
      </view>
      <view v-else class="selector-grid">
        <view v-for="c in filteredClothes" :key="c.id"
              class="selector-item" :class="{ selected: form.clothingIds.includes(c.id) }"
              @tap="toggleClothing(c.id)">
          <view v-if="form.clothingIds.includes(c.id)" class="check-mark">✓</view>
          <image v-if="c.image" :src="c.image" mode="aspectFill" />
          <view v-else class="selector-placeholder">
            <text style="font-size: 44rpx;">👚</text>
          </view>
          <view class="item-name">{{ c.name }}</view>
        </view>
      </view>
    </view>

    <!-- 心情 -->
    <view class="card">
      <view class="card-title">😊 今日心情</view>
      <view class="mood-grid">
        <view v-for="m in moods" :key="m"
              class="mood-item" :class="{ selected: form.mood === m }"
              @tap="form.mood = form.mood === m ? '' : m">
          <text class="mood-emoji">{{ m }}</text>
        </view>
      </view>
    </view>

    <!-- 穿搭笔记 -->
    <view class="card">
      <view class="card-title">💬 穿搭笔记</view>
      <view class="note-wrapper">
        <textarea class="form-input note-input" v-model="form.note"
                  placeholder="今天的穿搭感受..."
                  :maxlength="100" />
        <view class="note-count">{{ (form.note || '').length }}/100</view>
      </view>
    </view>

    <!-- 保存按钮 -->
    <button class="btn btn-primary btn-block" style="margin-top: 20rpx;" @tap="handleSave">
      ✅ 保存穿搭记录
    </button>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, getToday } from '@/utils/helpers'

const store = useWardrobeStore()

const moods = ['😊', '🥰', '😎', '🤩', '😌', '🥱', '😢', '🤔']

const date = ref(getToday())
const filterCat = ref('')

const form = ref({
  clothingIds: [],
  outfitId: '',
  mood: '',
  note: ''
})

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const d = currentPage?.options?.date || currentPage?.$page?.options?.date
  if (d) date.value = d

  // 如果已有记录，加载到表单
  const existing = store.getDailyWear(date.value)
  if (existing) {
    form.value = {
      clothingIds: [...existing.clothingIds],
      outfitId: existing.outfitId || '',
      mood: existing.mood || '',
      note: existing.note || ''
    }
  }
})

const dateLabel = computed(() => {
  if (date.value === getToday()) return '今天'
  const parts = date.value.split('-')
  return `${parseInt(parts[1])}月${parseInt(parts[2])}日`
})

const filteredClothes = computed(() => {
  let list = store.activeClothes
  if (filterCat.value) {
    const subIds = store.subCategories(filterCat.value).map(c => c.id)
    const allIds = [filterCat.value, ...subIds]
    list = list.filter(c => allIds.includes(c.categoryId))
  }
  return list
})

function toggleClothing(id) {
  const idx = form.value.clothingIds.indexOf(id)
  if (idx >= 0) {
    form.value.clothingIds.splice(idx, 1)
  } else {
    form.value.clothingIds.push(id)
  }
  // 取消搭配方案关联
  form.value.outfitId = ''
}

function selectOutfit(outfit) {
  if (form.value.outfitId === outfit.id) {
    // 取消选择
    form.value.outfitId = ''
    form.value.clothingIds = []
  } else {
    form.value.outfitId = outfit.id
    // 自动填充衣物
    form.value.clothingIds = [...outfit.clothingIds]
  }
}

function handleSave() {
  if (form.value.clothingIds.length === 0) {
    showToast('请至少选择一件衣物', 'error')
    return
  }
  store.saveDailyWear({
    date: date.value,
    clothingIds: [...form.value.clothingIds],
    outfitId: form.value.outfitId,
    mood: form.value.mood,
    note: form.value.note
  })
  showToast('穿搭已记录 ✨')
  setTimeout(() => {
    uni.navigateBack()
  }, 500)
}
</script>

<style scoped>
.record-date-bar {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
  padding: 20rpx 28rpx;
  background: linear-gradient(135deg, #fdf5f9, #f5e8f0);
  border-radius: 20rpx;
}
.record-date-icon { font-size: 36rpx; }
.record-date-text {
  font-size: 34rpx;
  font-weight: 700;
  color: #3d3040;
}

/* 搭配方案横向滚动 */
.outfit-scroll { white-space: nowrap; }
.outfit-scroll-inner {
  display: inline-flex;
  gap: 16rpx;
  padding-bottom: 8rpx;
}
.outfit-chip {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 28rpx;
  background: #faf6f9;
  border: 2rpx solid #efe8ed;
  border-radius: 16rpx;
  white-space: nowrap;
}
.outfit-chip.selected {
  background: #f5d5e5;
  border-color: #e8a0bf;
}
.outfit-chip-name {
  font-size: 26rpx;
  font-weight: 600;
  color: #3d3040;
}
.outfit-chip.selected .outfit-chip-name { color: #d4789e; }
.outfit-chip-count {
  font-size: 22rpx;
  color: #8a7e8d;
  margin-top: 4rpx;
}

.selected-count {
  font-size: 24rpx;
  font-weight: 400;
  color: #d4789e;
}

.empty-hint {
  text-align: center;
  padding: 40rpx;
  color: #8a7e8d;
  font-size: 26rpx;
}

/* 心情选择 */
.mood-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.mood-item {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #faf6f9;
  border: 3rpx solid transparent;
  transition: all 0.15s;
}
.mood-item.selected {
  border-color: #e8a0bf;
  background: #f5d5e5;
  transform: scale(1.15);
}
.mood-emoji { font-size: 40rpx; }

/* 笔记 */
.note-wrapper {
  position: relative;
}
.note-input {
  height: 120rpx !important;
  min-height: 120rpx !important;
  max-height: 120rpx !important;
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

.selector-placeholder {
  width: 100%;
  height: 140rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #faf6f9;
}
</style>
