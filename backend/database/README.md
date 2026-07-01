# 数据库初始化脚本

本目录用于管理 MySQL 数据库结构和演示数据。

- `schema.sql`：创建数据库、业务表、索引和外键，不插入业务数据。
- `seed-demo.sql`：插入一套可演示的数据，演示账号密码统一为 `123456`。

后端启动时仍会通过 `MySqlInitializer` 自动创建缺失表、补字段、补索引和外键；这里的 SQL 脚本主要用于部署、换电脑、答辩演示和数据库重建。

## 1. 首次部署空数据库

只创建结构，不要演示数据：

```bash
mysql -u root -p < backend/database/schema.sql
```

然后启动后端：

```bash
cd backend
MYSQL_USERNAME='root' MYSQL_PASSWORD='你的密码' bash start-mysql-space.sh
```

## 2. 本地开发或答辩演示

先建结构，再导入演示数据：

```bash
mysql -u root -p < backend/database/schema.sql
mysql -u root -p competition_teamup < backend/database/seed-demo.sql
```

演示账号：

```text
普通用户：linyu / 123456
普通用户：chenhao / 123456
管理员：admin / 123456
超级管理员：superadmin / 123456
```

## 3. 数据库坏了，想清空重建

这是破坏性操作，会删除 `competition_teamup` 内所有数据。确认需要重建后再执行：

```bash
mysql -u root -p -e "DROP DATABASE IF EXISTS competition_teamup;"
mysql -u root -p < backend/database/schema.sql
mysql -u root -p competition_teamup < backend/database/seed-demo.sql
```

如果只想要空库，不要演示数据，最后一行不要执行。

## 4. 已有正式数据，只想补齐表结构

优先直接启动后端，`MySqlInitializer` 会自动补齐缺失结构：

```bash
cd backend
MYSQL_USERNAME='root' MYSQL_PASSWORD='你的密码' bash start-mysql-space.sh
```

也可以执行：

```bash
mysql -u root -p < backend/database/schema.sql
```

不要在正式库执行 `seed-demo.sql`，因为它会写入固定 ID 的演示账号、队伍和帖子。

## 5. Windows PowerShell 示例

```powershell
mysql -u root -p < backend/database/schema.sql
mysql -u root -p competition_teamup < backend/database/seed-demo.sql
```

然后启动后端：

```powershell
cd backend
$env:MYSQL_USERNAME="root"; $env:MYSQL_PASSWORD="你的密码"; bash start-mysql-space.sh
```
