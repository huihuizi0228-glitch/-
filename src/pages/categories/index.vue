<template>
  <view class="page-container">
    <view class="page-header">
      <view>
        <view class="page-title">🏷️ 分类管理</view>
        <view class="page-subtitle">自定义你的衣物分类</view>
      </view>
    </view>

    <!-- 添加一级分类 -->
    <view class="card">
      <view class="add-row">
        <input class="form-input" v-model="newTopName" placeholder="输入一级分类名称"
               @confirm="handleAddTop" style="flex: 1;" />
        <button class="btn btn-primary btn-sm" @tap="handleAddTop">➕ 添加</button>
      </view>
    </view>

    <!-- 分类列表（一级 + 二级） -->
    <view class="card">
      <view v-if="store.topCategories.length === 0" class="empty-state" style="padding: 60rpx;">
        <view class="empty-icon">🏷️</view>
        <view class="empty-text">还没有分类</view>
      </view>
      <view v-else>
        <view
          v-for="(topCat, topIdx) in store.topCategories"
          :key="topCat.id"
          class="top-section"
          :class="{
            'drag-active': drag.active && drag.type === 'top' && drag.fromIdx === topIdx,
            'drag-over-top': drag.active && drag.type === 'top' && drag.overIdx === topIdx && drag.fromIdx !== topIdx,
            'drag-over-above': drag.active && drag.type === 'top' && drag.overIdx === topIdx && topIdx < drag.fromIdx,
            'drag-over-below': drag.active && drag.type === 'top' && drag.overIdx === topIdx && topIdx > drag.fromIdx
          }"
          :data-idx="topIdx"
        >
          <!-- 一级分类行 -->
          <view class="category-row top-row">
            <!-- 拖拽手柄 -->
            <view
              class="drag-handle"
              @longpress="onTopLongPress(topIdx, $event)"
              @touchmove.stop.prevent="onTouchMove"
              @touchend.stop="onTouchEnd"
              @touchcancel.stop="onTouchEnd"
            >
              <text class="drag-icon">☰</text>
            </view>

            <template v-if="editingId === topCat.id">
              <input class="form-input" v-model="editingName" style="flex: 1;"
                     @confirm="handleSave(topCat)" />
              <button class="btn btn-primary btn-sm" @tap="handleSave(topCat)">✓</button>
              <button class="btn btn-ghost btn-sm" @tap="editingId = ''">✕</button>
            </template>
            <template v-else>
              <view class="category-info" @tap="toggleExpand(topCat.id)">
                <text class="category-name top-name">{{ topCat.name }}</text>
                <text class="category-count">{{ store.clothesByTopCategory(topCat.id).length }} 件</text>
                <text class="expand-arrow" :class="{ expanded: expandedIds.includes(topCat.id) }">▶</text>
              </view>
              <view class="category-actions">
                <button class="btn btn-ghost btn-sm" @tap="startEdit(topCat)">✏️</button>
                <button class="btn btn-ghost btn-sm" style="color: #e87a7a;" @tap="handleDelete(topCat)">✕</button>
              </view>
            </template>
          </view>

          <!-- 二级分类列表（展开时显示） -->
          <view v-if="expandedIds.includes(topCat.id)" class="sub-section">
            <view
              v-for="(subCat, subIdx) in store.subCategories(topCat.id)"
              :key="subCat.id"
              class="category-row sub-row"
              :class="{
                'drag-active': drag.active && drag.type === 'sub' && drag.parentId === topCat.id && drag.fromIdx === subIdx,
                'drag-over-top': drag.active && drag.type === 'sub' && drag.parentId === topCat.id && drag.overIdx === subIdx && drag.fromIdx !== subIdx,
                'drag-over-above': drag.active && drag.type === 'sub' && drag.parentId === topCat.id && drag.overIdx === subIdx && subIdx < drag.fromIdx,
                'drag-over-below': drag.active && drag.type === 'sub' && drag.parentId === topCat.id && drag.overIdx === subIdx && subIdx > drag.fromIdx
              }"
              :data-sub-idx="subIdx"
              :data-parent-id="topCat.id"
            >
              <!-- 子分类拖拽手柄 -->
              <view
                class="drag-handle drag-handle-sm"
                @longpress="onSubLongPress(topCat.id, subIdx, $event)"
                @touchmove.stop.prevent="onTouchMove"
                @touchend.stop="onTouchEnd"
                @touchcancel.stop="onTouchEnd"
              >
                <text class="drag-icon-sm">☰</text>
              </view>

              <template v-if="editingId === subCat.id">
                <input class="form-input" v-model="editingName" style="flex: 1;"
                       @confirm="handleSave(subCat)" />
                <button class="btn btn-primary btn-sm" @tap="handleSave(subCat)">✓</button>
                <button class="btn btn-ghost btn-sm" @tap="editingId = ''">✕</button>
              </template>
              <template v-else>
                <view class="category-info">
                  <text class="category-name sub-name">{{ subCat.name }}</text>
                  <text class="category-count">{{ store.clothesByCategory(subCat.id).length }} 件</text>
                </view>
                <view class="category-actions">
                  <button class="btn btn-ghost btn-sm" @tap="startEdit(subCat)">✏️</button>
                  <button class="btn btn-ghost btn-sm" style="color: #e87a7a;" @tap="handleDelete(subCat)">✕</button>
                </view>
              </template>
            </view>

            <!-- 添加二级分类 -->
            <view class="add-sub-row">
              <input class="form-input" v-model="newSubNames[topCat.id]" :placeholder="'添加 ' + topCat.name + ' 子分类'"
                     @confirm="handleAddSub(topCat.id)" style="flex: 1; height: 64rpx; font-size: 24rpx;" />
              <button class="btn btn-ghost btn-sm" @tap="handleAddSub(topCat.id)">＋</button>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 提示 -->
    <view v-if="store.topCategories.length > 1" class="drag-tip">
      <text class="drag-tip-text">💡 长按 ☰ 拖拽可调整排序</text>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, showConfirm } from '@/utils/helpers'

const store = useWardrobeStore()
const instance = getCurrentInstance()

console.log('[categories] 页面版本: v3.0 拖拽排序', new Date().toLocaleString())

const newTopName = ref('')
const newSubNames = reactive({})
const editingId = ref('')
const editingName = ref('')
const expandedIds = ref([])

// ===== 拖拽状态 =====
const drag = reactive({
  active: false,
  type: '',       // 'top' | 'sub'
  parentId: '',   // sub 用
  fromIdx: -1,
  overIdx: -1,
  startY: 0,
  rects: [],      // 元素位置缓存
})

function toggleExpand(id) {
  const idx = expandedIds.value.indexOf(id)
  if (idx >= 0) expandedIds.value.splice(idx, 1)
  else expandedIds.value.push(id)
}

// ===== 添加 =====
function handleAddTop() {
  const name = newTopName.value.trim()
  if (!name) { showToast('请输入分类名称', 'error'); return }
  if (!store.addCategory(name, null)) { showToast('分类已存在', 'error'); return }
  newTopName.value = ''
  showToast('分类已添加')
}

function handleAddSub(parentId) {
  const name = (newSubNames[parentId] || '').trim()
  if (!name) { showToast('请输入子分类名称', 'error'); return }
  if (!store.addCategory(name, parentId)) { showToast('子分类已存在', 'error'); return }
  newSubNames[parentId] = ''
  showToast('子分类已添加')
}

// ===== 编辑 =====
function startEdit(cat) {
  editingId.value = cat.id
  editingName.value = cat.name
}

function handleSave(cat) {
  const name = editingName.value.trim()
  if (!name) { showToast('名称不能为空', 'error'); return }
  store.updateCategory(cat.id, name)
  editingId.value = ''
  showToast('分类已更新')
}

async function handleDelete(cat) {
  const isTop = !cat.parentId
  const count = isTop ? store.clothesByTopCategory(cat.id).length : store.clothesByCategory(cat.id).length
  const subCount = isTop ? store.subCategories(cat.id).length : 0
  let msg = '确定删除该分类吗？'
  if (isTop && subCount > 0) {
    msg = `该一级分类下还有 ${subCount} 个子分类和 ${count} 件衣物，确定删除吗？`
  } else if (count > 0) {
    msg = `该分类下还有 ${count} 件衣物，确定删除吗？`
  }
  if (await showConfirm(msg)) {
    store.deleteCategory(cat.id)
    showToast('分类已删除')
  }
}

// ===== 拖拽：一级分类 =====
function onTopLongPress(idx, e) {
  if (editingId.value) return
  uni.vibrateShort && uni.vibrateShort()
  const touch = e.touches ? e.touches[0] : e.changedTouches[0]
  // 查询所有 top-section 的位置
  const query = uni.createSelectorQuery().in(instance)
  query.selectAll('.top-section').boundingClientRect()
  query.exec((res) => {
    drag.active = true
    drag.type = 'top'
    drag.parentId = ''
    drag.fromIdx = idx
    drag.overIdx = idx
    drag.startY = touch.clientY
    drag.rects = (res && res[0]) || []
  })
}

// ===== 拖拽：二级分类 =====
function onSubLongPress(parentId, idx, e) {
  if (editingId.value) return
  uni.vibrateShort && uni.vibrateShort()
  const touch = e.touches ? e.touches[0] : e.changedTouches[0]
  const query = uni.createSelectorQuery().in(instance)
  query.selectAll('.sub-row').boundingClientRect()
  query.exec((res) => {
    const allRects = (res && res[0]) || []
    // 计算当前 parentId 对应的 sub-row 在全局列表中的偏移
    let offset = 0
    for (const tc of store.topCategories) {
      if (tc.id === parentId) break
      if (expandedIds.value.includes(tc.id)) {
        offset += store.subCategories(tc.id).length
      }
    }
    const subs = store.subCategories(parentId)
    const rects = allRects.slice(offset, offset + subs.length)

    drag.active = true
    drag.type = 'sub'
    drag.parentId = parentId
    drag.fromIdx = idx
    drag.overIdx = idx
    drag.startY = touch.clientY
    drag.rects = rects
  })
}

// ===== 通用 touchmove =====
function onTouchMove(e) {
  if (!drag.active) return
  const touch = e.touches[0]
  const y = touch.clientY
  const rects = drag.rects
  if (!rects || rects.length === 0) return

  // 判断当前在哪个区域
  let newOver = drag.fromIdx
  for (let i = 0; i < rects.length; i++) {
    const mid = rects[i].top + rects[i].height / 2
    if (y < mid) { newOver = i; break }
    if (i === rects.length - 1) newOver = i
  }
  if (newOver !== drag.overIdx) {
    drag.overIdx = newOver
    uni.vibrateShort && uni.vibrateShort()
  }
}

// ===== 通用 touchend =====
function onTouchEnd() {
  if (!drag.active) return
  const from = drag.fromIdx
  const to = drag.overIdx

  if (from !== to && from >= 0 && to >= 0) {
    if (drag.type === 'top') {
      // 移动一级分类（连带子分类块）
      const allBlocks = store.topCategories.map(tc => [tc, ...store.subCategories(tc.id)])
      const [moved] = allBlocks.splice(from, 1)
      allBlocks.splice(to, 0, moved)
      store.categories.splice(0, store.categories.length, ...allBlocks.flat())
    } else if (drag.type === 'sub') {
      // 移动二级分类
      const subs = store.subCategories(drag.parentId)
      if (from < subs.length && to < subs.length) {
        const fromGlobal = store.categories.indexOf(subs[from])
        const toGlobal = store.categories.indexOf(subs[to])
        if (fromGlobal >= 0 && toGlobal >= 0) {
          const item = store.categories[fromGlobal]
          store.categories.splice(fromGlobal, 1)
          store.categories.splice(toGlobal, 0, item)
        }
      }
    }
  }

  // 重置
  drag.active = false
  drag.type = ''
  drag.parentId = ''
  drag.fromIdx = -1
  drag.overIdx = -1
  drag.startY = 0
  drag.rects = []
}
</script>

<style scoped>
.add-row {
  display: flex;
  gap: 16rpx;
}

.top-section {
  margin-bottom: 8rpx;
  transition: transform 0.2s ease, opacity 0.2s ease;
  border-radius: 12rpx;
}
.top-section:last-child {
  margin-bottom: 0;
}

.category-row {
  display: flex;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 2rpx solid #efe8ed;
  gap: 12rpx;
}
.category-row:last-child { border-bottom: none; }

.top-row {
  background: #faf6f9;
  border-radius: 12rpx;
  padding: 20rpx 16rpx;
  margin-bottom: 4rpx;
}

.sub-section {
  padding-left: 20rpx;
  border-left: 4rpx solid #f5d5e5;
  margin-left: 24rpx;
  margin-bottom: 16rpx;
}

.sub-row {
  padding: 16rpx 12rpx;
  transition: transform 0.15s ease, background-color 0.15s ease;
  border-radius: 8rpx;
}

.category-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.category-name { font-size: 30rpx; font-weight: 600; }
.top-name { color: #3d3040; }
.sub-name { font-size: 28rpx; font-weight: 500; color: #5a4e5d; }
.category-count { font-size: 24rpx; color: #8a7e8d; }
.category-actions { display: flex; gap: 10rpx; }

.expand-arrow {
  font-size: 20rpx;
  color: #8a7e8d;
  transition: transform 0.2s;
  margin-left: auto;
}
.expand-arrow.expanded {
  transform: rotate(90deg);
}

/* ===== 拖拽手柄 ===== */
.drag-handle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  margin-right: 8rpx;
  border-radius: 10rpx;
  background: #fff;
  border: 2rpx solid #efe8ed;
  flex-shrink: 0;
}
.drag-handle:active {
  background: #f5d5e5;
}
.drag-icon {
  font-size: 28rpx;
  color: #b8a0b8;
  line-height: 1;
}

.drag-handle-sm {
  width: 48rpx;
  height: 48rpx;
}
.drag-icon-sm {
  font-size: 24rpx;
  color: #b8a0b8;
  line-height: 1;
}

/* ===== 拖拽状态样式 ===== */
.drag-active {
  opacity: 0.5;
  background: #f9ecf3;
  transform: scale(0.96);
}

.drag-over-above {
  border-top: 4rpx solid #e8a0bf;
  padding-top: 20rpx;
}

.drag-over-below {
  border-bottom: 4rpx solid #e8a0bf;
  padding-bottom: 20rpx;
}

/* sub-row 拖拽状态 */
.sub-row.drag-active {
  opacity: 0.4;
  background: #fdf0f6;
}
.sub-row.drag-over-above {
  border-top: 3rpx solid #e8a0bf;
}
.sub-row.drag-over-below {
  border-bottom: 3rpx solid #e8a0bf;
}

/* ===== 底部提示 ===== */
.drag-tip {
  text-align: center;
  padding: 24rpx 0 40rpx;
}
.drag-tip-text {
  font-size: 24rpx;
  color: #b8a0b8;
}

.add-sub-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 12rpx 12rpx;
  margin-top: 8rpx;
}
</style>
