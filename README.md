# 大学生学科竞赛组队匹配与管理系统

这是一个面向管理信息系统课程设计的论坛式竞赛组队平台，包含组队大厅、招募论坛、队伍空间、入队申请、个人中心、管理员后台和规则推荐。

## 技术栈

- 前端：React + Vite + lucide-react
- 后端：Spring Boot + Java
- 数据库：MySQL，作为唯一业务数据源

## 运行

后端：

```bash
cd backend
MYSQL_USERNAME='root' MYSQL_PASSWORD='你的密码' bash start-mysql-space.sh
```

前端：

```bash
cd frontend_fixed/frontend_fixed
npm install
npm run dev
```

访问地址：

```text
http://localhost:5173/
```

## 数据库

后端启动时会自动创建业务表，并补齐旧表缺少的必要字段。项目不再使用后端内置 List 作为业务数据源，也不会在启动时自动插入任何业务数据。

项目同时提供了独立 SQL 脚本，方便首次部署、换电脑、答辩演示或清空重建数据库：

- `backend/database/schema.sql`：创建数据库、业务表、索引和外键。
- `backend/database/seed-demo.sql`：插入演示数据，演示账号密码统一为 `123456`。
- `backend/database/README.md`：不同场景下的使用说明。

空数据库初始化：

```bash
mysql -u root -p < backend/database/schema.sql
```

本地开发或答辩演示初始化：

```bash
mysql -u root -p < backend/database/schema.sql
mysql -u root -p competition_teamup < backend/database/seed-demo.sql
```

```bash
export SERVER_PORT=8081
export MYSQL_URL='jdbc:mysql://127.0.0.1:3306/competition_teamup?createDatabaseIfNotExist=true&useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true'
export MYSQL_USERNAME='root'
export MYSQL_PASSWORD='你的密码'
mvn spring-boot:run
```

也可以使用脚本启动：

```bash
cd backend
MYSQL_USERNAME='root' MYSQL_PASSWORD='你的密码' bash start-mysql-space.sh
```

页面展示数据来自 MySQL；注册账号、修改资料、上传头像、发布招募令、创建队伍、提交申请、审核申请、发布/编辑/删除公告都会写回 MySQL，重启后端后数据仍然保留。

前端默认通过 Vite 代理访问本机 `8081` 后端。若需要指定后端地址，可设置：

```bash
VITE_API_BASE='http://你的服务器地址:8081/api' npm run dev
```
