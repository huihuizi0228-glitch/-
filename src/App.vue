<script>
export default {
  onLaunch() {
    console.log('智能衣橱小程序已启动')
  },
  onShow() {},
  onHide() {}
}
</script>

<style>
/* 全局样式 */
page {
  background-color: #faf6f9;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  color: #3d3040;
  font-size: 28rpx;
  line-height: 1.6;
}

/* 通用变量 - 通过 class 约定 */
.text-primary { color: #e8a0bf; }
.text-danger { color: #e87a7a; }
.text-success { color: #7ac4a0; }
.text-light { color: #8a7e8d; }
.text-accent { color: #f0c27a; }
.bg-primary { background-color: #e8a0bf; }
.bg-card { background-color: #ffffff; }

/* 按钮 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 32rpx;
  border-radius: 16rpx;
  font-size: 28rpx;
  font-weight: 500;
  border: none;
  line-height: 1.5;
}
.btn::after { border: none; }
.btn-primary { background: #e8a0bf; color: #fff; }
.btn-primary:active { background: #d4789e; }
.btn-secondary { background: #a0c4e8; color: #fff; }
.btn-ghost { background: transparent; color: #8a7e8d; border: 2rpx solid #efe8ed; }
.btn-ghost:active { background: #faf6f9; }
.btn-danger { background: #e87a7a; color: #fff; }
.btn-success { background: #7ac4a0; color: #fff; }
.btn-sm { padding: 10rpx 24rpx; font-size: 24rpx; }
.btn-block { width: 100%; }

/* 卡片 */
.card {
  background: #fff;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(61,48,64,0.06);
}
.card-title {
  font-size: 30rpx;
  font-weight: 600;
  margin-bottom: 24rpx;
}

/* 标签 */
.tag {
  display: inline-flex;
  align-items: center;
  padding: 6rpx 20rpx;
  border-radius: 40rpx;
  font-size: 22rpx;
  font-weight: 500;
  margin-right: 10rpx;
  margin-bottom: 10rpx;
}
.tag-primary { background: #f5d5e5; color: #d4789e; }
.tag-secondary { background: #d5e5f5; color: #78a8d4; }
.tag-accent { background: #fde8c8; color: #c88a30; }
.tag-success { background: #d5f0e3; color: #5aab80; }

/* 表单 */
.form-group { margin-bottom: 28rpx; }
.form-label {
  display: block;
  font-size: 26rpx;
  font-weight: 500;
  margin-bottom: 12rpx;
  color: #3d3040;
}
.form-label .required { color: #e87a7a; margin-left: 4rpx; }
.form-input {
  width: 100%;
  height: 80rpx;
  padding: 0 28rpx;
  border: 3rpx solid #efe8ed;
  border-radius: 16rpx;
  font-size: 28rpx;
  line-height: 80rpx;
  color: #3d3040;
  background: #fff;
  box-sizing: border-box;
}
/* textarea 不限制单行高度 */
textarea.form-input {
  height: auto;
  min-height: 160rpx;
  padding: 20rpx 28rpx;
  line-height: 1.6;
}
.form-input-focus { border-color: #e8a0bf; }

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 100rpx 40rpx;
}
.empty-icon { font-size: 100rpx; margin-bottom: 24rpx; }
.empty-text { font-size: 28rpx; color: #8a7e8d; margin-bottom: 32rpx; }

/* 页面容器 */
.page-container {
  padding: 24rpx;
  padding-bottom: 40rpx;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32rpx;
}
.page-title {
  font-size: 40rpx;
  font-weight: 700;
}
.page-subtitle {
  font-size: 24rpx;
  color: #8a7e8d;
  margin-top: 4rpx;
}

/* 网格 */
.grid-2 {
  display: flex;
  flex-wrap: wrap;
  margin: -10rpx;
}
.grid-2 > view, .grid-2 > navigator {
  width: 50%;
  padding: 10rpx;
  box-sizing: border-box;
}
.grid-4 {
  display: flex;
  flex-wrap: wrap;
  margin: -8rpx;
}
.grid-4 > view {
  width: 50%;
  padding: 8rpx;
  box-sizing: border-box;
}

/* 统计卡片 */
.stat-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  text-align: center;
  box-shadow: 0 4rpx 16rpx rgba(61,48,64,0.05);
}
.stat-icon { font-size: 52rpx; margin-bottom: 12rpx; }
.stat-value { font-size: 44rpx; font-weight: 700; }
.stat-label { font-size: 22rpx; color: #8a7e8d; margin-top: 6rpx; }

/* 衣物卡片 */
.clothing-card {
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(61,48,64,0.05);
  margin-bottom: 20rpx;
}
.clothing-card .card-img {
  width: 100%;
  height: 320rpx;
  background: #faf6f9;
  display: flex;
  align-items: center;
  justify-content: center;
}
.clothing-card .card-img image {
  width: 100%;
  height: 100%;
}
.clothing-card .card-img .placeholder-text {
  font-size: 80rpx;
}
.clothing-card .card-body { padding: 20rpx; }
.clothing-card .card-name {
  font-size: 28rpx;
  font-weight: 600;
  margin-bottom: 10rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.clothing-card .card-meta {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 10rpx;
}
.clothing-card .card-price {
  font-size: 30rpx;
  font-weight: 700;
  color: #d4789e;
}
.clothing-card .card-date {
  font-size: 22rpx;
  color: #8a7e8d;
}
.clothing-card .card-actions {
  display: flex;
  gap: 12rpx;
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 2rpx solid #efe8ed;
}

/* 搭配卡片 */
.outfit-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  box-shadow: 0 4rpx 16rpx rgba(61,48,64,0.05);
  margin-bottom: 20rpx;
}
.outfit-name { font-size: 30rpx; font-weight: 600; margin-bottom: 12rpx; }
.outfit-tags { display: flex; flex-wrap: wrap; margin-bottom: 16rpx; }
.outfit-items { display: flex; flex-wrap: nowrap; overflow-x: auto; }
.outfit-thumb {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  overflow: hidden;
  flex-shrink: 0;
  margin-right: 12rpx;
  border: 3rpx solid #efe8ed;
}
.outfit-thumb image { width: 100%; height: 100%; }

/* 排行列表 */
.rank-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #efe8ed;
}
.rank-item:last-child { border-bottom: none; }
.rank-num {
  width: 52rpx;
  height: 52rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: 700;
  flex-shrink: 0;
  margin-right: 20rpx;
}
.rank-1 { background: #FFD700; color: #fff; }
.rank-2 { background: #C0C0C0; color: #fff; }
.rank-3 { background: #CD7F32; color: #fff; }
.rank-other { background: #faf6f9; color: #8a7e8d; }
.rank-thumb {
  width: 80rpx;
  height: 80rpx;
  border-radius: 14rpx;
  overflow: hidden;
  flex-shrink: 0;
  margin-right: 20rpx;
}
.rank-thumb image { width: 100%; height: 100%; }
.rank-info { flex: 1; }
.rank-name { font-weight: 600; font-size: 28rpx; }
.rank-count { font-size: 24rpx; color: #8a7e8d; margin-top: 4rpx; }

/* 分类胶囊 */
.category-pill {
  display: inline-flex;
  align-items: center;
  padding: 14rpx 28rpx;
  background: #fff;
  border: 3rpx solid #efe8ed;
  border-radius: 48rpx;
  font-size: 26rpx;
  margin-right: 16rpx;
  margin-bottom: 16rpx;
}

/* 筛选栏 */
.filter-bar {
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(61,48,64,0.05);
}
.filter-label { font-size: 24rpx; color: #8a7e8d; margin-bottom: 12rpx; }
.filter-options { display: flex; flex-wrap: wrap; gap: 12rpx; }
.filter-btn {
  padding: 10rpx 26rpx;
  border-radius: 40rpx;
  border: 3rpx solid #efe8ed;
  background: #fff;
  font-size: 24rpx;
  color: #8a7e8d;
}
.filter-btn.active {
  border-color: #e8a0bf;
  background: #f5d5e5;
  color: #d4789e;
}

/* 淘汰徽标 */
.retire-badge {
  position: absolute;
  top: 16rpx;
  right: 16rpx;
  background: rgba(232,122,122,0.9);
  color: #fff;
  padding: 6rpx 20rpx;
  border-radius: 40rpx;
  font-size: 22rpx;
  font-weight: 600;
  z-index: 1;
}

/* 选择器 */
.selector-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.selector-item {
  width: calc(25% - 12rpx);
  border: 3rpx solid #efe8ed;
  border-radius: 16rpx;
  overflow: hidden;
  position: relative;
}
.selector-item.selected {
  border-color: #e8a0bf;
}
.selector-item .check-mark {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: #e8a0bf;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  z-index: 1;
}
.selector-item image {
  width: 100%;
  height: 140rpx;
}
.selector-item .item-name {
  padding: 8rpx 10rpx;
  font-size: 20rpx;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 颜色圆点 */
.color-dot {
  display: inline-block;
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
  border: 2rpx solid rgba(0,0,0,0.1);
  vertical-align: middle;
  margin-right: 6rpx;
}

/* 弹窗 */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(61,48,64,0.5);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-content {
  width: 90%;
  max-height: 80vh;
  background: #fff;
  border-radius: 24rpx;
  padding: 40rpx;
  overflow-y: auto;
}
.modal-title {
  font-size: 34rpx;
  font-weight: 700;
  margin-bottom: 32rpx;
}
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 32rpx;
}

/* 图片上传 */
.img-upload {
  width: 100%;
  height: 320rpx;
  border: 3rpx dashed #efe8ed;
  border-radius: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #faf6f9;
  overflow: hidden;
  position: relative;
}
.img-upload image {
  width: 100%;
  height: 100%;
}
.upload-icon { font-size: 60rpx; color: #8a7e8d; margin-bottom: 12rpx; }
.upload-text { font-size: 24rpx; color: #8a7e8d; }

/* toast */
.custom-toast {
  position: fixed;
  top: 120rpx;
  left: 50%;
  transform: translateX(-50%);
  padding: 20rpx 40rpx;
  border-radius: 16rpx;
  color: #fff;
  font-size: 28rpx;
  z-index: 9999;
  animation: toastIn 0.3s ease;
}
.toast-success { background: #7ac4a0; }
.toast-error { background: #e87a7a; }
.toast-info { background: #a0c4e8; }
@keyframes toastIn {
  from { opacity: 0; transform: translateX(-50%) translateY(-20rpx); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}
</style>
