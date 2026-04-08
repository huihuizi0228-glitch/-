<template>
  <view class="page-container">
    <view class="page-header">
      <view>
        <view class="page-title">💾 数据管理</view>
        <view class="page-subtitle">导入导出你的衣橱数据</view>
      </view>
    </view>

    <!-- 导出 -->
    <view class="card" style="text-align: center;">
      <text style="font-size: 80rpx;">📤</text>
      <view style="font-size: 32rpx; font-weight: 600; margin: 16rpx 0;">导出数据</view>
      <view style="color: #8a7e8d; font-size: 26rpx; margin-bottom: 32rpx;">
        将所有数据导出为 JSON 文件，可通过微信分享
      </view>
      <button class="btn btn-primary btn-block" @tap="handleExport">📤 导出数据</button>
    </view>

    <!-- 导入 -->
    <view class="card" style="text-align: center;">
      <text style="font-size: 80rpx;">📥</text>
      <view style="font-size: 32rpx; font-weight: 600; margin: 16rpx 0;">导入数据</view>
      <view style="color: #8a7e8d; font-size: 26rpx; margin-bottom: 32rpx;">
        从聊天文件或文件管理器选择 JSON 备份文件
      </view>
      <button class="btn btn-secondary btn-block" @tap="handleImport">📥 选择文件导入</button>
    </view>

    <!-- 数据统计 -->
    <view class="card">
      <view class="card-title">📊 当前数据统计</view>
      <view class="data-row">
        <text class="data-key">衣物总数</text>
        <text class="data-val">{{ store.clothes.length }} 件（活跃 {{ store.activeClothes.length }} / 淘汰 {{ store.retiredClothes.length }}）</text>
      </view>
      <view class="data-row">
        <text class="data-key">分类数</text>
        <text class="data-val">{{ store.categories.length }} 个</text>
      </view>
      <view class="data-row">
        <text class="data-key">搭配方案</text>
        <text class="data-val">{{ store.outfits.length }} 套</text>
      </view>
      <view class="data-row">
        <text class="data-key">总花费</text>
        <text class="data-val" style="color: #d4789e; font-weight: 700;">¥{{ store.totalPrice.toLocaleString() }}</text>
      </view>
      <view class="data-row">
        <text class="data-key">图片存储</text>
        <text class="data-val">{{ imageStats.fileCount }} 张（文件系统）<text v-if="imageStats.base64Count > 0" style="color: #e87a7a;"> + {{ imageStats.base64Count }} 张待迁移</text></text>
      </view>
    </view>

    <!-- 说明 -->
    <view class="card">
      <view class="card-title">⚠️ 数据说明</view>
      <view class="tip-list">
        <view class="tip-item">• 衣物数据存储在 Storage，图片单独存储在文件系统（上限 200MB）</view>
        <view class="tip-item">• 旧版 Base64 图片会在启动时自动迁移到文件系统</view>
        <view class="tip-item">• 导出数据会自动包含图片，可跨设备恢复</view>
        <view class="tip-item">• 导入数据会 <text style="color: #e87a7a; font-weight: 600;">覆盖</text> 当前所有数据</view>
        <view class="tip-item">• 卸载小程序将清除所有本地数据，建议定期备份</view>
      </view>
    </view>

    <!-- 危险操作 -->
    <view class="card" style="border: 2rpx solid rgba(232,122,122,0.3);">
      <view class="card-title" style="color: #e87a7a;">🚨 危险操作</view>
      <button class="btn btn-danger btn-block" @tap="handleClearAll">清除所有数据</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useWardrobeStore } from '@/stores/wardrobe'
import { showToast, showConfirm } from '@/utils/helpers'
import { exportDataToJSON, parseImportData } from '@/utils/storage'
import { getImageStorageStats } from '@/utils/image-storage'

const store = useWardrobeStore()

// 图片存储统计
const imageStats = ref({ fileCount: 0, base64Count: 0, estimatedBase64SizeMB: '0.00' })

onMounted(() => {
  imageStats.value = getImageStorageStats(store.clothes)
})

// 导出
async function handleExport() {
  showToast('正在准备导出数据...')
  const data = await store.getExportDataWithImages()
  const jsonStr = exportDataToJSON(data)
  
  // #ifdef MP-WEIXIN
  const fs = uni.getFileSystemManager()
  const fileName = `wardrobe-backup-${new Date().toISOString().slice(0, 10)}.json`
  const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`
  
  fs.writeFile({
    filePath,
    data: jsonStr,
    encoding: 'utf-8',
    success() {
      uni.shareFileMessage({
        filePath,
        fileName,
        success() {
          showToast('导出成功')
        },
        fail() {
          // 分享取消也算成功
          showToast('文件已保存')
        }
      })
    },
    fail(err) {
      showToast('导出失败', 'error')
      console.error('导出失败:', err)
    }
  })
  // #endif
  
  // #ifdef H5
  const blob = new Blob([jsonStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `wardrobe-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  showToast('数据已导出')
  // #endif
}

// 导入
async function handleImport() {
  const yes = await showConfirm('导入会覆盖当前所有数据，确定要继续吗？')
  if (!yes) return

  // #ifdef MP-WEIXIN
  uni.chooseMessageFile({
    count: 1,
    type: 'file',
    extension: ['json'],
    success(res) {
      const filePath = res.tempFiles[0].path
      const fs = uni.getFileSystemManager()
      fs.readFile({
        filePath,
        encoding: 'utf-8',
        success(data) {
          const parsed = parseImportData(data.data)
          if (parsed) {
            store.importData(parsed).then(() => {
              showToast('导入成功！')
            })
          } else {
            showToast('文件格式不正确', 'error')
          }
        },
        fail() {
          showToast('读取文件失败', 'error')
        }
      })
    }
  })
  // #endif

  // #ifdef H5
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const parsed = parseImportData(ev.target.result)
      if (parsed) {
        store.importData(parsed).then(() => {
          showToast('导入成功！')
        })
      } else {
        showToast('文件格式不正确', 'error')
      }
    }
    reader.readAsText(file)
  }
  input.click()
  // #endif
}

// 清除所有数据
async function handleClearAll() {
  const yes = await showConfirm('⚠️ 这将清除所有衣橱数据且不可恢复！确定继续吗？')
  if (!yes) return
  const yes2 = await showConfirm('再次确认：真的要删除所有数据吗？')
  if (!yes2) return
  
  // 清理文件系统中的图片
  // #ifdef MP-WEIXIN
  try {
    const fs = uni.getFileSystemManager()
    const imgDir = `${wx.env.USER_DATA_PATH}/wardrobe_images`
    fs.rmdirSync(imgDir, true)
    console.log('[data] 已清理图片目录')
  } catch (e) {
    // 目录不存在时静默
  }
  // #endif

  await store.importData({
    clothes: [],
    categories: [],
    outfits: []
  })
  imageStats.value = { fileCount: 0, base64Count: 0, estimatedBase64SizeMB: '0.00' }
  showToast('所有数据已清除')
}
</script>

<style scoped>
.data-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18rpx 0;
  border-bottom: 2rpx solid #efe8ed;
}
.data-row:last-child { border-bottom: none; }
.data-key { font-size: 28rpx; color: #8a7e8d; }
.data-val { font-size: 28rpx; color: #3d3040; }

.tip-list { padding-left: 8rpx; }
.tip-item {
  font-size: 26rpx;
  color: #8a7e8d;
  line-height: 2;
}
</style>
