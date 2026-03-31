# 用戶資料登記系統

一個使用 Next.js 14 + TypeScript 建立的用戶資料登記與後台管理系統。

## 功能

- **前台登記頁面** (`/`) — 用戶輸入姓名與出生年月日
- **後台管理頁面** (`/admin`) — 查看、搜尋、排序、刪除已登記資料
- **REST API** (`/api/users`) — GET / POST / DELETE
- 自動計算年齡、統計資訊（總人數、平均年齡、今日新增）

## 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 啟動開發伺服器

```bash
npm run dev
```

打開 [http://localhost:3000](http://localhost:3000) 查看前台  
打開 [http://localhost:3000/admin](http://localhost:3000/admin) 查看後台

### 3. 建置正式版本

```bash
npm run build
npm start
```

## 部署到 GitHub & Vercel

### 步驟一：推送到 GitHub

```bash
git init
git add .
git commit -m "init: user registry system"
git remote add origin https://github.com/<你的帳號>/<repo名稱>.git
git push -u origin main
```

### 步驟二：部署到 Vercel（免費）

1. 前往 [vercel.com](https://vercel.com) 並用 GitHub 帳號登入
2. 點擊 **New Project** → 選擇剛推上去的 repo
3. 保持預設設定，點擊 **Deploy**
4. 幾秒後即可得到一個公開網址！

> ⚠️ **注意**：目前資料儲存在記憶體中，伺服器重啟後資料會消失。  
> 若需要持久儲存，請參考下方「資料庫升級」說明。

## 資料庫升級（可選）

若需要正式環境的持久儲存，推薦方案：

- **[Vercel KV](https://vercel.com/storage/kv)** (Redis) — 最簡單，與 Vercel 整合
- **[Supabase](https://supabase.com)** (PostgreSQL) — 免費額度充足
- **[PlanetScale](https://planetscale.com)** (MySQL) — 也不錯

替換 `src/lib/store.ts` 中的函式即可，API route 不需要修改。

## 專案結構

```
src/
├── app/
│   ├── page.tsx          # 前台登記頁面
│   ├── page.module.css
│   ├── layout.tsx        # 全域 layout
│   ├── globals.css       # 全域樣式
│   ├── admin/
│   │   ├── page.tsx      # 後台管理頁面
│   │   └── admin.module.css
│   └── api/users/
│       └── route.ts      # REST API
└── lib/
    └── store.ts          # 資料儲存邏輯（可替換）
```
