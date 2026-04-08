<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <view>
        <view class="page-title">📅 穿搭日历</view>
        <view class="page-subtitle">本月已记录 {{ store.monthWearDays }} 天</view>
      </view>
    </view>

    <!-- 月份切换 -->
    <view class="month-nav">
      <view class="month-arrow" @tap="prevMonth">‹</view>
      <view class="month-title">{{ displayYear }}年{{ displayMonth }}月</view>
      <view class="month-arrow" :class="{ disabled: isCurrentMonth }" @tap="nextMonth">›</view>
    </view>

    <!-- 星期表头 -->
    <view class="week-header">
      <text v-for="d in weekDays" :key="d" class="week-label">{{ d }}</text>
    </view>

    <!-- 日历网格 -->
    <view class="cal-grid">
      <view v-for="(day, idx) in calendarDays" :key="idx"
            class="cal-cell"
            :class="{
              'other-month': !day.currentMonth,
              'is-today': day.isToday,
              'is-selected': day.dateStr === selectedDate,
              'has-record': day.hasRecord,
              'is-future': day.isFuture
            }"
            @tap="selectDay(day)">
        <text class="cal-day-num">{{ day.day }}</text>
        <view v-if="day.hasRecord" class="cal-dot"></view>
      </view>
    </view>

    <!-- 选中日期的穿搭详情 -->
    <view class="selected-date-card">
      <view class="selected-date-header">
        <view class="selected-date-title">
          <text class="selected-date-text">{{ selectedDateLabel }}</text>
          <text v-if="selectedWear && selectedWear.mood" class="selected-mood">{{ selectedWear.mood }}</text>
        </view>
        <view v-if="!selectedDayFuture" class="selected-date-action" @tap="goRecord">
          <text class="action-text">{{ selectedWear ? '✏️ 修改' : '👗 记录穿搭' }}</text>
        </view>
      </view>

      <!-- 有记录 -->
      <view v-if="selectedWear" class="wear-detail">
        <!-- 衣物缩略图 -->
        <view class="wear-clothes-row">
          <view v-for="cid in selectedWear.clothingIds" :key="cid" class="wear-thumb" @tap="goClothingDetail(cid)">
            <image v-if="getClothing(cid)?.image" :src="getClothing(cid).image" mode="aspectFill" />
            <text v-else class="wear-thumb-placeholder">👚</text>
            <text class="wear-thumb-name">{{ getClothing(cid)?.name || '已删除' }}</text>
          </view>
        </view>
        <!-- 关联搭配 -->
        <view v-if="selectedWear.outfitId && getOutfit(selectedWear.outfitId)" class="wear-outfit-link" @tap="goOutfitDetail(selectedWear.outfitId)">
          <text class="tag tag-accent">✨ {{ getOutfit(selectedWear.outfitId).name }}</text>
        </view>
        <!-- 穿搭笔记 -->
        <view v-if="selectedWear.note" class="wear-note">
          <text>💬 {{ selectedWear.note }}</text>
        </view>
        <!-- 删除按钮 -->
        <view class="wear-delete-row">
          <text class="wear-delete-btn" @tap="handleDelete">删除此记录</text>
        </view>
      </view>

      <!-- 无记录 -->
      <view v-else class="wear-empty">
        <view v-if="selectedDayFuture" class="wear-empty-text">还没到这一天呢 ☺️</view>
        <view v-else>
          <view class="wear-empty-icon">👗</view>
          <view class="wear-empty-text">这天还没有记录穿搭</view>
          <button class="btn btn-primary btn-sm" style="margin-top: 16rpx;" @tap="goRecord">记录今天穿了什么</button>
        </view>
      </view>
    </view>

    <!-- 穿着统计快捷入口 -->
    <view class="stats-entry card" @tap="goWearStats">
      <view class="stats-entry-row">
        <view class="stats-entry-left">
          <text class="stats-entry-icon">📊</text>
          <view>
            <view class="stats-entry-title">穿着统计</view>
            <view class="stats-entry-desc">查看穿着频率、单次成本、闲置衣物</view>
          </view>
        </view>
        <text class="stats-entry-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, showConfirm, getToday } from '@/utils/helpers'

const store = useWardrobeStore()

const weekDays = ['日', '一', '二', '三', '四', '五', '六']

// 当前视图的年月
const today = getToday()
const todayParts = today.split('-')
const viewYear = ref(parseInt(todayParts[0]))
const viewMonth = ref(parseInt(todayParts[1]))

// 选中的日期
const selectedDate = ref(today)

const displayYear = computed(() => viewYear.value)
const displayMonth = computed(() => viewMonth.value)

const isCurrentMonth = computed(() => {
  return viewYear.value === parseInt(todayParts[0]) && viewMonth.value === parseInt(todayParts[1])
})

// 切换月份
function prevMonth() {
  if (viewMonth.value === 1) {
    viewMonth.value = 12
    viewYear.value--
  } else {
    viewMonth.value--
  }
}

function nextMonth() {
  if (isCurrentMonth.value) return
  if (viewMonth.value === 12) {
    viewMonth.value = 1
    viewYear.value++
  } else {
    viewMonth.value++
  }
}

// 生成日历格子
const calendarDays = computed(() => {
  const y = viewYear.value
  const m = viewMonth.value
  const ym = `${y}-${String(m).padStart(2, '0')}`
  const wearDates = new Set(store.getMonthWearDates(ym))

  // 本月第一天是星期几
  const firstDay = new Date(y, m - 1, 1).getDay()
  // 本月天数
  const daysInMonth = new Date(y, m, 0).getDate()
  // 上月天数
  const daysInPrevMonth = new Date(y, m - 1, 0).getDate()

  const days = []

  // 上月尾部
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i
    const pm = m === 1 ? 12 : m - 1
    const py = m === 1 ? y - 1 : y
    const dateStr = `${py}-${String(pm).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({
      day: d,
      dateStr,
      currentMonth: false,
      isToday: dateStr === today,
      hasRecord: false,
      isFuture: dateStr > today
    })
  }

  // 本月
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({
      day: d,
      dateStr,
      currentMonth: true,
      isToday: dateStr === today,
      hasRecord: wearDates.has(dateStr),
      isFuture: dateStr > today
    })
  }

  // 下月头部（补齐到 6 行 = 42 格或至少填满当前最后一行）
  const remainder = days.length % 7
  if (remainder > 0) {
    const fill = 7 - remainder
    for (let d = 1; d <= fill; d++) {
      const nm = m === 12 ? 1 : m + 1
      const ny = m === 12 ? y + 1 : y
      const dateStr = `${ny}-${String(nm).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      days.push({
        day: d,
        dateStr,
        currentMonth: false,
        isToday: false,
        hasRecord: false,
        isFuture: dateStr > today
      })
    }
  }

  return days
})

// 选中日期的穿搭记录
const selectedWear = computed(() => store.getDailyWear(selectedDate.value))

const selectedDayFuture = computed(() => selectedDate.value > today)

const selectedDateLabel = computed(() => {
  if (selectedDate.value === today) return '今天'
  const parts = selectedDate.value.split('-')
  return `${parseInt(parts[1])}月${parseInt(parts[2])}日`
})

function selectDay(day) {
  selectedDate.value = day.dateStr
}

function getClothing(cid) {
  return store.getClothing(cid)
}

function getOutfit(oid) {
  return store.outfits.find(o => o.id === oid)
}

function goRecord() {
  uni.navigateTo({ url: `/pages/calendar/record?date=${selectedDate.value}` })
}

function goClothingDetail(cid) {
  uni.navigateTo({ url: `/pages/wardrobe/detail?id=${cid}` })
}

function goOutfitDetail(oid) {
  uni.navigateTo({ url: `/pages/outfits/detail?id=${oid}` })
}

function goWearStats() {
  uni.navigateTo({ url: '/pages/calendar/stats' })
}

async function handleDelete() {
  const yes = await showConfirm('确定删除这天的穿搭记录吗？')
  if (yes) {
    store.deleteDailyWear(selectedDate.value)
    showToast('记录已删除')
  }
}
</script>

<style scoped>
/* 月份导航 */
.month-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
  gap: 40rpx;
}
.month-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #3d3040;
  min-width: 200rpx;
  text-align: center;
}
.month-arrow {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  color: #d4789e;
  font-weight: 700;
  box-shadow: 0 4rpx 12rpx rgba(61,48,64,0.06);
}
.month-arrow:active { background: #fdf0f5; }
.month-arrow.disabled { opacity: 0.3; }

/* 星期表头 */
.week-header {
  display: flex;
  margin-bottom: 8rpx;
}
.week-label {
  flex: 1;
  text-align: center;
  font-size: 24rpx;
  color: #8a7e8d;
  font-weight: 500;
}

/* 日历网格 */
.cal-grid {
  display: flex;
  flex-wrap: wrap;
  background: #fff;
  border-radius: 20rpx;
  padding: 12rpx 8rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(61,48,64,0.06);
}
.cal-cell {
  width: calc(100% / 7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16rpx 0;
  position: relative;
}
.cal-day-num {
  font-size: 28rpx;
  color: #3d3040;
  font-weight: 500;
  width: 60rpx;
  height: 60rpx;
  line-height: 60rpx;
  text-align: center;
  border-radius: 50%;
}
.cal-cell.other-month .cal-day-num {
  color: #d0c4cc;
}
.cal-cell.is-future .cal-day-num {
  color: #c8bfc8;
}
.cal-cell.is-today .cal-day-num {
  background: #fdf0f5;
  color: #d4789e;
  font-weight: 700;
}
.cal-cell.is-selected .cal-day-num {
  background: linear-gradient(135deg, #e8a0bf, #d4789e);
  color: #fff;
  font-weight: 700;
}
.cal-cell.has-record .cal-day-num {
  font-weight: 700;
}

/* 有记录的小圆点 */
.cal-dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #e8a0bf;
  margin-top: 4rpx;
}
.cal-cell.is-selected .cal-dot {
  background: #fff;
}

/* 选中日期详情卡 */
.selected-date-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 28rpx 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(61,48,64,0.06);
}
.selected-date-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}
.selected-date-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.selected-date-text {
  font-size: 32rpx;
  font-weight: 700;
  color: #3d3040;
}
.selected-mood {
  font-size: 36rpx;
}
.selected-date-action {
  padding: 10rpx 24rpx;
  border-radius: 40rpx;
  background: #f5d5e5;
}
.action-text {
  font-size: 24rpx;
  color: #d4789e;
  font-weight: 500;
}

/* 穿搭详情 */
.wear-clothes-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.wear-thumb {
  width: calc(25% - 12rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.wear-thumb image {
  width: 140rpx;
  height: 140rpx;
  border-radius: 16rpx;
  border: 2rpx solid #efe8ed;
}
.wear-thumb-placeholder {
  width: 140rpx;
  height: 140rpx;
  border-radius: 16rpx;
  background: #faf6f9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
}
.wear-thumb-name {
  font-size: 20rpx;
  color: #8a7e8d;
  margin-top: 6rpx;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 140rpx;
}
.wear-outfit-link {
  margin-top: 16rpx;
}
.wear-note {
  margin-top: 12rpx;
  font-size: 26rpx;
  color: #5a4e5d;
  line-height: 1.6;
}
.wear-delete-row {
  margin-top: 16rpx;
  text-align: right;
}
.wear-delete-btn {
  font-size: 24rpx;
  color: #e87a7a;
}

/* 空状态 */
.wear-empty {
  text-align: center;
  padding: 20rpx 0;
}
.wear-empty-icon {
  font-size: 64rpx;
  margin-bottom: 12rpx;
}
.wear-empty-text {
  font-size: 26rpx;
  color: #8a7e8d;
}

/* 统计入口 */
.stats-entry { cursor: pointer; }
.stats-entry-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.stats-entry-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.stats-entry-icon {
  font-size: 44rpx;
}
.stats-entry-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #3d3040;
}
.stats-entry-desc {
  font-size: 24rpx;
  color: #8a7e8d;
  margin-top: 4rpx;
}
.stats-entry-arrow {
  font-size: 36rpx;
  color: #8a7e8d;
}
</style>
