# 智能衣橱小程序

> 从 Web 版（Vue 3 + LocalStorage）迁移到微信小程序版（uni-app + Pinia）

## 技术栈
- **框架**：uni-app (Vue 3 Composition API)
- **状态管理**：Pinia
- **数据存储**：小程序 Storage (wx.setStorageSync)
- **构建工具**：Vite
- **图表**：纯 CSS 柱状图（替代 Chart.js，更轻量）

## 项目结构
```
wardrobe-miniapp/
├── pages/                    # 页面
│   ├── dashboard/index.vue   # 数据总览（TabBar）
│   ├── wardrobe/             # 衣橱
│   │   ├── index.vue         # 衣物列表（TabBar）
│   │   ├── add.vue           # 添加衣物
│   │   └── edit.vue          # 编辑衣物
│   ├── outfits/              # 搭配
│   │   ├── index.vue         # 搭配列表（TabBar）
│   │   ├── add.vue           # 创建搭配
│   │   └── edit.vue          # 编辑搭配
│   ├── categories/index.vue  # 分类管理
│   ├── stats/index.vue       # 百搭排行
│   ├── charts/index.vue      # 图表分析
│   ├── recycle/index.vue     # 回收站
│   ├── data/index.vue        # 数据管理
│   └── profile/index.vue     # 我的（TabBar）
├── stores/
│   └── wardrobe.js           # Pinia 全局状态
├── utils/
│   ├── helpers.js            # 工具函数、常量
│   └── storage.js            # 本地存储封装
├── static/tab/               # TabBar 图标
├── versions/                 # 版本记录（Excel）
├── App.vue                   # 根组件 + 全局样式
├── main.js                   # 入口文件
├── pages.json                # 页面路由配置
├── manifest.json             # 小程序配置
├── vite.config.js            # 构建配置
├── CHANGELOG.md              # 版本变更日志
└── README.md                 # 项目说明
```

## 功能模块
1. **数据总览** - 衣物数量、总花费、分类统计、最近购入
2. **我的衣橱** - 衣物卡片列表、分类/时间/价格筛选
3. **分类管理** - 增删改分类
4. **搭配方案** - 创建搭配、季节/场景筛选
5. **百搭排行** - 搭配次数排行、低频使用提醒
6. **图表分析** - 购买趋势、花费趋势、分类占比
7. **回收站** - 淘汰衣物、恢复/永久删除
8. **数据管理** - JSON 导入导出、数据清除

## 版本管理
每个版本的改动详情记录在 `versions/` 目录下的 Excel 文件中：
- `versions/v1.0.0-changelog.xlsx` - 首版完整功能记录

## 快速开始
```bash
# 安装依赖
npm install

# 开发模式（微信小程序）
npm run dev:mp-weixin

# 构建（微信小程序）
npm run build:mp-weixin

# 开发模式（H5）
npm run dev:h5
```

## 使用微信开发者工具
1. 运行 `npm run dev:mp-weixin`
2. 打开微信开发者工具
3. 导入项目，选择 `dist/dev/mp-weixin` 目录
4. 填写你的小程序 AppID（可在 manifest.json 中配置）
