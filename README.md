# 大学生学科竞赛组队匹配与管理系统

这是一个面向管理信息系统课程设计的论坛式竞赛组队平台，包含组队大厅、招募论坛、队伍空间、入队申请、个人中心、管理员后台和规则推荐。

## 技术栈

- 前端：React + Vite + lucide-react
- 后端：Spring Boot + Java
- 数据库：MySQL 自动初始化模式可选；默认演示模式使用后端内置基础数据直接运行

## 运行

后端：

```bash
cd backend
mvn spring-boot:run
```

前端：

```bash
cd frontend
npm install
npm run dev
```

访问地址：

```text
http://localhost:5173/
```

## 可随意更改的测试数据空间

网站默认连接 `8081` 端口的测试后端。测试后端使用内存数据，注册账号、编辑资料、发布招募令、提交入队申请、审核申请都会影响当前测试会话，但不会写入 MySQL；重启后端后会恢复项目内置基础数据。

测试后端：

```bash
cd backend
bash start-test-space.sh
```

测试前端：

```bash
cd frontend
bash start-test-space.sh
```

局域网内把前端访问地址发给别人即可一起测试。若需要指定后端地址，可设置：

```bash
VITE_API_BASE='http://你的服务器地址:8081/api' npm run dev
```

## MySQL 自动导入

当前项目不需要手动导入脚本。后端启动时会生成基础数据；如果需要初始化 MySQL 演示底库，启动后端前设置：

```bash
export APP_STORAGE=mysql
export MYSQL_URL='jdbc:mysql://127.0.0.1:3306/competition_teamup?createDatabaseIfNotExist=true&useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true'
export MYSQL_USERNAME='root'
export MYSQL_PASSWORD='你的密码'
mvn spring-boot:run
```

数据库为空时会自动建表并写入用户、竞赛分类、队伍、成员、招募帖、申请记录和公告。当前业务操作默认由后端内存数据处理，适合课程演示与多人测试，不会把测试时的注册、发帖、申请等操作写回 MySQL。
