import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

wb = openpyxl.Workbook()

# ====== Sheet 1: 版本概览 ======
ws1 = wb.active
ws1.title = "版本概览"

header_font = Font(name='Arial', bold=True, size=12, color='FFFFFF')
header_fill = PatternFill('solid', fgColor='3D3040')
title_font = Font(name='Arial', bold=True, size=16, color='3D3040')
subtitle_font = Font(name='Arial', bold=True, size=11, color='8A7E8D')
normal_font = Font(name='Arial', size=11)
pink_font = Font(name='Arial', size=11, color='D4789E', bold=True)
thin_border = Border(
    left=Side(style='thin', color='EFE8ED'),
    right=Side(style='thin', color='EFE8ED'),
    top=Side(style='thin', color='EFE8ED'),
    bottom=Side(style='thin', color='EFE8ED')
)
center_align = Alignment(horizontal='center', vertical='center', wrap_text=True)
left_align = Alignment(horizontal='left', vertical='center', wrap_text=True)

ws1.merge_cells('A1:F1')
ws1['A1'] = '👗 智能衣橱小程序 - 版本变更记录'
ws1['A1'].font = title_font
ws1['A1'].alignment = Alignment(horizontal='center', vertical='center')
ws1.row_dimensions[1].height = 40

ws1.merge_cells('A2:F2')
ws1['A2'] = 'Smart Wardrobe Mini Program - Changelog'
ws1['A2'].font = subtitle_font
ws1['A2'].alignment = Alignment(horizontal='center')
ws1.row_dimensions[2].height = 25

ws1.merge_cells('A4:B4')
ws1['A4'] = '版本号'
ws1['A4'].font = Font(name='Arial', bold=True, size=11)
ws1['C4'] = 'v1.0.0'
ws1['C4'].font = pink_font

ws1.merge_cells('A5:B5')
ws1['A5'] = '发布日期'
ws1['A5'].font = Font(name='Arial', bold=True, size=11)
ws1['C5'] = '2026-03-31'
ws1['C5'].font = normal_font

ws1.merge_cells('A6:B6')
ws1['A6'] = '版本类型'
ws1['A6'].font = Font(name='Arial', bold=True, size=11)
ws1['C6'] = '首版发布（从Web版完整迁移）'
ws1['C6'].font = normal_font

ws1.merge_cells('A7:B7')
ws1['A7'] = '技术栈'
ws1['A7'].font = Font(name='Arial', bold=True, size=11)
ws1['C7'] = 'uni-app (Vue 3) + Pinia + Vite'
ws1['C7'].font = normal_font

ws1.column_dimensions['A'].width = 12
ws1.column_dimensions['B'].width = 12
ws1.column_dimensions['C'].width = 40
ws1.column_dimensions['D'].width = 30
ws1.column_dimensions['E'].width = 30
ws1.column_dimensions['F'].width = 20

# ====== Sheet 2: 功能改动明细 ======
ws2 = wb.create_sheet("功能改动明细")

headers2 = ['序号', '模块', '改动类型', '改动内容', '涉及文件', '备注']
ws2.column_dimensions['A'].width = 8
ws2.column_dimensions['B'].width = 16
ws2.column_dimensions['C'].width = 14
ws2.column_dimensions['D'].width = 50
ws2.column_dimensions['E'].width = 35
ws2.column_dimensions['F'].width = 25

for i, h in enumerate(headers2, 1):
    cell = ws2.cell(row=1, column=i, value=h)
    cell.font = header_font
    cell.fill = header_fill
    cell.alignment = center_align
    cell.border = thin_border
ws2.row_dimensions[1].height = 30

data2 = [
    [1, '项目架构', '新增', '创建 uni-app 项目骨架，配置 Vite 构建', 'package.json, vite.config.js', '替代原 CDN 引入方式'],
    [2, '项目架构', '新增', '配置小程序清单(manifest.json)：AppID、权限、优化选项', 'manifest.json', '支持微信小程序+H5双端'],
    [3, '项目架构', '新增', '配置页面路由(pages.json)：13个页面 + 底部TabBar', 'pages.json', 'TabBar: 总览/衣橱/搭配/我的'],
    [4, '状态管理', '新增', '创建 Pinia Store 全局状态管理，集中管理衣橱数据', 'stores/wardrobe.js', '替代原 Vue setup 内 ref'],
    [5, '状态管理', '新增', '实现自动持久化：watch 监听数据变化自动存储', 'stores/wardrobe.js', 'wx.setStorageSync'],
    [6, '工具模块', '新增', '封装本地存储服务：load/save/export/import', 'utils/storage.js', '替代 localStorage'],
    [7, '工具模块', '新增', '提取公共常量：颜色/季节/场景/风格/默认分类', 'utils/helpers.js', '全局复用'],
    [8, '工具模块', '新增', '封装 showToast/showConfirm 小程序弹窗', 'utils/helpers.js', '替代 alert/confirm'],
    [9, '全局样式', '新增', '编写全局样式：按钮/卡片/标签/表单/弹窗等 50+ 样式类', 'App.vue', 'rpx 自适应单位'],
    [10, '数据总览', '迁移', '统计卡片：衣物数/总花费/分类数/搭配数', 'pages/dashboard/index.vue', '2列网格布局适配手机'],
    [11, '数据总览', '迁移', '各分类衣物数量统计', 'pages/dashboard/index.vue', ''],
    [12, '数据总览', '迁移', '最近购入列表（最多8条）', 'pages/dashboard/index.vue', ''],
    [13, '数据总览', '新增', '快捷入口：分类管理/百搭排行/图表分析/回收站', 'pages/dashboard/index.vue', '小程序新增功能'],
    [14, '我的衣橱', '迁移', '衣物卡片列表展示（图片/名称/分类/价格/日期）', 'pages/wardrobe/index.vue', '2列网格布局'],
    [15, '我的衣橱', '迁移', '分类筛选功能', 'pages/wardrobe/index.vue', '标签式选择'],
    [16, '我的衣橱', '迁移', '时间筛选：本月/本季度/本年', 'pages/wardrobe/index.vue', '简化为预设选项'],
    [17, '我的衣橱', '迁移', '淘汰衣物功能', 'pages/wardrobe/index.vue', '确认弹窗'],
    [18, '我的衣橱', '迁移', '删除衣物功能（联动清理搭配引用）', 'pages/wardrobe/index.vue', '确认弹窗'],
    [19, '添加衣物', '迁移', '表单：图片/名称/分类/时间/价格/平台/风格/颜色', 'pages/wardrobe/add.vue', 'Picker 替代 select'],
    [20, '添加衣物', '适配', '图片上传适配：wx.chooseImage + Base64 本地存储', 'pages/wardrobe/add.vue', '支持相册+拍照'],
    [21, '编辑衣物', '迁移', '编辑表单（预填充原数据）', 'pages/wardrobe/edit.vue', '通过URL参数传递ID'],
    [22, '分类管理', '迁移', '添加分类（重名校验）', 'pages/categories/index.vue', ''],
    [23, '分类管理', '迁移', '编辑分类名称（行内编辑模式）', 'pages/categories/index.vue', ''],
    [24, '分类管理', '迁移', '删除分类（关联衣物提醒）', 'pages/categories/index.vue', ''],
    [25, '搭配方案', '迁移', '搭配卡片列表（名称/季节/场景/衣物缩略图/备注）', 'pages/outfits/index.vue', 'scroll-view 横向滚动'],
    [26, '搭配方案', '迁移', '季节筛选 + 场景筛选', 'pages/outfits/index.vue', '标签式选择'],
    [27, '搭配方案', '迁移', '删除搭配', 'pages/outfits/index.vue', ''],
    [28, '创建搭配', '迁移', '表单：名称/季节(多选)/场景(多选)/衣物(多选)/备注', 'pages/outfits/add.vue', ''],
    [29, '编辑搭配', '迁移', '编辑搭配（预填充）', 'pages/outfits/edit.vue', ''],
    [30, '百搭排行', '迁移', '搭配次数排行榜（金银铜奖牌样式）', 'pages/stats/index.vue', ''],
    [31, '百搭排行', '迁移', '低频使用衣物列表', 'pages/stats/index.vue', ''],
    [32, '图表分析', '重构', '购买数量趋势柱状图（纯CSS实现）', 'pages/charts/index.vue', '替代 Chart.js'],
    [33, '图表分析', '重构', '花费总额趋势柱状图（纯CSS实现）', 'pages/charts/index.vue', '替代 Chart.js'],
    [34, '图表分析', '新增', '分类占比进度条（新增模块）', 'pages/charts/index.vue', '小程序新增功能'],
    [35, '图表分析', '迁移', '月度/年度切换', 'pages/charts/index.vue', ''],
    [36, '图表分析', '迁移', '点击柱形查看详情弹窗', 'pages/charts/index.vue', ''],
    [37, '回收站', '迁移', '淘汰衣物卡片列表（带淘汰标记）', 'pages/recycle/index.vue', ''],
    [38, '回收站', '迁移', '恢复衣物到衣橱', 'pages/recycle/index.vue', ''],
    [39, '回收站', '迁移', '永久删除（确认弹窗）', 'pages/recycle/index.vue', ''],
    [40, '数据管理', '适配', '导出数据：写入临时文件 + wx.shareFileMessage 分享', 'pages/data/index.vue', '微信文件分享'],
    [41, '数据管理', '适配', '导入数据：wx.chooseMessageFile 从聊天选文件', 'pages/data/index.vue', '覆盖导入'],
    [42, '数据管理', '新增', '当前数据统计面板', 'pages/data/index.vue', '小程序新增功能'],
    [43, '数据管理', '新增', '清除所有数据（二次确认）', 'pages/data/index.vue', '小程序新增功能'],
    [44, '数据管理', '新增', '数据说明：存储上限/备份建议/卸载警告', 'pages/data/index.vue', ''],
    [45, '个人中心', '新增', 'TabBar「我的」页面：功能入口/数据摘要/版本信息', 'pages/profile/index.vue', '小程序新增页面'],
]

even_fill = PatternFill('solid', fgColor='FAF6F9')
for row_idx, row_data in enumerate(data2, 2):
    for col_idx, val in enumerate(row_data, 1):
        cell = ws2.cell(row=row_idx, column=col_idx, value=val)
        cell.font = normal_font
        cell.alignment = left_align if col_idx >= 4 else center_align
        cell.border = thin_border
        if row_idx % 2 == 0:
            cell.fill = even_fill
    ws2.row_dimensions[row_idx].height = 28

# ====== Sheet 3: 技术架构对比 ======
ws3 = wb.create_sheet("技术架构对比")

headers3 = ['对比项', 'Web 原版', '小程序版', '改动说明']
ws3.column_dimensions['A'].width = 20
ws3.column_dimensions['B'].width = 35
ws3.column_dimensions['C'].width = 35
ws3.column_dimensions['D'].width = 40

for i, h in enumerate(headers3, 1):
    cell = ws3.cell(row=1, column=i, value=h)
    cell.font = header_font
    cell.fill = header_fill
    cell.alignment = center_align
    cell.border = thin_border
ws3.row_dimensions[1].height = 30

data3 = [
    ['框架', 'Vue 3 CDN (vue.global.prod.js)', 'uni-app + Vue 3 Composition API', '编译型框架，支持多端输出'],
    ['状态管理', '组件内 ref + watch', 'Pinia Store (全局单例)', '独立 Store 更清晰，跨组件共享'],
    ['数据存储', 'localStorage', 'wx.setStorageSync (上限10MB)', 'API 不同，封装了统一接口'],
    ['图表', 'Chart.js 4.4.0', '纯 CSS 柱状图 + 进度条', '减少包体积，小程序不支持 Canvas 库'],
    ['导航', '侧边栏 Sidebar (8 个菜单)', '底部 TabBar (4项) + 子页面跳转', '适配手机操作习惯'],
    ['图片上传', 'FileReader + Base64', 'wx.chooseImage + FileSystemManager', '支持相册和拍照'],
    ['文件导出', 'Blob + download', 'FileSystemManager + shareFileMessage', '通过微信分享发送文件'],
    ['文件导入', '<input type="file">', 'wx.chooseMessageFile', '从微信聊天选择文件'],
    ['弹窗确认', 'confirm()', 'uni.showModal()', '原生小程序弹窗'],
    ['Toast提示', '自定义 DOM + 动画', 'uni.showToast()', '原生小程序 Toast'],
    ['选择器', '<select> 下拉框', '<picker> 组件', '原生滚动选择器'],
    ['样式单位', 'px', 'rpx (750rpx = 屏幕宽度)', '自动适配不同屏幕'],
    ['条件编译', '无', '#ifdef MP-WEIXIN / #ifdef H5', '同一代码编译到不同平台'],
    ['构建工具', '无（直接运行）', 'Vite + uni-cli', '编译打包'],
    ['布局', 'CSS Grid / Flex', 'Flex 为主（小程序兼容性更好）', '适配小程序渲染引擎'],
]

for row_idx, row_data in enumerate(data3, 2):
    for col_idx, val in enumerate(row_data, 1):
        cell = ws3.cell(row=row_idx, column=col_idx, value=val)
        cell.font = normal_font
        cell.alignment = left_align
        cell.border = thin_border
        if row_idx % 2 == 0:
            cell.fill = even_fill
    ws3.row_dimensions[row_idx].height = 30

# ====== Sheet 4: 文件清单 ======
ws4 = wb.create_sheet("文件清单")

headers4 = ['文件路径', '类型', '说明', '行数(约)']
ws4.column_dimensions['A'].width = 45
ws4.column_dimensions['B'].width = 12
ws4.column_dimensions['C'].width = 40
ws4.column_dimensions['D'].width = 12

for i, h in enumerate(headers4, 1):
    cell = ws4.cell(row=1, column=i, value=h)
    cell.font = header_font
    cell.fill = header_fill
    cell.alignment = center_align
    cell.border = thin_border
ws4.row_dimensions[1].height = 30

data4 = [
    ['package.json', '配置', '项目依赖和脚本', 25],
    ['manifest.json', '配置', '小程序清单配置', 35],
    ['pages.json', '配置', '页面路由和TabBar配置', 80],
    ['vite.config.js', '配置', 'Vite构建配置', 6],
    ['main.js', '入口', '应用入口,Pinia初始化', 10],
    ['App.vue', '根组件', '全局样式(350+行样式规则)', 380],
    ['stores/wardrobe.js', '状态', 'Pinia全局Store,所有数据操作', 170],
    ['utils/helpers.js', '工具', '常量/工具函数/Toast封装', 80],
    ['utils/storage.js', '工具', '本地存储读写/导入导出', 45],
    ['pages/dashboard/index.vue', '页面', '数据总览(统计/分类/最近购入)', 130],
    ['pages/wardrobe/index.vue', '页面', '衣物列表(筛选/淘汰/删除)', 120],
    ['pages/wardrobe/add.vue', '页面', '添加衣物表单', 140],
    ['pages/wardrobe/edit.vue', '页面', '编辑衣物表单', 145],
    ['pages/categories/index.vue', '页面', '分类增删改', 90],
    ['pages/outfits/index.vue', '页面', '搭配列表(筛选/删除)', 100],
    ['pages/outfits/add.vue', '页面', '创建搭配表单', 85],
    ['pages/outfits/edit.vue', '页面', '编辑搭配表单', 90],
    ['pages/stats/index.vue', '页面', '百搭排行/低频使用', 60],
    ['pages/charts/index.vue', '页面', '图表分析(柱状图/占比/详情)', 200],
    ['pages/recycle/index.vue', '页面', '回收站(恢复/永久删除)', 65],
    ['pages/data/index.vue', '页面', '数据导入导出/清除', 150],
    ['pages/profile/index.vue', '页面', '个人中心(入口/摘要)', 80],
    ['README.md', '文档', '项目说明', 60],
    ['CHANGELOG.md', '文档', '版本变更日志', 50],
]

for row_idx, row_data in enumerate(data4, 2):
    for col_idx, val in enumerate(row_data, 1):
        cell = ws4.cell(row=row_idx, column=col_idx, value=val)
        cell.font = normal_font
        cell.alignment = center_align if col_idx in [2,4] else left_align
        cell.border = thin_border
        if row_idx % 2 == 0:
            cell.fill = even_fill
    ws4.row_dimensions[row_idx].height = 24

total_row = len(data4) + 2
ws4.cell(row=total_row, column=3, value='总计（约）').font = Font(name='Arial', bold=True, size=11)
ws4.cell(row=total_row, column=4, value=f'=SUM(D2:D{total_row-1})').font = Font(name='Arial', bold=True, size=11, color='D4789E')
ws4.cell(row=total_row, column=4).alignment = center_align

wb.save(r'c:\Users\v_whuivwang\WorkBuddy\20260330143334\wardrobe-miniapp\versions\v1.0.0-changelog.xlsx')
print('Excel saved successfully!')
