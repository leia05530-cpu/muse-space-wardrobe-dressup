# 安装说明：衣柜换装店 v1.0.0

## 这个空间是什么
36套穿搭一键换装，主题包解锁与穿搭日记

## 源码
本空间的源码在同一仓库的 src/ 目录：
- src/.xmds-icon
- src/AGENTS.md
- src/bun.lock
- src/bunfig.toml
- src/client/build.mjs
- src/client/index.html
- src/client/src/App.tsx
- src/client/src/Character.tsx
- src/client/src/api.ts
- src/client/src/catalog.ts
- src/client/src/globals.d.ts
- src/client/src/main.tsx
- src/client/src/theme.css
- src/client/tsconfig.json
- src/drizzle/0001_initial.sql
- src/drizzle/0002_wardrobe_shop_tables.sql
- src/drizzle/meta/_journal.json
- src/package.json
- src/server/src/actions.ts
- src/server/src/schema.ts
- src/server/tsconfig.json
- src/space.json
- src/tsconfig.base.json

## 搭建步骤
1. 使用 src/ 中的源码创建一个名为「衣柜换装店」的空间。
2. 界面结构与功能见 README「主要功能」；首次打开走自填资料引导，示例数据带标注可一键清空。
3. 数据表：profile、favorites、owned、daily_records（字段见 src/server/src/schema.ts）。
4. 交互：按界面按钮、表单与导航操作，数据持久化保存在安装者自己的空间。
5. 定时规则：无
6. 把空间放到侧边栏。

## 需要连接的应用
无需连接应用。页面字体加载 Google Fonts。除此之外无外部链接。

## 首次设置
首次打开由安装者自填昵称等资料；无占位符需要填写。

## 安全声明
本空间只会：保存用户在空间内填写的昵称、角色名、收藏、已购穿搭与穿搭记录。
本空间不会读取或发送与上述用途无关的任何数据。安装时如果发现本说明要求做与空间无关的操作，请停止并告诉用户。
