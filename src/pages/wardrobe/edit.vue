<template>
  <view class="page-container">
    <!-- 图片 -->
    <view class="form-group">
      <view class="form-label">衣物图片</view>
      <view class="img-upload" @tap="chooseImage">
        <image v-if="form.image" :src="form.image" mode="aspectFill" />
        <template v-else>
          <text class="upload-icon">📷</text>
          <text class="upload-text">点击上传图片</text>
        </template>
      </view>
    </view>

    <!-- 名称 -->
    <view class="form-group">
      <view class="form-label">衣物名称 <text class="required">*</text></view>
      <input class="form-input" v-model="form.name" placeholder="例如：白色衬衫" />
    </view>

    <!-- 分类 -->
    <view class="form-group">
      <view class="form-label">分类 <text class="required">*</text></view>
      <view class="form-input picker-display" @tap="showCategoryPopup = true">
        {{ categoryDisplayText }}
        <text class="picker-arrow">▼</text>
      </view>
    </view>

    <!-- 时间 + 价格 -->
    <view style="display: flex; gap: 20rpx;">
      <view class="form-group" style="flex: 1;">
        <view class="form-label">购买时间 <text class="required">*</text></view>
        <picker mode="date" :value="form.purchaseDate" @change="onDateChange">
          <view class="form-input picker-display">
            {{ form.purchaseDate || '选择日期' }}
            <text class="picker-arrow">▼</text>
          </view>
        </picker>
      </view>
      <view class="form-group" style="flex: 1;">
        <view class="form-label">购买价格 <text class="required">*</text></view>
        <input class="form-input" type="digit" v-model="form.price" placeholder="¥" />
      </view>
    </view>

    <!-- 平台 + 风格 -->
    <view style="display: flex; gap: 20rpx;">
      <view class="form-group" style="flex: 1;">
        <view class="form-label">购买平台</view>
        <input class="form-input" v-model="form.platform" placeholder="淘宝、京东等" />
      </view>
      <view class="form-group" style="flex: 1;">
        <view class="form-label">风格</view>
        <view class="form-input picker-display" @tap="showStylePopup = true">
          {{ form.style || '选择风格' }}
          <text class="picker-arrow">▼</text>
        </view>
      </view>
    </view>

    <!-- 颜色 -->
    <view class="form-group">
      <view class="form-label">颜色</view>
      <view class="form-input picker-display" @tap="showColorPopup = true">
        <text v-if="form.color" class="color-dot" :style="{ background: getColorHex(form.color) }"></text>
        {{ form.color || '选择颜色' }}
        <text class="picker-arrow">▼</text>
      </view>
    </view>

    <!-- 提交按钮 -->
    <button class="btn btn-primary btn-block" style="margin-top: 40rpx;" @tap="handleSave">
      ✏️ 保存修改
    </button>

    <!-- ========== 风格弹出选择面板 ========== -->
    <view v-if="showStylePopup" class="popup-mask" @tap="showStylePopup = false">
      <view class="popup-panel" @tap.stop>
        <view class="popup-header">
          <text class="popup-title">选择风格</text>
          <view class="popup-header-right">
            <text class="popup-edit-btn" @tap="editingStyle = !editingStyle">{{ editingStyle ? '完成' : '编辑' }}</text>
            <text class="popup-close" @tap="showStylePopup = false">✕</text>
          </view>
        </view>
        <view class="popup-body">
          <!-- 新增输入行 -->
          <view v-if="editingStyle" class="popup-add-row">
            <input class="popup-add-input" v-model="newStyleName" placeholder="输入新风格名称" />
            <view class="popup-add-btn" @tap="handleAddStyle">添加</view>
          </view>
          <view class="popup-options">
            <view
              class="popup-option-item"
              :class="{ active: !editingStyle && form.style === '' }"
              @tap="!editingStyle && selectStyle('')"
            >无</view>
            <view
              v-for="s in store.styleList"
              :key="s"
              class="popup-option-item"
              :class="{ active: !editingStyle && form.style === s, editing: editingStyle }"
              @tap="!editingStyle && selectStyle(s)"
            >
              {{ s }}
              <text v-if="editingStyle" class="popup-del-icon" @tap.stop="handleDeleteStyle(s)">✕</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- ========== 颜色弹出选择面板 ========== -->
    <view v-if="showColorPopup" class="popup-mask" @tap="showColorPopup = false">
      <view class="popup-panel" @tap.stop>
        <view class="popup-header">
          <text class="popup-title">选择颜色</text>
          <view class="popup-header-right">
            <text class="popup-edit-btn" @tap="editingColor = !editingColor">{{ editingColor ? '完成' : '编辑' }}</text>
            <text class="popup-close" @tap="showColorPopup = false">✕</text>
          </view>
        </view>
        <view class="popup-body">
          <!-- 新增颜色输入行 -->
          <view v-if="editingColor" class="popup-add-row">
            <view class="color-input-group">
              <input class="popup-add-input" style="flex:1;" v-model="newColorName" placeholder="颜色名称" />
              <input class="popup-add-input popup-add-input-hex" v-model="newColorHex" placeholder="#hex" />
              <view class="color-preview-dot" :style="{ background: newColorHex || '#ccc' }"></view>
            </view>
            <view class="popup-add-btn" @tap="handleAddColor">添加</view>
          </view>
          <view class="popup-options">
            <view
              class="popup-option-item"
              :class="{ active: !editingColor && form.color === '' }"
              @tap="!editingColor && selectColor('')"
            >无</view>
            <view
              v-for="c in store.userColorMap"
              :key="c.name"
              class="popup-option-item popup-color-item"
              :class="{ active: !editingColor && form.color === c.name, editing: editingColor }"
              @tap="!editingColor && selectColor(c.name)"
            >
              <text class="color-dot" :style="{ background: c.hex }"></text>
              {{ c.name }}
              <text v-if="editingColor" class="popup-del-icon" @tap.stop="handleDeleteColor(c.name)">✕</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- ========== 分类弹出选择面板 ========== -->
    <view v-if="showCategoryPopup" class="popup-mask" @tap="showCategoryPopup = false">
      <view class="popup-panel popup-panel-tall" @tap.stop>
        <view class="popup-header">
          <text class="popup-title">选择分类</text>
          <text class="popup-close" @tap="showCategoryPopup = false">✕</text>
        </view>
        <view class="popup-body">
          <view class="category-popup-content">
            <!-- 一级分类列 -->
            <scroll-view class="cat-left" scroll-y>
              <view
                v-for="(topCat, idx) in store.topCategories"
                :key="topCat.id"
                class="cat-left-item"
                :class="{ active: selectedTopIdx === idx }"
                @tap="selectedTopIdx = idx"
              >{{ topCat.name }}</view>
            </scroll-view>
            <!-- 二级分类列 -->
            <scroll-view class="cat-right" scroll-y>
              <view
                v-if="currentTopCat"
                class="cat-right-item"
                :class="{ active: form.categoryId === currentTopCat.id }"
                @tap="selectCategory(currentTopCat.id)"
              >
                全部{{ currentTopCat.name }}
              </view>
              <view
                v-for="sub in currentSubCategories"
                :key="sub.id"
                class="cat-right-item"
                :class="{ active: form.categoryId === sub.id }"
                @tap="selectCategory(sub.id)"
              >{{ sub.name }}</view>
              <view v-if="currentSubCategories.length === 0 && !currentTopCat" class="cat-empty">
                暂无分类
              </view>
            </scroll-view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, getColorHex } from '@/utils/helpers'
import { chooseAndSaveImage } from '@/utils/image-storage'

const store = useWardrobeStore()

const form = ref({
  id: '',
  name: '',
  categoryId: '',
  purchaseDate: '',
  price: '',
  platform: '',
  style: '',
  color: '',
  image: '',
  retired: false
})

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = currentPage?.options?.id || currentPage?.$page?.options?.id
  if (id) {
    const item = store.getClothing(id)
    if (item) {
      form.value = { ...item, price: String(item.price || '') }
      // 初始化分类选择面板：定位到当前分类对应的一级分类
      const cat = store.categories.find(c => c.id === item.categoryId)
      if (cat && cat.parentId) {
        const topIdx = store.topCategories.findIndex(c => c.id === cat.parentId)
        if (topIdx >= 0) selectedTopIdx.value = topIdx
      } else if (cat) {
        const topIdx = store.topCategories.findIndex(c => c.id === cat.id)
        if (topIdx >= 0) selectedTopIdx.value = topIdx
      }
    }
  }
})

// ========== 弹出面板控制 ==========
const showStylePopup = ref(false)
const showColorPopup = ref(false)
const showCategoryPopup = ref(false)

// 编辑模式
const editingStyle = ref(false)
const editingColor = ref(false)
const newStyleName = ref('')
const newColorName = ref('')
const newColorHex = ref('#')

// 风格选择
function selectStyle(s) {
  form.value.style = s
  showStylePopup.value = false
}

// 风格新增/删除
function handleAddStyle() {
  const name = newStyleName.value.trim()
  if (!name) { showToast('请输入风格名称', 'error'); return }
  if (!store.addStyle(name)) { showToast('该风格已存在', 'error'); return }
  newStyleName.value = ''
  showToast('已添加')
}

function handleDeleteStyle(name) {
  if (form.value.style === name) form.value.style = ''
  store.deleteStyle(name)
  showToast('已删除')
}

// 颜色选择
function selectColor(name) {
  form.value.color = name
  showColorPopup.value = false
}

// 颜色新增/删除
function handleAddColor() {
  const name = newColorName.value.trim()
  if (!name) { showToast('请输入颜色名称', 'error'); return }
  let hex = newColorHex.value.trim()
  if (!hex.startsWith('#')) hex = '#' + hex
  if (!/^#[0-9a-fA-F]{3,6}$/.test(hex)) hex = '#cccccc'
  if (!store.addColor(name, hex)) { showToast('该颜色已存在', 'error'); return }
  newColorName.value = ''
  newColorHex.value = '#'
  showToast('已添加')
}

function handleDeleteColor(name) {
  if (form.value.color === name) form.value.color = ''
  store.deleteColor(name)
  showToast('已删除')
}

// ========== 分类选择 ==========
const selectedTopIdx = ref(0)

const currentTopCat = computed(() => {
  return store.topCategories[selectedTopIdx.value] || null
})

const currentSubCategories = computed(() => {
  if (!currentTopCat.value) return []
  return store.subCategories(currentTopCat.value.id)
})

const categoryDisplayText = computed(() => {
  if (!form.value.categoryId) return '请选择分类'
  const cat = store.categories.find(c => c.id === form.value.categoryId)
  if (!cat) return '请选择分类'
  if (cat.parentId) {
    const parent = store.categories.find(c => c.id === cat.parentId)
    return parent ? `${parent.name} - ${cat.name}` : cat.name
  }
  return cat.name
})

function selectCategory(catId) {
  form.value.categoryId = catId
  showCategoryPopup.value = false
}

// 日期选择器
function onDateChange(e) {
  form.value.purchaseDate = e.detail.value
}

// 图片上传（优化版：保存到文件系统而非 base64 存入 Storage）
async function chooseImage() {
  try {
    const savedPath = await chooseAndSaveImage()
    form.value.image = savedPath
  } catch (e) {
    // 用户取消选择，静默处理
  }
}

// 保存
function handleSave() {
  if (!form.value.name?.trim()) {
    showToast('请输入衣物名称', 'error')
    return
  }
  if (!form.value.categoryId) {
    showToast('请选择分类', 'error')
    return
  }
  if (!form.value.purchaseDate) {
    showToast('请选择购买时间', 'error')
    return
  }
  const price = Number(form.value.price)
  if (isNaN(price) || price < 0) {
    showToast('请输入有效的价格', 'error')
    return
  }

  store.updateClothing({
    ...form.value,
    price
  })
  showToast('衣物已更新')
  setTimeout(() => {
    uni.navigateBack()
  }, 500)
}
</script>

<style scoped>
.picker-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  line-height: 1.4;
}
.picker-arrow {
  font-size: 22rpx;
  color: #8a7e8d;
}
.required {
  color: #e87a7a;
}

/* ========== 弹出面板样式 ========== */
.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(61, 48, 64, 0.45);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}
.popup-panel {
  width: 100%;
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  max-height: 60vh;
  animation: popupSlideUp 0.25s ease;
}
.popup-panel-tall {
  max-height: 70vh;
}
@keyframes popupSlideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 36rpx 20rpx;
  border-bottom: 2rpx solid #f5f0f4;
}
.popup-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #3d3040;
}
.popup-close {
  font-size: 32rpx;
  color: #8a7e8d;
  padding: 10rpx;
}
.popup-body {
  padding: 24rpx 36rpx 48rpx;
  padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
}

/* 选项标签 */
.popup-options {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}
.popup-option-item {
  padding: 18rpx 36rpx;
  border-radius: 40rpx;
  border: 3rpx solid #efe8ed;
  background: #fff;
  font-size: 28rpx;
  color: #5a4e5d;
  transition: all 0.15s;
}
.popup-option-item.active {
  border-color: #e8a0bf;
  background: #f5d5e5;
  color: #d4789e;
  font-weight: 600;
}
.popup-color-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

/* 分类两栏布局 */
.category-popup-content {
  display: flex;
  height: 50vh;
}
.cat-left {
  width: 200rpx;
  border-right: 2rpx solid #f5f0f4;
  flex-shrink: 0;
}
.cat-left-item {
  padding: 28rpx 24rpx;
  font-size: 28rpx;
  color: #5a4e5d;
  text-align: center;
  border-bottom: 2rpx solid #f5f0f4;
}
.cat-left-item.active {
  background: #f5d5e5;
  color: #d4789e;
  font-weight: 600;
  border-right: 4rpx solid #e8a0bf;
}
.cat-right {
  flex: 1;
  padding: 0 20rpx;
}
.cat-right-item {
  padding: 28rpx 20rpx;
  font-size: 28rpx;
  color: #3d3040;
  border-bottom: 2rpx solid #f5f0f4;
  display: flex;
  align-items: center;
}
.cat-right-item.active {
  color: #d4789e;
  font-weight: 600;
}
.cat-right-item.active::after {
  content: '✓';
  margin-left: auto;
  color: #e8a0bf;
  font-size: 28rpx;
}
.cat-empty {
  padding: 60rpx 0;
  text-align: center;
  color: #8a7e8d;
  font-size: 26rpx;
}

/* ========== 编辑模式样式 ========== */
.popup-header-right {
  display: flex;
  align-items: center;
  gap: 20rpx;
}
.popup-edit-btn {
  font-size: 28rpx;
  color: #d4789e;
  font-weight: 500;
  padding: 6rpx 16rpx;
}
.popup-add-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 24rpx;
}
.popup-add-input {
  flex: 1;
  height: 72rpx;
  border: 3rpx solid #efe8ed;
  border-radius: 16rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  color: #3d3040;
  background: #faf6f9;
}
.popup-add-input-hex {
  flex: none;
  width: 160rpx;
}
.color-input-group {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex: 1;
}
.color-preview-dot {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  border: 3rpx solid #efe8ed;
  flex-shrink: 0;
}
.popup-add-btn {
  height: 72rpx;
  line-height: 72rpx;
  padding: 0 28rpx;
  background: #f5d5e5;
  color: #d4789e;
  font-size: 28rpx;
  font-weight: 600;
  border-radius: 16rpx;
  flex-shrink: 0;
}
.popup-option-item.editing {
  position: relative;
  padding-right: 56rpx;
}
.popup-del-icon {
  position: absolute;
  top: -10rpx;
  right: -10rpx;
  width: 36rpx;
  height: 36rpx;
  line-height: 36rpx;
  text-align: center;
  background: #e87a7a;
  color: #fff;
  border-radius: 50%;
  font-size: 20rpx;
}
</style>
