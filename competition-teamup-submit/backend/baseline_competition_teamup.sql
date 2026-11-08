-- MySQL dump 10.13  Distrib 5.7.44, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: competition_teamup
-- ------------------------------------------------------
-- Server version	5.7.44-log

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `competition_teamup`
--

/*!40000 DROP DATABASE IF EXISTS `competition_teamup`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `competition_teamup` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `competition_teamup`;

--
-- Table structure for table `announcements`
--

DROP TABLE IF EXISTS `announcements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `announcements` (
  `id` bigint(20) NOT NULL,
  `title` varchar(160) NOT NULL,
  `body` text,
  `published_at` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `announcements`
--

LOCK TABLES `announcements` WRITE;
/*!40000 ALTER TABLE `announcements` DISABLE KEYS */;
INSERT INTO `announcements` VALUES (1,'平台试运行公告','本平台用于课程设计演示，已开放招募帖浏览、搜索、申请与后台统计功能。','2026-06-18 08:00'),(2,'竞赛方向维护说明','管理员可维护数学建模、程序设计、创新创业、电子设计、外语与文科等分类。','2026-06-19 09:20');
/*!40000 ALTER TABLE `announcements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `competition_categories`
--

DROP TABLE IF EXISTS `competition_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `competition_categories` (
  `id` bigint(20) NOT NULL,
  `name` varchar(80) NOT NULL,
  `description` text,
  `color` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `competition_categories`
--

LOCK TABLES `competition_categories` WRITE;
/*!40000 ALTER TABLE `competition_categories` DISABLE KEYS */;
INSERT INTO `competition_categories` VALUES (1,'数学建模','适合建模、编程、论文写作协同的竞赛方向。','#2563eb'),(2,'程序设计','算法、工程开发、软件创新相关竞赛。','#16a34a'),(3,'创新创业','商业计划、产品设计、路演展示与市场分析。','#f59e0b'),(4,'电子设计','硬件调试、嵌入式、传感器与工程实现。','#dc2626'),(5,'外语与文科','外语、传播、调研、案例分析与文科竞赛。','#7c3aed');
/*!40000 ALTER TABLE `competition_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notifications` (
  `id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `type` varchar(50) NOT NULL,
  `title` varchar(160) NOT NULL,
  `body` text,
  `read_at` varchar(30) DEFAULT NULL,
  `created_at` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notification_user` (`user_id`),
  KEY `idx_notification_created` (`created_at`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recruit_posts`
--

DROP TABLE IF EXISTS `recruit_posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `recruit_posts` (
  `id` bigint(20) NOT NULL,
  `title` varchar(180) NOT NULL,
  `body` text NOT NULL,
  `author_id` bigint(20) NOT NULL,
  `team_id` bigint(20) NOT NULL,
  `category_id` bigint(20) NOT NULL,
  `views` int(11) NOT NULL DEFAULT '0',
  `status` varchar(30) NOT NULL,
  `created_at` varchar(30) DEFAULT NULL,
  `tags` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_post_author` (`author_id`),
  KEY `idx_post_team` (`team_id`),
  KEY `idx_post_category` (`category_id`),
  FULLTEXT KEY `ft_post_content` (`title`,`body`),
  CONSTRAINT `fk_recruit_posts_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_recruit_posts_category` FOREIGN KEY (`category_id`) REFERENCES `competition_categories` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_recruit_posts_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recruit_posts`
--

LOCK TABLES `recruit_posts` WRITE;
/*!40000 ALTER TABLE `recruit_posts` DISABLE KEYS */;
INSERT INTO `recruit_posts` VALUES (1,'全国数模队伍缺一名建模/论文队友','我们准备参加全国大学生数学建模竞赛，已有 Python 数据处理和论文框架经验。希望招募一位能做模型推导、优化算法或论文表达的同学，赛前每周训练两次。',1,1,1,315,'正常','2026-06-18 09:30','数学建模,Python,论文,招募中'),(2,'计算机设计大赛招 React 前端同学','队伍正在做校园竞赛组队平台，后端 Spring Boot 已有基础方案。现在最缺一位能把页面做得清晰、好看、可答辩展示的前端队友。',2,2,2,402,'正常','2026-06-19 14:50','程序设计,React,Spring Boot,前端'),(3,'电子设计队招嵌入式或可视化方向队友','我们的方向是环境监测终端，目前硬件选型基本完成。需要一位能做嵌入式 C、数据展示或测试文档的同学一起推进。',3,3,4,176,'正常','2026-06-20 11:15','电子设计,STM32,数据可视化'),(4,'互联网+ 项目招市场调研和视觉设计同学','项目方向是校园二手循环平台，已有商业模式草案。希望找到能做问卷分析、竞品调研、PPT 设计或路演表达的队友。',4,4,3,238,'正常','2026-06-21 19:25','创新创业,市场调研,PPT,路演'),(5,'英语竞赛案例分析小队招视频剪辑支持','队伍已满员但仍希望找一位外部协作同学帮助视频剪辑和材料润色，适合想积累英语表达类竞赛经验的同学。',5,5,5,91,'正常','2026-06-16 17:45','外语,视频剪辑,材料润色'),(6,'统计建模队招 Python 可视化队友','我们准备参加统计建模大赛，方向是城市消费数据与公共服务评价。已有数据清洗方案，希望补充一位会 Python 可视化或统计分析的同学。',1,6,1,142,'正常','2026-06-18 16:40','统计建模,Python,可视化,招募中'),(7,'ICPC 训练队招算法复盘队友','队伍每周做算法专题训练，准备 ICPC 程序设计竞赛。希望找到能稳定刷题、整理题解、一起复盘的队友。',2,7,2,267,'正常','2026-06-19 09:30','ICPC,算法,题解,招募中'),(8,'挑战杯创业队招财务测算和路演同学','项目关注社区助老服务平台，已有访谈提纲和商业模式初稿。需要市场调研、财务测算、路演表达方向队友。',4,8,3,198,'正常','2026-06-20 09:00','挑战杯,财务测算,路演,调研'),(9,'智能车队招控制算法和传感器调试队友','智能车传感队准备视觉识别与路径控制方向，目前已有基础传感器测试记录，缺会 C 语言或控制算法的同学。',3,9,4,156,'正常','2026-06-20 13:45','智能车,C语言,控制算法,传感器'),(10,'英语演讲队招资料检索和视频支持','我们围绕文化传播主题准备英语演讲材料，需要能做英文资料检索、演讲稿润色或视频剪辑的同学加入。',5,10,5,119,'正常','2026-06-21 11:00','英语演讲,资料检索,视频剪辑,招募中'),(11,'美赛队伍招英文摘要和图表表达队友','城市治理建模队计划研究交通韧性评价，已有公开数据源。希望补充一位能处理英文摘要、模型假设或图表表达的队友。',1,11,1,231,'正常','2026-06-21 15:30','美赛,英文写作,图表,建模'),(12,'软件杯项目招产品原型和测试文档同学','低代码校园服务队已有需求文档和数据库草图，正在推进原型设计与接口联调，欢迎前端交互或测试文档方向同学加入。',2,12,2,306,'正常','2026-06-22 09:55','软件杯,低代码,产品原型,测试'),(13,'节能减排项目招问卷和展示设计队友','绿色能源商业队围绕校园节能数据监测设计低碳积分机制，需要会问卷分析、成本测算或展示设计的队友。',4,13,3,164,'正常','2026-06-22 14:40','节能减排,问卷,成本测算,展示设计'),(14,'物联网设计队招嵌入式和前端看板队友','我们准备做宿舍安全监测终端，已完成传感器选型和接口梳理，缺嵌入式开发、前端看板或测试记录方向队友。',3,14,4,143,'正常','2026-06-22 19:20','物联网,嵌入式,前端看板,测试'),(15,'广告艺术大赛招文案策划和短视频脚本同学','新媒体传播案例队围绕地方文旅品牌做整合传播方案，需要文案策划、视觉排版、短视频脚本方向队友。',5,15,5,177,'正常','2026-06-23 09:10','广告艺术,文案,短视频,视觉排版'),(16,'金融科技建模队招机器学习队友','金融风控建模队准备构建小微企业信用评分模型，已有样例数据和指标体系，欢迎会统计建模或机器学习的同学加入。',1,16,1,209,'正常','2026-06-23 11:55','金融科技,机器学习,风控,建模'),(17,'蓝桥杯项目招接口测试和部署同学','开源工具开发队准备做课程作业管理工具，已有后端基础，希望补充 React、接口测试或部署经验的队友。',2,17,2,188,'正常','2026-06-23 17:05','蓝桥杯,React,接口测试,部署'),(18,'公益项目路演队招 PPT 和财务预测队友','项目关注校园公益服务数字化，已有用户访谈和路演结构，缺 PPT 设计、财务预测、问卷分析方向同学。',4,18,3,132,'正常','2026-06-24 09:25','公益项目,PPT,财务预测,问卷分析'),(19,'电子校赛队招 PCB 绘制和焊接调试队友','PCB快速验证队围绕便携式测量模块开展原型验证，已有电路方案和采购清单，欢迎会 PCB 或实验报告整理的同学加入。',3,19,4,97,'正常','2026-06-24 13:55','PCB,焊接调试,电子校赛,实验报告'),(20,'商务英语案例队招英文材料和演示设计同学','双语案例研究队准备分析跨境电商案例，已确定研究对象和展示框架，需要英文材料整理、案例分析、演示设计方向队友。',5,20,5,113,'正常','2026-06-24 18:40','商务英语,案例分析,演示设计,跨境电商');
/*!40000 ALTER TABLE `recruit_posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `team_applications`
--

DROP TABLE IF EXISTS `team_applications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `team_applications` (
  `id` bigint(20) NOT NULL,
  `team_id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `reason` text,
  `status` varchar(30) NOT NULL,
  `submitted_at` varchar(30) DEFAULT NULL,
  `reviewed_at` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_application_team` (`team_id`),
  KEY `idx_application_status` (`status`),
  KEY `idx_application_user` (`user_id`),
  CONSTRAINT `fk_team_applications_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_team_applications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `team_applications`
--

LOCK TABLES `team_applications` WRITE;
/*!40000 ALTER TABLE `team_applications` DISABLE KEYS */;
INSERT INTO `team_applications` VALUES (1,1,4,'我可以负责论文结构和结果解释，也能参与赛前训练。','待审核','2026-06-22 10:05',''),(2,2,5,'我能做页面文案、英文材料和部分交互测试，希望参与项目展示。','待审核','2026-06-22 15:20',''),(3,4,1,'我可以提供数据分析和用户调研问卷处理支持。','已通过','2026-06-19 08:40','2026-06-19 11:30'),(4,3,2,'我偏软件开发，可以帮忙做可视化看板。','已拒绝','2026-06-18 13:25','2026-06-18 20:00');
/*!40000 ALTER TABLE `team_applications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `team_members`
--

DROP TABLE IF EXISTS `team_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `team_members` (
  `id` bigint(20) NOT NULL,
  `team_id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `team_role` varchar(40) NOT NULL,
  `joined_at` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_member_team` (`team_id`),
  KEY `idx_member_user` (`user_id`),
  CONSTRAINT `fk_team_members_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_team_members_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `team_members`
--

LOCK TABLES `team_members` WRITE;
/*!40000 ALTER TABLE `team_members` DISABLE KEYS */;
INSERT INTO `team_members` VALUES (1,1,1,'队长','2026-06-12 10:20'),(2,1,5,'成员','2026-06-13 13:10'),(3,2,2,'队长','2026-06-15 15:40'),(4,2,1,'成员','2026-06-15 21:00'),(5,3,3,'队长','2026-06-16 09:15'),(6,4,4,'队长','2026-06-17 20:10'),(7,4,5,'成员','2026-06-18 11:05'),(8,5,5,'队长','2026-06-10 18:30'),(9,5,4,'成员','2026-06-11 16:25'),(10,6,1,'队长','2026-06-18 16:20'),(11,6,2,'成员','2026-06-18 19:40'),(12,7,2,'队长','2026-06-19 09:10'),(13,7,1,'成员','2026-06-19 18:25'),(14,8,4,'队长','2026-06-20 08:45'),(15,8,5,'成员','2026-06-20 12:30'),(16,9,3,'队长','2026-06-20 13:25'),(17,9,2,'成员','2026-06-20 19:00'),(18,10,5,'队长','2026-06-21 10:40'),(19,11,1,'队长','2026-06-21 15:05'),(20,12,2,'队长','2026-06-22 09:35'),(21,12,5,'成员','2026-06-22 13:20'),(22,13,4,'队长','2026-06-22 14:15'),(23,14,3,'队长','2026-06-22 19:00'),(24,14,1,'成员','2026-06-23 08:10'),(25,15,5,'队长','2026-06-23 08:50'),(26,15,4,'成员','2026-06-23 10:30'),(27,16,1,'队长','2026-06-23 11:30'),(28,17,2,'队长','2026-06-23 16:45'),(29,17,3,'成员','2026-06-24 08:15'),(30,18,4,'队长','2026-06-24 09:05'),(31,19,3,'队长','2026-06-24 13:35'),(32,20,5,'队长','2026-06-24 18:20');
/*!40000 ALTER TABLE `team_members` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teams`
--

DROP TABLE IF EXISTS `teams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `teams` (
  `id` bigint(20) NOT NULL,
  `name` varchar(120) NOT NULL,
  `leader_id` bigint(20) NOT NULL,
  `category_id` bigint(20) NOT NULL,
  `school` varchar(120) NOT NULL,
  `competition` varchar(160) NOT NULL,
  `teacher` varchar(80) DEFAULT NULL,
  `description` text,
  `requirements` text,
  `max_members` int(11) NOT NULL,
  `status` varchar(30) NOT NULL,
  `views` int(11) NOT NULL DEFAULT '0',
  `created_at` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_team_category` (`category_id`),
  KEY `idx_team_leader` (`leader_id`),
  CONSTRAINT `fk_teams_category` FOREIGN KEY (`category_id`) REFERENCES `competition_categories` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_teams_leader` FOREIGN KEY (`leader_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teams`
--

LOCK TABLES `teams` WRITE;
/*!40000 ALTER TABLE `teams` DISABLE KEYS */;
INSERT INTO `teams` VALUES (1,'东湖数模冲刺队',1,1,'东湖大学','全国大学生数学建模竞赛','周老师','队伍已完成往年赛题训练，准备围绕优化模型和数据分析方向冲刺。','缺一位擅长建模推导或论文写作的同学，能接受赛前集中训练。',3,'招募中',186,'2026-06-12 10:20'),(2,'云端软件工坊',2,2,'东湖大学','中国大学生计算机设计大赛','刘老师','计划开发面向校园服务的数据管理类应用，已有后端和产品方案。','招募前端同学，熟悉 React 或有界面设计经验优先。',4,'招募中',223,'2026-06-15 15:40'),(3,'智造传感小组',3,4,'南城理工大学','全国大学生电子设计竞赛','黄老师','项目方向为低功耗环境监测终端，已有硬件方案草图。','需要一名会嵌入式 C 或数据可视化的队友。',4,'招募中',121,'2026-06-16 09:15'),(4,'启航商业计划队',4,3,'江北财经学院','互联网+大学生创新创业大赛','孙老师','围绕校园二手循环平台打磨商业计划和路演材料。','欢迎会市场调研、财务测算、视觉设计的同学加入。',6,'招募中',174,'2026-06-17 20:10'),(5,'跨文化表达小队',5,5,'东湖大学','全国大学生英语竞赛','李老师','准备英语演讲与案例分析方向，重视材料打磨和表达训练。','希望找到擅长案例分析或视频剪辑的同学。',3,'已满员',88,'2026-06-10 18:30'),(6,'数据洞察数模队',1,1,'东湖大学','全国大学生统计建模大赛','郑老师','围绕城市消费数据和公共服务评价建立分析模型，已有数据清洗方案。','招募熟悉统计分析、Python 可视化或论文写作的同学。',3,'招募中',142,'2026-06-18 16:20'),(7,'算法攻坚训练队',2,2,'东湖大学','ICPC 程序设计竞赛','何老师','队伍每周进行算法专题训练，重点准备图论、动态规划和模拟题。','希望补充一位能稳定刷题、记录题解并参与赛后复盘的队友。',3,'招募中',267,'2026-06-19 09:10'),(8,'星火创业实践队',4,3,'江北财经学院','挑战杯大学生创业计划竞赛','马老师','项目关注社区助老服务平台，已完成初步商业模式和访谈提纲。','需要市场调研、财务测算、路演表达方向的队友共同完善材料。',6,'招募中',198,'2026-06-20 08:45'),(9,'智能车传感队',3,4,'南城理工大学','全国大学生智能汽车竞赛','邱老师','准备智能车视觉识别与路径控制方向，已有基础传感器测试记录。','招募会 C 语言、传感器调试或控制算法的同学。',5,'招募中',156,'2026-06-20 13:25'),(10,'英语演讲共创队',5,5,'东湖大学','外研社国才杯英语演讲大赛','沈老师','团队准备围绕文化传播主题打磨演讲稿和问答材料。','欢迎擅长资料检索、英文写作、视频剪辑的同学加入。',4,'招募中',119,'2026-06-21 10:40'),(11,'城市治理建模队',1,1,'东湖大学','美国大学生数学建模竞赛','周老师','计划研究城市交通韧性评价，已整理近三年公开数据源。','需要一位能做模型假设、英文摘要或图表表达的队友。',3,'招募中',231,'2026-06-21 15:05'),(12,'低代码校园服务队',2,2,'东湖大学','中国软件杯大学生软件设计大赛','刘老师','项目方向为校园事务低代码配置平台，已有需求文档和数据库草图。','招募前端交互、测试文档或产品原型方向队友。',5,'招募中',306,'2026-06-22 09:35'),(13,'绿色能源商业队',4,3,'江北财经学院','全国大学生节能减排社会实践与科技竞赛','孙老师','围绕校园节能数据监测和低碳积分机制设计商业化方案。','需要会调研问卷、成本测算或展示设计的同学。',5,'招募中',164,'2026-06-22 14:15'),(14,'物联网终端实验队',3,4,'南城理工大学','全国大学生物联网设计竞赛','黄老师','准备做宿舍安全监测终端，已完成传感器选型和接口梳理。','招募熟悉嵌入式开发、前端看板或测试记录的队友。',4,'招募中',143,'2026-06-22 19:00'),(15,'新媒体传播案例队',5,5,'东湖大学','全国大学生广告艺术大赛','李老师','围绕地方文旅品牌做整合传播方案，已有选题和资料库。','需要文案策划、视觉排版、短视频脚本方向的同学。',5,'招募中',177,'2026-06-23 08:50'),(16,'金融风控建模队',1,1,'东湖大学','全国大学生金融科技创新竞赛','郑老师','计划构建小微企业信用评分模型，已有样例数据和指标体系。','招募熟悉统计建模、机器学习或论文表达的同学。',3,'招募中',209,'2026-06-23 11:30'),(17,'开源工具开发队',2,2,'东湖大学','蓝桥杯软件赛','何老师','准备开发一套面向课程作业管理的轻量工具，重视工程规范和展示效果。','欢迎 Java、React、接口测试或部署经验的同学加入。',4,'招募中',188,'2026-06-23 16:45'),(18,'公益项目路演队',4,3,'江北财经学院','中国国际大学生创新大赛','马老师','项目关注校园公益服务数字化，已有用户访谈和初版路演结构。','招募会 PPT 设计、财务预测、问卷分析的同学。',6,'招募中',132,'2026-06-24 09:05'),(19,'PCB快速验证队',3,4,'南城理工大学','电子设计竞赛校赛','邱老师','围绕便携式测量模块开展原型验证，已有电路方案和采购清单。','需要会 PCB 绘制、焊接调试或实验报告整理的队友。',4,'招募中',97,'2026-06-24 13:35'),(20,'双语案例研究队',5,5,'东湖大学','商务英语实践大赛','沈老师','准备分析跨境电商案例，已确定研究对象和展示框架。','需要英文材料整理、案例分析、演示设计方向的队友。',4,'招募中',113,'2026-06-24 18:20');
/*!40000 ALTER TABLE `teams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) NOT NULL,
  `username` varchar(60) NOT NULL,
  `password` varchar(120) NOT NULL,
  `role` varchar(20) NOT NULL,
  `name` varchar(60) NOT NULL,
  `school` varchar(120) NOT NULL,
  `grade` varchar(40) NOT NULL,
  `major` varchar(120) NOT NULL,
  `contact` varchar(160) DEFAULT NULL,
  `bio` text,
  `skills` text,
  `recruit_note` text,
  `skill_tags` varchar(500) DEFAULT NULL,
  `interests` varchar(500) DEFAULT NULL,
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `avatar` varchar(500) DEFAULT NULL,
  `avatar_text` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'linyu','123456','USER','林雨','东湖大学','2023级','信息管理与信息系统','linyu@example.com','做过校级数据分析项目，偏好结构清晰的团队协作。','Python、Excel、SQL、论文排版、数据可视化','想找数学建模队友，希望队友能稳定沟通，最好有人擅长建模或论文。','Python,SQL,论文','数学建模,创新创业',1,NULL,NULL),(2,'chenhao','123456','USER','陈浩','东湖大学','2022级','软件工程','chenhao@example.com','算法和后端开发经验较多，能承担工程实现。','Java、Spring Boot、算法、MySQL、React','正在招募程序设计/软件创新方向队友，缺一位会前端展示的同学。','Java,算法,React','程序设计',1,NULL,NULL),(3,'tangxi','123456','USER','唐溪','南城理工大学','2024级','电子信息工程','tangxi@example.com','喜欢硬件和嵌入式，能做传感器调试。','Arduino、STM32、PCB、C语言','希望加入电子设计队伍，能承担硬件搭建和测试记录。','STM32,硬件,C语言','电子设计',1,NULL,NULL),(4,'zhaomin','123456','USER','赵敏','江北财经学院','2023级','工商管理','zhaomin@example.com','擅长商业模式分析和路演 PPT。','商业计划书、市场调研、PPT、路演','寻找创新创业项目队伍，最好产品方向明确。','市场调研,PPT,路演','创新创业',1,NULL,NULL),(5,'wangyue','123456','USER','王悦','东湖大学','2024级','英语','wangyue@example.com','英语表达和资料检索能力较好。','英语写作、翻译、演讲、资料检索','可加入外语类或创新创业路演队伍，负责英文材料。','英语写作,演讲,资料检索','外语与文科,创新创业',1,NULL,NULL),(6,'admin','admin123','ADMIN','系统管理员','平台管理中心','教师','管理信息系统','admin@example.com','负责平台数据、帖子、用户与队伍维护。','系统管理、数据统计、内容审核','维护竞赛组队平台秩序。','管理,统计,审核','数学建模,程序设计,创新创业',1,NULL,NULL),(7,'Grief_admin','2251385265LB','SUPER_ADMIN','林斌','西安电子科技大学','2024级','信息管理与信息系统','linb060128@gmail.com','这个系统的爹。。。。。。\n最高权限管理员。','什么都会（问心无愧骄傲脸）','不招混子','全能选手','全赛道',1,'/uploads/avatars/user-7-1782845287918.png','林斌');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'competition_teamup'
--

--
-- Dumping routines for database 'competition_teamup'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-07-01 19:33:08
