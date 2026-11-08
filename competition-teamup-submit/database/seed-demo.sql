-- Demo data for local testing and course presentation.
-- Run this after schema.sql. Demo account passwords are all: 123456
-- This script upserts fixed demo IDs and is intended for an empty or demo database.

USE `competition_teamup`;
SET NAMES utf8mb4;

START TRANSACTION;

INSERT INTO `users`
  (`id`, `username`, `password`, `role`, `name`, `school`, `grade`, `major`, `contact`, `bio`, `skills`, `recruit_note`, `skill_tags`, `interests`, `avatar`, `avatar_text`, `enabled`)
VALUES
  (1, 'linyu', '123456', 'USER', '林雨', '东湖大学', '2023级', '信息管理与信息系统', 'linyu@demo.example', '做过校级数据分析项目，偏好结构清晰的团队协作。', 'Python、Excel、SQL、论文排版、数据可视化', '想找数学建模队友，希望队友能稳定沟通。', 'Python,SQL,论文', '数学建模,创新创业', '', '', 1),
  (2, 'chenhao', '123456', 'USER', '陈浩', '东湖大学', '2022级', '软件工程', 'chenhao@demo.example', '算法和后端开发经验较多，能承担工程实现。', 'Java、Spring Boot、算法、MySQL、React', '正在招募程序设计方向队友，缺一位会前端展示的同学。', 'Java,算法,React', '程序设计', '', '', 1),
  (3, 'tangxi', '123456', 'USER', '唐溪', '南城理工大学', '2024级', '电子信息工程', 'tangxi@demo.example', '喜欢硬件和嵌入式，能做传感器调试。', 'Arduino、STM32、PCB、C语言', '希望加入电子设计队伍，能承担硬件搭建和测试记录。', 'STM32,硬件,C语言', '电子设计', '', '', 1),
  (4, 'zhaomin', '123456', 'USER', '赵敏', '江北财经学院', '2023级', '工商管理', 'zhaomin@demo.example', '擅长商业模式分析和路演 PPT。', '商业计划书、市场调研、PPT、路演', '寻找创新创业项目队伍，最好产品方向明确。', '市场调研,PPT,路演', '创新创业', '', '', 1),
  (5, 'wangyue', '123456', 'USER', '王悦', '东湖大学', '2024级', '英语', 'wangyue@demo.example', '英语表达和资料检索能力较好。', '英语写作、翻译、演讲、资料检索', '可加入外语类或创新创业路演队伍，负责英文材料。', '英语写作,演讲,资料检索', '外语与文科,创新创业', '', '', 1),
  (6, 'admin', '123456', 'ADMIN', '系统管理员', '平台管理中心', '教师', '管理信息系统', 'admin@demo.example', '负责平台数据、帖子、用户与队伍维护。', '系统管理、数据统计、内容审核', '维护竞赛组队平台秩序。', '管理,统计,审核', '数学建模,程序设计,创新创业', '', '管理', 1),
  (7, 'superadmin', '123456', 'SUPER_ADMIN', '超级管理员', '平台管理中心', '教师', '系统管理', 'superadmin@demo.example', '拥有账号权限管理能力的演示账号。', '账号管理、系统维护、数据审计', '用于答辩演示最高权限操作。', '权限管理,系统维护', '全赛道', '', '超管', 1)
ON DUPLICATE KEY UPDATE
  `username` = VALUES(`username`),
  `password` = VALUES(`password`),
  `role` = VALUES(`role`),
  `name` = VALUES(`name`),
  `school` = VALUES(`school`),
  `grade` = VALUES(`grade`),
  `major` = VALUES(`major`),
  `contact` = VALUES(`contact`),
  `bio` = VALUES(`bio`),
  `skills` = VALUES(`skills`),
  `recruit_note` = VALUES(`recruit_note`),
  `skill_tags` = VALUES(`skill_tags`),
  `interests` = VALUES(`interests`),
  `avatar` = VALUES(`avatar`),
  `avatar_text` = VALUES(`avatar_text`),
  `enabled` = VALUES(`enabled`);

INSERT INTO `competition_categories`
  (`id`, `name`, `description`, `color`)
VALUES
  (1, '数学建模', '适合建模、编程、论文写作协同的竞赛方向。', '#2563eb'),
  (2, '程序设计', '算法、工程开发、软件创新相关竞赛。', '#16a34a'),
  (3, '创新创业', '商业计划、产品设计、路演展示与市场分析。', '#f59e0b'),
  (4, '电子设计', '硬件调试、嵌入式、传感器与工程实现。', '#dc2626'),
  (5, '外语与文科', '外语、传播、调研、案例分析与文科竞赛。', '#7c3aed')
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `description` = VALUES(`description`),
  `color` = VALUES(`color`);

INSERT INTO `teams`
  (`id`, `name`, `leader_id`, `category_id`, `school`, `competition`, `teacher`, `description`, `requirements`, `max_members`, `status`, `views`, `created_at`)
VALUES
  (1, '东湖数模冲刺队', 1, 1, '东湖大学', '全国大学生数学建模竞赛', '周老师', '队伍已完成往年赛题训练，准备围绕优化模型和数据分析方向冲刺。', '缺一位擅长建模推导或论文写作的同学，能接受赛前集中训练。', 3, '招募中', 186, '2026-06-12 10:20'),
  (2, '云端软件工坊', 2, 2, '东湖大学', '中国大学生计算机设计大赛', '刘老师', '计划开发面向校园服务的数据管理类应用，已有后端和产品方案。', '招募前端同学，熟悉 React 或有界面设计经验优先。', 4, '招募中', 223, '2026-06-15 15:40'),
  (3, '智造传感小组', 3, 4, '南城理工大学', '全国大学生电子设计竞赛', '黄老师', '项目方向为低功耗环境监测终端，已有硬件方案草图。', '需要一名会嵌入式 C 或数据可视化的队友。', 4, '招募中', 121, '2026-06-16 09:15'),
  (4, '启航商业计划队', 4, 3, '江北财经学院', '互联网+大学生创新创业大赛', '孙老师', '围绕校园二手循环平台打磨商业计划和路演材料。', '欢迎会市场调研、财务测算、视觉设计的同学加入。', 6, '招募中', 174, '2026-06-17 20:10'),
  (5, '跨文化表达小队', 5, 5, '东湖大学', '全国大学生英语竞赛', '李老师', '准备英语演讲与案例分析方向，重视材料打磨和表达训练。', '队伍已满员，当前仅展示历史招募信息。', 3, '已满员', 88, '2026-06-10 18:30'),
  (6, '数据洞察数模队', 1, 1, '东湖大学', '全国大学生统计建模大赛', '郑老师', '围绕城市消费数据和公共服务评价建立分析模型，已有数据清洗方案。', '招募熟悉统计分析、Python 可视化或论文写作的同学。', 3, '招募中', 142, '2026-06-18 16:20'),
  (7, '算法攻坚训练队', 2, 2, '东湖大学', 'ICPC 程序设计竞赛', '何老师', '队伍每周进行算法专题训练，重点准备图论、动态规划和模拟题。', '希望补充一位能稳定刷题、记录题解并参与赛后复盘的队友。', 3, '招募中', 267, '2026-06-19 09:10'),
  (8, '星火创业实践队', 4, 3, '江北财经学院', '挑战杯大学生创业计划竞赛', '马老师', '项目关注社区助老服务平台，已完成初步商业模式和访谈提纲。', '需要市场调研、财务测算、路演表达方向的队友共同完善材料。', 6, '招募中', 198, '2026-06-20 08:45'),
  (9, '智能车传感队', 3, 4, '南城理工大学', '全国大学生智能汽车竞赛', '邱老师', '准备智能车视觉识别与路径控制方向，已有基础传感器测试记录。', '招募会 C 语言、传感器调试或控制算法的同学。', 5, '暂停招募', 156, '2026-06-20 13:25'),
  (10, '英语演讲共创队', 5, 5, '东湖大学', '外研社国才杯英语演讲大赛', '沈老师', '团队准备围绕文化传播主题打磨演讲稿和问答材料。', '欢迎擅长资料检索、英文写作、视频剪辑的同学加入。', 4, '招募中', 119, '2026-06-21 10:40')
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `leader_id` = VALUES(`leader_id`),
  `category_id` = VALUES(`category_id`),
  `school` = VALUES(`school`),
  `competition` = VALUES(`competition`),
  `teacher` = VALUES(`teacher`),
  `description` = VALUES(`description`),
  `requirements` = VALUES(`requirements`),
  `max_members` = VALUES(`max_members`),
  `status` = VALUES(`status`),
  `views` = VALUES(`views`),
  `created_at` = VALUES(`created_at`);

INSERT INTO `team_members`
  (`id`, `team_id`, `user_id`, `team_role`, `joined_at`)
VALUES
  (1, 1, 1, '队长', '2026-06-12 10:20'),
  (2, 1, 5, '成员', '2026-06-13 13:10'),
  (3, 2, 2, '队长', '2026-06-15 15:40'),
  (4, 2, 1, '成员', '2026-06-15 21:00'),
  (5, 3, 3, '队长', '2026-06-16 09:15'),
  (6, 4, 4, '队长', '2026-06-17 20:10'),
  (7, 4, 5, '成员', '2026-06-18 11:05'),
  (8, 5, 5, '队长', '2026-06-10 18:30'),
  (9, 5, 4, '成员', '2026-06-11 16:25'),
  (10, 5, 3, '成员', '2026-06-11 17:40'),
  (11, 6, 1, '队长', '2026-06-18 16:20'),
  (12, 6, 2, '成员', '2026-06-18 19:40'),
  (13, 7, 2, '队长', '2026-06-19 09:10'),
  (14, 7, 1, '成员', '2026-06-19 18:25'),
  (15, 8, 4, '队长', '2026-06-20 08:45'),
  (16, 8, 5, '成员', '2026-06-20 12:30'),
  (17, 9, 3, '队长', '2026-06-20 13:25'),
  (18, 9, 2, '成员', '2026-06-20 19:00'),
  (19, 10, 5, '队长', '2026-06-21 10:40')
ON DUPLICATE KEY UPDATE
  `team_id` = VALUES(`team_id`),
  `user_id` = VALUES(`user_id`),
  `team_role` = VALUES(`team_role`),
  `joined_at` = VALUES(`joined_at`);

INSERT INTO `recruit_posts`
  (`id`, `title`, `body`, `author_id`, `team_id`, `category_id`, `views`, `status`, `created_at`, `tags`)
VALUES
  (1, '全国数模队伍缺一名建模/论文队友', '我们准备参加全国大学生数学建模竞赛，已有 Python 数据处理和论文框架经验。希望招募一位能做模型推导、优化算法或论文表达的同学，赛前每周训练两次。', 1, 1, 1, 315, '正常', '2026-06-18 09:30', '数学建模,Python,论文,招募中'),
  (2, '计算机设计大赛招 React 前端同学', '队伍正在做校园竞赛组队平台，后端 Spring Boot 已有基础方案。现在最缺一位能把页面做得清晰、好看、可答辩展示的前端队友。', 2, 2, 2, 402, '正常', '2026-06-19 14:50', '程序设计,React,Spring Boot,前端'),
  (3, '电子设计队招嵌入式或可视化方向队友', '我们的方向是环境监测终端，目前硬件选型基本完成。需要一位能做嵌入式 C、数据展示或测试文档的同学一起推进。', 3, 3, 4, 176, '正常', '2026-06-20 11:15', '电子设计,STM32,数据可视化'),
  (4, '互联网+ 项目招市场调研和视觉设计同学', '项目方向是校园二手循环平台，已有商业模式草案。希望找到能做问卷分析、竞品调研、PPT 设计或路演表达的队友。', 4, 4, 3, 238, '正常', '2026-06-21 19:25', '创新创业,市场调研,PPT,路演'),
  (5, '英语竞赛案例分析小队招视频剪辑支持', '队伍已满员但仍希望找一位外部协作同学帮助视频剪辑和材料润色，适合想积累英语表达类竞赛经验的同学。', 5, 5, 5, 91, '正常', '2026-06-16 17:45', '外语,视频剪辑,材料润色'),
  (6, '统计建模队招 Python 可视化队友', '我们准备参加统计建模大赛，方向是城市消费数据与公共服务评价。已有数据清洗方案，希望补充一位会 Python 可视化或统计分析的同学。', 1, 6, 1, 142, '正常', '2026-06-18 16:40', '统计建模,Python,可视化,招募中'),
  (7, 'ICPC 训练队招算法复盘队友', '队伍每周做算法专题训练，准备 ICPC 程序设计竞赛。希望找到能稳定刷题、整理题解、一起复盘的队友。', 2, 7, 2, 267, '正常', '2026-06-19 09:30', 'ICPC,算法,题解,招募中'),
  (8, '挑战杯创业队招财务测算和路演同学', '项目关注社区助老服务平台，已有访谈提纲和商业模式初稿。需要市场调研、财务测算、路演表达方向队友。', 4, 8, 3, 198, '正常', '2026-06-20 09:00', '挑战杯,财务测算,路演,调研'),
  (9, '智能车队招控制算法和传感器调试队友', '智能车传感队准备视觉识别与路径控制方向，目前已有基础传感器测试记录，缺会 C 语言或控制算法的同学。', 3, 9, 4, 156, '正常', '2026-06-20 13:45', '智能车,C语言,控制算法,传感器'),
  (10, '英语演讲队招资料检索和视频支持', '我们围绕文化传播主题准备英语演讲材料，需要能做英文资料检索、演讲稿润色或视频剪辑的同学加入。', 5, 10, 5, 119, '正常', '2026-06-21 11:00', '英语演讲,资料检索,视频剪辑,招募中')
ON DUPLICATE KEY UPDATE
  `title` = VALUES(`title`),
  `body` = VALUES(`body`),
  `author_id` = VALUES(`author_id`),
  `team_id` = VALUES(`team_id`),
  `category_id` = VALUES(`category_id`),
  `views` = VALUES(`views`),
  `status` = VALUES(`status`),
  `created_at` = VALUES(`created_at`),
  `tags` = VALUES(`tags`);

INSERT INTO `team_applications`
  (`id`, `team_id`, `user_id`, `reason`, `status`, `submitted_at`, `reviewed_at`)
VALUES
  (1, 1, 4, '我可以负责论文结构和结果解释，也能参与赛前训练。', '待审核', '2026-06-22 10:05', ''),
  (2, 2, 5, '我能做页面文案、英文材料和部分交互测试，希望参与项目展示。', '待审核', '2026-06-22 15:20', ''),
  (3, 4, 1, '我可以提供数据分析和用户调研问卷处理支持。', '已通过', '2026-06-19 08:40', '2026-06-19 11:30'),
  (4, 3, 2, '我偏软件开发，可以帮忙做可视化看板。', '已拒绝', '2026-06-18 13:25', '2026-06-18 20:00')
ON DUPLICATE KEY UPDATE
  `team_id` = VALUES(`team_id`),
  `user_id` = VALUES(`user_id`),
  `reason` = VALUES(`reason`),
  `status` = VALUES(`status`),
  `submitted_at` = VALUES(`submitted_at`),
  `reviewed_at` = VALUES(`reviewed_at`);

INSERT INTO `announcements`
  (`id`, `title`, `body`, `published_at`)
VALUES
  (1, '平台试运行公告', '本平台用于课程设计演示，已开放招募帖浏览、搜索、申请与后台统计功能。', '2026-06-18 08:00'),
  (2, '竞赛方向维护说明', '管理员可维护数学建模、程序设计、创新创业、电子设计、外语与文科等分类。', '2026-06-19 09:20'),
  (3, '答辩演示提示', '演示账号密码均为 123456。请不要在正式环境运行演示数据脚本。', '2026-06-22 12:00')
ON DUPLICATE KEY UPDATE
  `title` = VALUES(`title`),
  `body` = VALUES(`body`),
  `published_at` = VALUES(`published_at`);

INSERT INTO `notifications`
  (`id`, `user_id`, `type`, `title`, `body`, `read_at`, `created_at`)
VALUES
  (1, 1, 'application', '新的入队申请', '赵敏申请加入东湖数模冲刺队，请及时审核。', '', '2026-06-22 10:05'),
  (2, 2, 'application', '新的入队申请', '王悦申请加入云端软件工坊，请及时审核。', '', '2026-06-22 15:20'),
  (3, 4, 'review', '申请已通过', '你申请加入启航商业计划队的请求已通过。', '2026-06-19 12:00', '2026-06-19 11:30'),
  (4, 2, 'review', '申请已拒绝', '你申请加入智造传感小组的请求已被拒绝，可继续寻找其他队伍。', '', '2026-06-18 20:00')
ON DUPLICATE KEY UPDATE
  `user_id` = VALUES(`user_id`),
  `type` = VALUES(`type`),
  `title` = VALUES(`title`),
  `body` = VALUES(`body`),
  `read_at` = VALUES(`read_at`),
  `created_at` = VALUES(`created_at`);

COMMIT;
