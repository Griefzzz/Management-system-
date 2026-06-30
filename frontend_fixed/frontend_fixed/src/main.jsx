import React from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bell,
  Check,
  ChevronRight,
  ClipboardList,
  FileText,
  Gauge,
  ImagePlus,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquarePlus,
  Pencil,
  Search,
  ShieldCheck,
  Sparkles,
  Save,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X
} from 'lucide-react'
import './styles.css'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'
const ADMIN_PASSWORD = '123'
const GRADE_OPTIONS = ['2021级', '2022级', '2023级', '2024级', '2025级', '2026级', '研究生', '教师']

const fallback = {
  users: [
    {
      id: 1,
      username: 'linyu',
      role: 'USER',
      name: '林雨',
      school: '东湖大学',
      grade: '2023级',
      major: '信息管理与信息系统',
      contact: 'linyu@example.com',
      bio: '做过校级数据分析项目，偏好结构清晰的团队协作。',
      skills: 'Python、Excel、SQL、论文排版、数据可视化',
      recruitNote: '想找数学建模队友，希望队友能稳定沟通，最好有人擅长建模或论文。',
      skillTags: ['Python', 'SQL', '论文'],
      interests: ['数学建模', '创新创业'],
      enabled: true
    },
    {
      id: 2,
      username: 'chenhao',
      role: 'USER',
      name: '陈浩',
      school: '东湖大学',
      grade: '2022级',
      major: '软件工程',
      contact: 'chenhao@example.com',
      bio: '算法和后端开发经验较多，能承担工程实现。',
      skills: 'Java、Spring Boot、算法、MySQL、React',
      recruitNote: '正在招募程序设计/软件创新方向队友，缺一位会前端展示的同学。',
      skillTags: ['Java', '算法', 'React'],
      interests: ['程序设计'],
      enabled: true
    },
    {
      id: 3,
      username: 'tangxi',
      role: 'USER',
      name: '唐溪',
      school: '南城理工大学',
      grade: '2024级',
      major: '电子信息工程',
      contact: 'tangxi@example.com',
      bio: '喜欢硬件和嵌入式，能做传感器调试。',
      skills: 'Arduino、STM32、PCB、C语言',
      recruitNote: '希望加入电子设计队伍，能承担硬件搭建和测试记录。',
      skillTags: ['STM32', '硬件', 'C语言'],
      interests: ['电子设计'],
      enabled: true
    },
    {
      id: 4,
      username: 'zhaomin',
      role: 'USER',
      name: '赵敏',
      school: '江北财经学院',
      grade: '2023级',
      major: '工商管理',
      contact: 'zhaomin@example.com',
      bio: '擅长商业模式分析和路演 PPT。',
      skills: '商业计划书、市场调研、PPT、路演',
      recruitNote: '寻找创新创业项目队伍，最好产品方向明确。',
      skillTags: ['市场调研', 'PPT', '路演'],
      interests: ['创新创业'],
      enabled: true
    },
    {
      id: 5,
      username: 'wangyue',
      role: 'USER',
      name: '王悦',
      school: '东湖大学',
      grade: '2024级',
      major: '英语',
      contact: 'wangyue@example.com',
      bio: '英语表达和资料检索能力较好。',
      skills: '英语写作、翻译、演讲、资料检索',
      recruitNote: '可加入外语类或创新创业路演队伍，负责英文材料。',
      skillTags: ['英语写作', '演讲', '资料检索'],
      interests: ['外语与文科', '创新创业'],
      enabled: true
    },
    {
      id: 6,
      username: 'admin',
      role: 'ADMIN',
      name: '系统管理员',
      school: '平台管理中心',
      grade: '教师',
      major: '管理信息系统',
      contact: 'admin@example.com',
      bio: '负责平台数据、帖子、用户与队伍维护。',
      skills: '系统管理、数据统计、内容审核',
      recruitNote: '维护竞赛组队平台秩序。',
      skillTags: ['管理', '统计', '审核'],
      interests: ['数学建模', '程序设计', '创新创业'],
      enabled: true
    }
  ],
  categories: [
    { id: 1, name: '数学建模', description: '适合建模、编程、论文写作协同的竞赛方向。', color: '#2563eb' },
    { id: 2, name: '程序设计', description: '算法、工程开发、软件创新相关竞赛。', color: '#16a34a' },
    { id: 3, name: '创新创业', description: '商业计划、产品设计、路演展示与市场分析。', color: '#f59e0b' },
    { id: 4, name: '电子设计', description: '硬件调试、嵌入式、传感器与工程实现。', color: '#dc2626' },
    { id: 5, name: '外语与文科', description: '外语、传播、调研、案例分析与文科竞赛。', color: '#7c3aed' }
  ],
  teams: [
    {
      id: 1,
      name: '东湖数模冲刺队',
      leaderId: 1,
      categoryId: 1,
      school: '东湖大学',
      competition: '全国大学生数学建模竞赛',
      teacher: '周老师',
      description: '队伍已完成往年赛题训练，准备围绕优化模型和数据分析方向冲刺。',
      requirements: '缺一位擅长建模推导或论文写作的同学，能接受赛前集中训练。',
      maxMembers: 3,
      status: '招募中',
      views: 186,
      createdAt: '2026-06-12 10:20'
    },
    {
      id: 2,
      name: '云端软件工坊',
      leaderId: 2,
      categoryId: 2,
      school: '东湖大学',
      competition: '中国大学生计算机设计大赛',
      teacher: '刘老师',
      description: '计划开发面向校园服务的数据管理类应用，已有后端和产品方案。',
      requirements: '招募前端同学，熟悉 React 或有界面设计经验优先。',
      maxMembers: 4,
      status: '招募中',
      views: 223,
      createdAt: '2026-06-15 15:40'
    },
    {
      id: 3,
      name: '智造传感小组',
      leaderId: 3,
      categoryId: 4,
      school: '南城理工大学',
      competition: '全国大学生电子设计竞赛',
      teacher: '黄老师',
      description: '项目方向为低功耗环境监测终端，已有硬件方案草图。',
      requirements: '需要一名会嵌入式 C 或数据可视化的队友。',
      maxMembers: 4,
      status: '招募中',
      views: 121,
      createdAt: '2026-06-16 09:15'
    },
    {
      id: 4,
      name: '启航商业计划队',
      leaderId: 4,
      categoryId: 3,
      school: '江北财经学院',
      competition: '互联网+大学生创新创业大赛',
      teacher: '孙老师',
      description: '围绕校园二手循环平台打磨商业计划和路演材料。',
      requirements: '欢迎会市场调研、财务测算、视觉设计的同学加入。',
      maxMembers: 6,
      status: '招募中',
      views: 174,
      createdAt: '2026-06-17 20:10'
    },
    {
      id: 5,
      name: '跨文化表达小队',
      leaderId: 5,
      categoryId: 5,
      school: '东湖大学',
      competition: '全国大学生英语竞赛',
      teacher: '李老师',
      description: '准备英语演讲与案例分析方向，重视材料打磨和表达训练。',
      requirements: '希望找到擅长案例分析或视频剪辑的同学。',
      maxMembers: 3,
      status: '已满员',
      views: 88,
      createdAt: '2026-06-10 18:30'
    },
    {
      id: 6,
      name: '数据洞察数模队',
      leaderId: 1,
      categoryId: 1,
      school: '东湖大学',
      competition: '全国大学生统计建模大赛',
      teacher: '郑老师',
      description: '围绕城市消费数据和公共服务评价建立分析模型，已有数据清洗方案。',
      requirements: '招募熟悉统计分析、Python 可视化或论文写作的同学。',
      maxMembers: 3,
      status: '招募中',
      views: 142,
      createdAt: '2026-06-18 16:20'
    },
    {
      id: 7,
      name: '算法攻坚训练队',
      leaderId: 2,
      categoryId: 2,
      school: '东湖大学',
      competition: 'ICPC 程序设计竞赛',
      teacher: '何老师',
      description: '队伍每周进行算法专题训练，重点准备图论、动态规划和模拟题。',
      requirements: '希望补充一位能稳定刷题、记录题解并参与赛后复盘的队友。',
      maxMembers: 3,
      status: '招募中',
      views: 267,
      createdAt: '2026-06-19 09:10'
    },
    {
      id: 8,
      name: '星火创业实践队',
      leaderId: 4,
      categoryId: 3,
      school: '江北财经学院',
      competition: '挑战杯大学生创业计划竞赛',
      teacher: '马老师',
      description: '项目关注社区助老服务平台，已完成初步商业模式和访谈提纲。',
      requirements: '需要市场调研、财务测算、路演表达方向的队友共同完善材料。',
      maxMembers: 6,
      status: '招募中',
      views: 198,
      createdAt: '2026-06-20 08:45'
    },
    {
      id: 9,
      name: '智能车传感队',
      leaderId: 3,
      categoryId: 4,
      school: '南城理工大学',
      competition: '全国大学生智能汽车竞赛',
      teacher: '邱老师',
      description: '准备智能车视觉识别与路径控制方向，已有基础传感器测试记录。',
      requirements: '招募会 C 语言、传感器调试或控制算法的同学。',
      maxMembers: 5,
      status: '招募中',
      views: 156,
      createdAt: '2026-06-20 13:25'
    },
    {
      id: 10,
      name: '英语演讲共创队',
      leaderId: 5,
      categoryId: 5,
      school: '东湖大学',
      competition: '外研社国才杯英语演讲大赛',
      teacher: '沈老师',
      description: '团队准备围绕文化传播主题打磨演讲稿和问答材料。',
      requirements: '欢迎擅长资料检索、英文写作、视频剪辑的同学加入。',
      maxMembers: 4,
      status: '招募中',
      views: 119,
      createdAt: '2026-06-21 10:40'
    },
    {
      id: 11,
      name: '城市治理建模队',
      leaderId: 1,
      categoryId: 1,
      school: '东湖大学',
      competition: '美国大学生数学建模竞赛',
      teacher: '周老师',
      description: '计划研究城市交通韧性评价，已整理近三年公开数据源。',
      requirements: '需要一位能做模型假设、英文摘要或图表表达的队友。',
      maxMembers: 3,
      status: '招募中',
      views: 231,
      createdAt: '2026-06-21 15:05'
    },
    {
      id: 12,
      name: '低代码校园服务队',
      leaderId: 2,
      categoryId: 2,
      school: '东湖大学',
      competition: '中国软件杯大学生软件设计大赛',
      teacher: '刘老师',
      description: '项目方向为校园事务低代码配置平台，已有需求文档和数据库草图。',
      requirements: '招募前端交互、测试文档或产品原型方向队友。',
      maxMembers: 5,
      status: '招募中',
      views: 306,
      createdAt: '2026-06-22 09:35'
    },
    {
      id: 13,
      name: '绿色能源商业队',
      leaderId: 4,
      categoryId: 3,
      school: '江北财经学院',
      competition: '全国大学生节能减排社会实践与科技竞赛',
      teacher: '孙老师',
      description: '围绕校园节能数据监测和低碳积分机制设计商业化方案。',
      requirements: '需要会调研问卷、成本测算或展示设计的同学。',
      maxMembers: 5,
      status: '招募中',
      views: 164,
      createdAt: '2026-06-22 14:15'
    },
    {
      id: 14,
      name: '物联网终端实验队',
      leaderId: 3,
      categoryId: 4,
      school: '南城理工大学',
      competition: '全国大学生物联网设计竞赛',
      teacher: '黄老师',
      description: '准备做宿舍安全监测终端，已完成传感器选型和接口梳理。',
      requirements: '招募熟悉嵌入式开发、前端看板或测试记录的队友。',
      maxMembers: 4,
      status: '招募中',
      views: 143,
      createdAt: '2026-06-22 19:00'
    },
    {
      id: 15,
      name: '新媒体传播案例队',
      leaderId: 5,
      categoryId: 5,
      school: '东湖大学',
      competition: '全国大学生广告艺术大赛',
      teacher: '李老师',
      description: '围绕地方文旅品牌做整合传播方案，已有选题和资料库。',
      requirements: '需要文案策划、视觉排版、短视频脚本方向的同学。',
      maxMembers: 5,
      status: '招募中',
      views: 177,
      createdAt: '2026-06-23 08:50'
    },
    {
      id: 16,
      name: '金融风控建模队',
      leaderId: 1,
      categoryId: 1,
      school: '东湖大学',
      competition: '全国大学生金融科技创新竞赛',
      teacher: '郑老师',
      description: '计划构建小微企业信用评分模型，已有样例数据和指标体系。',
      requirements: '招募熟悉统计建模、机器学习或论文表达的同学。',
      maxMembers: 3,
      status: '招募中',
      views: 209,
      createdAt: '2026-06-23 11:30'
    },
    {
      id: 17,
      name: '开源工具开发队',
      leaderId: 2,
      categoryId: 2,
      school: '东湖大学',
      competition: '蓝桥杯软件赛',
      teacher: '何老师',
      description: '准备开发一套面向课程作业管理的轻量工具，重视工程规范和展示效果。',
      requirements: '欢迎 Java、React、接口测试或部署经验的同学加入。',
      maxMembers: 4,
      status: '招募中',
      views: 188,
      createdAt: '2026-06-23 16:45'
    },
    {
      id: 18,
      name: '公益项目路演队',
      leaderId: 4,
      categoryId: 3,
      school: '江北财经学院',
      competition: '中国国际大学生创新大赛',
      teacher: '马老师',
      description: '项目关注校园公益服务数字化，已有用户访谈和初版路演结构。',
      requirements: '招募会 PPT 设计、财务预测、问卷分析的同学。',
      maxMembers: 6,
      status: '招募中',
      views: 132,
      createdAt: '2026-06-24 09:05'
    },
    {
      id: 19,
      name: 'PCB快速验证队',
      leaderId: 3,
      categoryId: 4,
      school: '南城理工大学',
      competition: '电子设计竞赛校赛',
      teacher: '邱老师',
      description: '围绕便携式测量模块开展原型验证，已有电路方案和采购清单。',
      requirements: '需要会 PCB 绘制、焊接调试或实验报告整理的队友。',
      maxMembers: 4,
      status: '招募中',
      views: 97,
      createdAt: '2026-06-24 13:35'
    },
    {
      id: 20,
      name: '双语案例研究队',
      leaderId: 5,
      categoryId: 5,
      school: '东湖大学',
      competition: '商务英语实践大赛',
      teacher: '沈老师',
      description: '准备分析跨境电商案例，已确定研究对象和展示框架。',
      requirements: '需要英文材料整理、案例分析、演示设计方向的队友。',
      maxMembers: 4,
      status: '招募中',
      views: 113,
      createdAt: '2026-06-24 18:20'
    }
  ],
  members: [
    { id: 1, teamId: 1, userId: 1, teamRole: '队长', joinedAt: '2026-06-12 10:20' },
    { id: 2, teamId: 1, userId: 5, teamRole: '成员', joinedAt: '2026-06-13 13:10' },
    { id: 3, teamId: 2, userId: 2, teamRole: '队长', joinedAt: '2026-06-15 15:40' },
    { id: 4, teamId: 2, userId: 1, teamRole: '成员', joinedAt: '2026-06-15 21:00' },
    { id: 5, teamId: 3, userId: 3, teamRole: '队长', joinedAt: '2026-06-16 09:15' },
    { id: 6, teamId: 4, userId: 4, teamRole: '队长', joinedAt: '2026-06-17 20:10' },
    { id: 7, teamId: 4, userId: 5, teamRole: '成员', joinedAt: '2026-06-18 11:05' },
    { id: 8, teamId: 5, userId: 5, teamRole: '队长', joinedAt: '2026-06-10 18:30' },
    { id: 9, teamId: 5, userId: 4, teamRole: '成员', joinedAt: '2026-06-11 16:25' },
    { id: 10, teamId: 6, userId: 1, teamRole: '队长', joinedAt: '2026-06-18 16:20' },
    { id: 11, teamId: 6, userId: 2, teamRole: '成员', joinedAt: '2026-06-18 19:40' },
    { id: 12, teamId: 7, userId: 2, teamRole: '队长', joinedAt: '2026-06-19 09:10' },
    { id: 13, teamId: 7, userId: 1, teamRole: '成员', joinedAt: '2026-06-19 18:25' },
    { id: 14, teamId: 8, userId: 4, teamRole: '队长', joinedAt: '2026-06-20 08:45' },
    { id: 15, teamId: 8, userId: 5, teamRole: '成员', joinedAt: '2026-06-20 12:30' },
    { id: 16, teamId: 9, userId: 3, teamRole: '队长', joinedAt: '2026-06-20 13:25' },
    { id: 17, teamId: 9, userId: 2, teamRole: '成员', joinedAt: '2026-06-20 19:00' },
    { id: 18, teamId: 10, userId: 5, teamRole: '队长', joinedAt: '2026-06-21 10:40' },
    { id: 19, teamId: 11, userId: 1, teamRole: '队长', joinedAt: '2026-06-21 15:05' },
    { id: 20, teamId: 12, userId: 2, teamRole: '队长', joinedAt: '2026-06-22 09:35' },
    { id: 21, teamId: 12, userId: 5, teamRole: '成员', joinedAt: '2026-06-22 13:20' },
    { id: 22, teamId: 13, userId: 4, teamRole: '队长', joinedAt: '2026-06-22 14:15' },
    { id: 23, teamId: 14, userId: 3, teamRole: '队长', joinedAt: '2026-06-22 19:00' },
    { id: 24, teamId: 14, userId: 1, teamRole: '成员', joinedAt: '2026-06-23 08:10' },
    { id: 25, teamId: 15, userId: 5, teamRole: '队长', joinedAt: '2026-06-23 08:50' },
    { id: 26, teamId: 15, userId: 4, teamRole: '成员', joinedAt: '2026-06-23 10:30' },
    { id: 27, teamId: 16, userId: 1, teamRole: '队长', joinedAt: '2026-06-23 11:30' },
    { id: 28, teamId: 17, userId: 2, teamRole: '队长', joinedAt: '2026-06-23 16:45' },
    { id: 29, teamId: 17, userId: 3, teamRole: '成员', joinedAt: '2026-06-24 08:15' },
    { id: 30, teamId: 18, userId: 4, teamRole: '队长', joinedAt: '2026-06-24 09:05' },
    { id: 31, teamId: 19, userId: 3, teamRole: '队长', joinedAt: '2026-06-24 13:35' },
    { id: 32, teamId: 20, userId: 5, teamRole: '队长', joinedAt: '2026-06-24 18:20' }
  ],
  posts: [
    {
      id: 1,
      title: '全国数模队伍缺一名建模/论文队友',
      body: '我们准备参加全国大学生数学建模竞赛，已有 Python 数据处理和论文框架经验。希望招募一位能做模型推导、优化算法或论文表达的同学，赛前每周训练两次。',
      authorId: 1,
      teamId: 1,
      categoryId: 1,
      views: 315,
      status: '正常',
      createdAt: '2026-06-18 09:30',
      tags: ['数学建模', 'Python', '论文', '招募中']
    },
    {
      id: 2,
      title: '计算机设计大赛招 React 前端同学',
      body: '队伍正在做校园竞赛组队平台，后端 Spring Boot 已有基础方案。现在最缺一位能把页面做得清晰、好看、可答辩展示的前端队友。',
      authorId: 2,
      teamId: 2,
      categoryId: 2,
      views: 402,
      status: '正常',
      createdAt: '2026-06-19 14:50',
      tags: ['程序设计', 'React', 'Spring Boot', '前端']
    },
    {
      id: 3,
      title: '电子设计队招嵌入式或可视化方向队友',
      body: '我们的方向是环境监测终端，目前硬件选型基本完成。需要一位能做嵌入式 C、数据展示或测试文档的同学一起推进。',
      authorId: 3,
      teamId: 3,
      categoryId: 4,
      views: 176,
      status: '正常',
      createdAt: '2026-06-20 11:15',
      tags: ['电子设计', 'STM32', '数据可视化']
    },
    {
      id: 4,
      title: '互联网+ 项目招市场调研和视觉设计同学',
      body: '项目方向是校园二手循环平台，已有商业模式草案。希望找到能做问卷分析、竞品调研、PPT 设计或路演表达的队友。',
      authorId: 4,
      teamId: 4,
      categoryId: 3,
      views: 238,
      status: '正常',
      createdAt: '2026-06-21 19:25',
      tags: ['创新创业', '市场调研', 'PPT', '路演']
    },
    {
      id: 5,
      title: '英语竞赛案例分析小队招视频剪辑支持',
      body: '队伍已满员但仍希望找一位外部协作同学帮助视频剪辑和材料润色，适合想积累英语表达类竞赛经验的同学。',
      authorId: 5,
      teamId: 5,
      categoryId: 5,
      views: 91,
      status: '正常',
      createdAt: '2026-06-16 17:45',
      tags: ['外语', '视频剪辑', '材料润色']
    },
    {
      id: 6,
      title: '统计建模队招 Python 可视化队友',
      body: '我们准备参加统计建模大赛，方向是城市消费数据与公共服务评价。已有数据清洗方案，希望补充一位会 Python 可视化或统计分析的同学。',
      authorId: 1,
      teamId: 6,
      categoryId: 1,
      views: 142,
      status: '正常',
      createdAt: '2026-06-18 16:40',
      tags: ['统计建模', 'Python', '可视化', '招募中']
    },
    {
      id: 7,
      title: 'ICPC 训练队招算法复盘队友',
      body: '队伍每周做算法专题训练，准备 ICPC 程序设计竞赛。希望找到能稳定刷题、整理题解、一起复盘的队友。',
      authorId: 2,
      teamId: 7,
      categoryId: 2,
      views: 267,
      status: '正常',
      createdAt: '2026-06-19 09:30',
      tags: ['ICPC', '算法', '题解', '招募中']
    },
    {
      id: 8,
      title: '挑战杯创业队招财务测算和路演同学',
      body: '项目关注社区助老服务平台，已有访谈提纲和商业模式初稿。需要市场调研、财务测算、路演表达方向队友。',
      authorId: 4,
      teamId: 8,
      categoryId: 3,
      views: 198,
      status: '正常',
      createdAt: '2026-06-20 09:00',
      tags: ['挑战杯', '财务测算', '路演', '调研']
    },
    {
      id: 9,
      title: '智能车队招控制算法和传感器调试队友',
      body: '智能车传感队准备视觉识别与路径控制方向，目前已有基础传感器测试记录，缺会 C 语言或控制算法的同学。',
      authorId: 3,
      teamId: 9,
      categoryId: 4,
      views: 156,
      status: '正常',
      createdAt: '2026-06-20 13:45',
      tags: ['智能车', 'C语言', '控制算法', '传感器']
    },
    {
      id: 10,
      title: '英语演讲队招资料检索和视频支持',
      body: '我们围绕文化传播主题准备英语演讲材料，需要能做英文资料检索、演讲稿润色或视频剪辑的同学加入。',
      authorId: 5,
      teamId: 10,
      categoryId: 5,
      views: 119,
      status: '正常',
      createdAt: '2026-06-21 11:00',
      tags: ['英语演讲', '资料检索', '视频剪辑', '招募中']
    },
    {
      id: 11,
      title: '美赛队伍招英文摘要和图表表达队友',
      body: '城市治理建模队计划研究交通韧性评价，已有公开数据源。希望补充一位能处理英文摘要、模型假设或图表表达的队友。',
      authorId: 1,
      teamId: 11,
      categoryId: 1,
      views: 231,
      status: '正常',
      createdAt: '2026-06-21 15:30',
      tags: ['美赛', '英文写作', '图表', '建模']
    },
    {
      id: 12,
      title: '软件杯项目招产品原型和测试文档同学',
      body: '低代码校园服务队已有需求文档和数据库草图，正在推进原型设计与接口联调，欢迎前端交互或测试文档方向同学加入。',
      authorId: 2,
      teamId: 12,
      categoryId: 2,
      views: 306,
      status: '正常',
      createdAt: '2026-06-22 09:55',
      tags: ['软件杯', '低代码', '产品原型', '测试']
    },
    {
      id: 13,
      title: '节能减排项目招问卷和展示设计队友',
      body: '绿色能源商业队围绕校园节能数据监测设计低碳积分机制，需要会问卷分析、成本测算或展示设计的队友。',
      authorId: 4,
      teamId: 13,
      categoryId: 3,
      views: 164,
      status: '正常',
      createdAt: '2026-06-22 14:40',
      tags: ['节能减排', '问卷', '成本测算', '展示设计']
    },
    {
      id: 14,
      title: '物联网设计队招嵌入式和前端看板队友',
      body: '我们准备做宿舍安全监测终端，已完成传感器选型和接口梳理，缺嵌入式开发、前端看板或测试记录方向队友。',
      authorId: 3,
      teamId: 14,
      categoryId: 4,
      views: 143,
      status: '正常',
      createdAt: '2026-06-22 19:20',
      tags: ['物联网', '嵌入式', '前端看板', '测试']
    },
    {
      id: 15,
      title: '广告艺术大赛招文案策划和短视频脚本同学',
      body: '新媒体传播案例队围绕地方文旅品牌做整合传播方案，需要文案策划、视觉排版、短视频脚本方向队友。',
      authorId: 5,
      teamId: 15,
      categoryId: 5,
      views: 177,
      status: '正常',
      createdAt: '2026-06-23 09:10',
      tags: ['广告艺术', '文案', '短视频', '视觉排版']
    },
    {
      id: 16,
      title: '金融科技建模队招机器学习队友',
      body: '金融风控建模队准备构建小微企业信用评分模型，已有样例数据和指标体系，欢迎会统计建模或机器学习的同学加入。',
      authorId: 1,
      teamId: 16,
      categoryId: 1,
      views: 209,
      status: '正常',
      createdAt: '2026-06-23 11:55',
      tags: ['金融科技', '机器学习', '风控', '建模']
    },
    {
      id: 17,
      title: '蓝桥杯项目招接口测试和部署同学',
      body: '开源工具开发队准备做课程作业管理工具，已有后端基础，希望补充 React、接口测试或部署经验的队友。',
      authorId: 2,
      teamId: 17,
      categoryId: 2,
      views: 188,
      status: '正常',
      createdAt: '2026-06-23 17:05',
      tags: ['蓝桥杯', 'React', '接口测试', '部署']
    },
    {
      id: 18,
      title: '公益项目路演队招 PPT 和财务预测队友',
      body: '项目关注校园公益服务数字化，已有用户访谈和路演结构，缺 PPT 设计、财务预测、问卷分析方向同学。',
      authorId: 4,
      teamId: 18,
      categoryId: 3,
      views: 132,
      status: '正常',
      createdAt: '2026-06-24 09:25',
      tags: ['公益项目', 'PPT', '财务预测', '问卷分析']
    },
    {
      id: 19,
      title: '电子校赛队招 PCB 绘制和焊接调试队友',
      body: 'PCB快速验证队围绕便携式测量模块开展原型验证，已有电路方案和采购清单，欢迎会 PCB 或实验报告整理的同学加入。',
      authorId: 3,
      teamId: 19,
      categoryId: 4,
      views: 97,
      status: '正常',
      createdAt: '2026-06-24 13:55',
      tags: ['PCB', '焊接调试', '电子校赛', '实验报告']
    },
    {
      id: 20,
      title: '商务英语案例队招英文材料和演示设计同学',
      body: '双语案例研究队准备分析跨境电商案例，已确定研究对象和展示框架，需要英文材料整理、案例分析、演示设计方向队友。',
      authorId: 5,
      teamId: 20,
      categoryId: 5,
      views: 113,
      status: '正常',
      createdAt: '2026-06-24 18:40',
      tags: ['商务英语', '案例分析', '演示设计', '跨境电商']
    }
  ],
  applications: [
    { id: 1, teamId: 1, userId: 4, reason: '我可以负责论文结构和结果解释，也能参与赛前训练。', status: '待审核', submittedAt: '2026-06-22 10:05', reviewedAt: '' },
    { id: 2, teamId: 2, userId: 5, reason: '我能做页面文案、英文材料和部分交互测试，希望参与项目展示。', status: '待审核', submittedAt: '2026-06-22 15:20', reviewedAt: '' },
    { id: 3, teamId: 4, userId: 1, reason: '我可以提供数据分析和用户调研问卷处理支持。', status: '已通过', submittedAt: '2026-06-19 08:40', reviewedAt: '2026-06-19 11:30' },
    { id: 4, teamId: 3, userId: 2, reason: '我偏软件开发，可以帮忙做可视化看板。', status: '已拒绝', submittedAt: '2026-06-18 13:25', reviewedAt: '2026-06-18 20:00' }
  ],
  announcements: [
    { id: 1, title: '平台试运行公告', body: '本平台用于课程设计演示，已开放招募帖浏览、搜索、申请与后台统计功能。', publishedAt: '2026-06-18 08:00' },
    { id: 2, title: '竞赛方向维护说明', body: '管理员可维护数学建模、程序设计、创新创业、电子设计、外语与文科等分类。', publishedAt: '2026-06-19 09:20' }
  ],
  stats: {
    userCount: 6,
    teamCount: 20,
    postCount: 20,
    applicationCount: 4,
    pendingApplicationCount: 2,
    categoryTeamCounts: {
      数学建模: 4,
      程序设计: 4,
      创新创业: 4,
      电子设计: 4,
      外语与文科: 4
    }
  },
  recommendations: [
    { teamId: 1, postId: 1, score: 89, reasons: ['竞赛方向一致', '同校沟通便利', '匹配技能：Python', '匹配技能：论文', '队伍正在招募'] },
    { teamId: 2, postId: 2, score: 42, reasons: ['同校沟通便利', '队伍正在招募'] },
    { teamId: 4, postId: 4, score: 35, reasons: ['竞赛方向一致', '队伍正在招募'] }
  ]
}

function App() {
  const [data, setData] = React.useState(fallback)
  const [source, setSource] = React.useState('演示数据')
  const [view, setView] = React.useState('hall')
  const [query, setQuery] = React.useState('')
  const [categoryId, setCategoryId] = React.useState('all')
  const [selectedPostId, setSelectedPostId] = React.useState(2)
  const [hallSort, setHallSort] = React.useState('new')
  const [currentUserId, setCurrentUserId] = React.useState(1)
  const [authMode, setAuthMode] = React.useState('login')
  const [notice, setNotice] = React.useState('')
  const [noticeLeaving, setNoticeLeaving] = React.useState(false)
  const [adminUnlocked, setAdminUnlocked] = React.useState(false)
  const [adminPasswordOpen, setAdminPasswordOpen] = React.useState(false)
  const [adminPassword, setAdminPassword] = React.useState('')
  const [adminPasswordError, setAdminPasswordError] = React.useState('')
  const [loginForm, setLoginForm] = React.useState({ username: 'linyu', password: '123456' })
  const [registerForm, setRegisterForm] = React.useState({ username: '', password: '', name: '', school: '', grade: '2024级' })
  const [composeOpen, setComposeOpen] = React.useState(false)
  const [applyOpen, setApplyOpen] = React.useState(false)
  const [applyTeamId, setApplyTeamId] = React.useState(null)
  const [detailTeamId, setDetailTeamId] = React.useState(null)
  const [announcementOpen, setAnnouncementOpen] = React.useState(false)
  const [editingAnnouncementId, setEditingAnnouncementId] = React.useState(null)
  const [announcementForm, setAnnouncementForm] = React.useState({
    title: '组队平台使用提醒',
    body: '请各位同学完善个人资料后再提交入队申请，队长可在队伍空间中审核申请。'
  })
  const [draftPost, setDraftPost] = React.useState({
    title: '全国数模队伍补充招募论文队友',
    body: '队伍正在准备全国大学生数学建模竞赛，希望补充一名能够参与模型分析、论文表达和赛前训练的同学。',
    categoryId: 1,
    teamId: 1,
    tagsText: 'Python、论文、建模'
  })
  const [draftApplication, setDraftApplication] = React.useState('我对这个方向感兴趣，可以稳定参与讨论和任务推进。')

  const switchView = (nextView) => {
    if (nextView !== view) {
      setQuery('')
    }
    setView(nextView)
  }

  React.useEffect(() => {
    fetch(`${API_BASE}/bootstrap`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('backend unavailable')
        }
        return response.json()
      })
      .then((payload) => {
        setData(payload)
        setSource('后端接口')
      })
      .catch(() => setSource('演示数据'))
  }, [])

  React.useEffect(() => {
    if (!notice) {
      setNoticeLeaving(false)
      return undefined
    }

    setNoticeLeaving(false)
    const fadeTimer = window.setTimeout(() => setNoticeLeaving(true), 2000)
    const clearTimer = window.setTimeout(() => setNotice(''), 2300)

    return () => {
      window.clearTimeout(fadeTimer)
      window.clearTimeout(clearTimer)
    }
  }, [notice])

  const currentUser = userById(data, currentUserId)
  const filteredPosts = data.posts
    .filter((post) => categoryId === 'all' || post.categoryId === Number(categoryId))
    .filter((post) => searchPost(data, post, query))
    .sort((left, right) => right.views - left.views)
  const hallPosts = data.posts
    .filter((post) => searchPost(data, post, query))
    .sort((left, right) =>
      hallSort === 'hot' ? right.views - left.views : right.createdAt.localeCompare(left.createdAt)
    )
    .slice(0, 10)
  const selectedPost = filteredPosts.find((post) => post.id === selectedPostId) || filteredPosts[0] || null
  const selectedTeam = selectedPost ? teamById(data, selectedPost.teamId) : null
  const applyTargetTeam = applyTeamId ? data.teams.find((team) => team.id === applyTeamId) : selectedTeam
  const detailTeam = detailTeamId ? data.teams.find((team) => team.id === detailTeamId) : null
  const showSearch = view === 'hall' || view === 'posts'

  const upsertUser = (user) => {
    setData((old) => {
      const exists = old.users.some((item) => item.id === user.id)
      return {
        ...old,
        users: exists ? old.users.map((item) => (item.id === user.id ? { ...item, ...user } : item)) : [...old.users, user],
        stats: exists ? old.stats : { ...old.stats, userCount: old.stats.userCount + 1 }
      }
    })
  }

  const handleLogin = async () => {
    const loginPayload = { username: loginForm.username.trim(), password: loginForm.password.trim() }
    if (!loginPayload.username || !loginPayload.password) {
      setNotice('请输入用户名和密码')
      return
    }
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginPayload)
      })
      if (!response.ok) {
        setNotice('用户名或密码错误')
        return
      }
      const user = await response.json()
      upsertUser(user)
      setCurrentUserId(user.id)
      switchView('profile')
      setNotice(`已登录：${user.name}`)
    } catch {
      const user = data.users.find((item) => item.username === loginPayload.username)
      if (!user) {
        setNotice('未找到该账号')
        return
      }
      setCurrentUserId(user.id)
      switchView('profile')
      setSource('演示数据')
      setNotice(`已登录：${user.name}`)
    }
  }

  const handleRegister = async () => {
    const registerPayload = {
      username: registerForm.username.trim(),
      password: registerForm.password.trim(),
      name: registerForm.name.trim(),
      school: registerForm.school.trim(),
      grade: registerForm.grade.trim()
    }
    if (!registerPayload.username || !registerPayload.password || !registerPayload.name) {
      setNotice('请填写用户名、密码和姓名')
      return
    }
    if (data.users.some((user) => user.username === registerPayload.username)) {
      setNotice('用户名已存在')
      return
    }
    const localUser = {
      id: Math.max(...data.users.map((user) => user.id)) + 1,
      username: registerPayload.username,
      password: '',
      role: 'USER',
      name: registerPayload.name,
      school: registerPayload.school || '未填写学校',
      grade: registerPayload.grade || '2024级',
      major: '信息管理与信息系统',
      contact: '',
      bio: '正在完善个人资料。',
      skills: '待补充技能标签。',
      recruitNote: '希望找到目标一致、沟通积极的竞赛伙伴。',
      skillTags: ['沟通协作'],
      interests: ['创新创业'],
      enabled: true
    }
    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerPayload)
      })
      if (!response.ok) {
        throw new Error('register failed')
      }
      const user = await response.json()
      upsertUser(user)
      setCurrentUserId(user.id)
      switchView('profile')
      setNotice(`账号已创建：${user.name}`)
    } catch {
      upsertUser(localUser)
      setCurrentUserId(localUser.id)
      switchView('profile')
      setSource('演示数据')
      setNotice(`账号已创建：${localUser.name}`)
    }
  }

  const updateProfile = async (profile) => {
    const payload = {
      name: profile.name,
      school: profile.school,
      grade: profile.grade,
      major: profile.major,
      contact: profile.contact,
      bio: profile.bio,
      skills: profile.skills,
      recruitNote: profile.recruitNote,
      skillTags: splitTags(profile.skillTagsText),
      interests: splitTags(profile.interestsText),
      avatar: profile.avatar,
      avatarText: profile.avatarText || avatarLabel(profile)
    }
    const localUser = { ...currentUser, ...payload }
    upsertUser(localUser)
    setNotice('个人资料已保存')
    try {
      const response = await fetch(`${API_BASE}/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        const savedUser = await response.json()
        upsertUser(savedUser)
      }
    } catch {
      setSource('演示数据')
    }
  }

  const uploadAvatar = async (avatarBlob) => {
    const formData = new FormData()
    formData.append('file', avatarBlob, `avatar-${currentUser.id}.png`)
    const response = await fetch(`${API_BASE}/users/${currentUser.id}/avatar`, {
      method: 'POST',
      body: formData
    })
    if (!response.ok) {
      throw new Error('avatar upload failed')
    }
    const savedUser = await response.json()
    upsertUser(savedUser)
    setNotice('头像已上传')
    return savedUser.avatar
  }

  const openComposeModal = () => {
    const managedTeams = data.teams.filter((team) => team.leaderId === currentUserId)
    if (managedTeams.length > 0) {
      const targetTeam = managedTeams.find((team) => team.id === Number(draftPost.teamId)) || managedTeams[0]
      setDraftPost((old) => ({ ...old, teamId: targetTeam.id, categoryId: targetTeam.categoryId }))
    }
    setComposeOpen(true)
  }

  const openApplyModal = (teamId) => {
    const targetTeam = data.teams.find((team) => team.id === Number(teamId))
    if (!targetTeam) {
      setNotice('请先选择一个队伍')
      return
    }
    setApplyTeamId(targetTeam.id)
    setApplyOpen(true)
  }

  const openTeamDetail = (teamId) => {
    const targetTeam = data.teams.find((team) => team.id === Number(teamId))
    if (!targetTeam) {
      setNotice('未找到该队伍信息')
      return
    }
    setDetailTeamId(targetTeam.id)
  }

  const openAdminEntry = () => {
    if (adminUnlocked) {
      switchView('admin')
      return
    }
    setAdminPassword('')
    setAdminPasswordError('')
    setAdminPasswordOpen(true)
  }

  const enterAdmin = () => {
    if (adminPassword.trim() !== ADMIN_PASSWORD) {
      setAdminPasswordError('管理员密码错误，请重新输入。')
      return
    }
    setAdminUnlocked(true)
    setAdminPasswordOpen(false)
    setAdminPassword('')
    setAdminPasswordError('')
    switchView('admin')
  }

  const exitAdmin = () => {
    setAdminUnlocked(false)
    setAdminPassword('')
    setAdminPasswordError('')
    if (view === 'admin') {
      switchView('hall')
    }
  }

  const openAnnouncementModal = (announcement = null) => {
    if (announcement) {
      setEditingAnnouncementId(announcement.id)
      setAnnouncementForm({ title: announcement.title, body: announcement.body })
    } else {
      setEditingAnnouncementId(null)
      setAnnouncementForm({
        title: '组队平台使用提醒',
        body: '请各位同学完善个人资料后再提交入队申请，队长可在队伍空间中审核申请。'
      })
    }
    setAnnouncementOpen(true)
  }

  const saveAnnouncement = async () => {
    const editingId = editingAnnouncementId
    const payload = {
      title: announcementForm.title.trim(),
      body: announcementForm.body.trim()
    }
    if (!payload.title || !payload.body) {
      setNotice('请填写公告标题和内容')
      return
    }
    const localAnnouncement = {
      id: editingId || Math.max(0, ...data.announcements.map((announcement) => announcement.id)) + 1,
      ...payload,
      publishedAt: editingId
        ? data.announcements.find((announcement) => announcement.id === editingId)?.publishedAt || new Date().toISOString().slice(0, 16).replace('T', ' ')
        : new Date().toISOString().slice(0, 16).replace('T', ' ')
    }
    setData((old) => ({
      ...old,
      announcements: editingId
        ? old.announcements.map((announcement) => (announcement.id === editingId ? localAnnouncement : announcement))
        : [localAnnouncement, ...old.announcements]
    }))
    setAnnouncementOpen(false)
    setEditingAnnouncementId(null)
    setNotice(editingId ? '公告已更新' : '公告已发布')
    try {
      const response = await fetch(`${API_BASE}/announcements${editingId ? `/${editingId}` : ''}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        const savedAnnouncement = await response.json()
        setData((old) => ({
          ...old,
          announcements: editingId
            ? old.announcements.map((announcement) => (announcement.id === editingId ? savedAnnouncement : announcement))
            : old.announcements.map((announcement) => (announcement.id === localAnnouncement.id ? savedAnnouncement : announcement))
        }))
      }
    } catch {
      setSource('演示数据')
    }
  }

  const deleteAnnouncement = async (announcementId) => {
    setData((old) => ({ ...old, announcements: old.announcements.filter((announcement) => announcement.id !== announcementId) }))
    setNotice('公告已删除')
    try {
      await fetch(`${API_BASE}/announcements/${announcementId}`, { method: 'DELETE' })
    } catch {
      setSource('演示数据')
    }
  }

  const createPost = async () => {
    const targetTeam = data.teams.find((team) => team.id === Number(draftPost.teamId))
    if (!targetTeam || targetTeam.leaderId !== currentUserId) {
      setNotice('只能为自己管理的队伍发布招募令')
      return
    }
    const payload = {
      title: draftPost.title,
      body: draftPost.body,
      authorId: currentUserId,
      teamId: targetTeam.id,
      categoryId: Number(draftPost.categoryId),
      tags: uniqueTags([categoryName(data, Number(draftPost.categoryId)), '招募中', ...splitTags(draftPost.tagsText)])
    }
    const localPost = {
      id: Math.max(...data.posts.map((post) => post.id)) + 1,
      ...payload,
      views: 0,
      status: '正常',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    }
    setData((old) => ({ ...old, posts: [localPost, ...old.posts], stats: { ...old.stats, postCount: old.stats.postCount + 1 } }))
    setSelectedPostId(localPost.id)
    setCategoryId(String(payload.categoryId))
    setQuery('')
    setView('posts')
    setComposeOpen(false)
    setNotice('招募帖已发布')
    try {
      await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch {
      setSource('演示数据')
    }
  }

  const applyToTeam = async (teamId = selectedTeam?.id) => {
    const targetTeam = data.teams.find((team) => team.id === Number(teamId))
    if (!targetTeam) {
      setNotice('请先选择一个队伍')
      return false
    }
    const alreadyMember = data.members.some((member) => member.teamId === targetTeam.id && member.userId === currentUserId)
    const alreadyPending = data.applications.some(
      (application) => application.teamId === targetTeam.id && application.userId === currentUserId && application.status === '待审核'
    )
    if (alreadyMember) {
      setNotice('你已经在该队伍中')
      return false
    }
    if (alreadyPending) {
      setNotice('你已提交过该队伍的待审核申请')
      return false
    }
    const payload = { userId: currentUserId, reason: draftApplication }
    const localApplication = {
      id: Math.max(...data.applications.map((application) => application.id)) + 1,
      teamId: targetTeam.id,
      userId: currentUserId,
      reason: payload.reason,
      status: '待审核',
      submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      reviewedAt: ''
    }
    setData((old) => ({
      ...old,
      applications: [localApplication, ...old.applications],
      stats: {
        ...old.stats,
        applicationCount: old.stats.applicationCount + 1,
        pendingApplicationCount: old.stats.pendingApplicationCount + 1
      }
    }))
    setNotice(`已向「${targetTeam.name}」提交入队申请`)
    try {
      await fetch(`${API_BASE}/teams/${targetTeam.id}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch {
      setSource('演示数据')
    }
    return true
  }

  const reviewApplication = async (applicationId, status) => {
    const targetApplication = data.applications.find((application) => application.id === applicationId)
    const targetTeam = targetApplication ? data.teams.find((team) => team.id === targetApplication.teamId) : null
    if (!targetApplication || targetTeam?.leaderId !== currentUserId) {
      setNotice('仅队长可以审核对应队伍的入队申请')
      return
    }
    setData((old) => {
      const before = old.applications.find((application) => application.id === applicationId)
      const applications = old.applications.map((application) =>
        application.id === applicationId
          ? { ...application, status, reviewedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') }
          : application
      )
      const approved = status === '已通过' && before
      const members = approved
        ? [
            ...old.members,
            {
              id: Math.max(...old.members.map((member) => member.id)) + 1,
              teamId: before.teamId,
              userId: before.userId,
              teamRole: '成员',
              joinedAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
            }
          ]
        : old.members
      return {
        ...old,
        applications,
        members,
        stats: {
          ...old.stats,
          pendingApplicationCount: Math.max(0, old.stats.pendingApplicationCount - (before?.status === '待审核' ? 1 : 0))
        }
      }
    })
    setNotice(`申请已${status.replace('已', '')}`)
    try {
      await fetch(`${API_BASE}/applications/${applicationId}/review`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
    } catch {
      setSource('演示数据')
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="institution-bar">
          <div className="brand-block">
            <strong className="site-title">大学生学科竞赛组队匹配系统</strong>
            <span className="site-subtitle">Management Information System Course Project</span>
          </div>
          <div className="user-bar">
            <span>当前登录：{currentUser.name}</span>
            <button className="admin-link" onClick={() => switchView('auth')}>
              <LogIn size={16} />
              登录注册
            </button>
            <button className="admin-link" onClick={openAdminEntry}>
              <ShieldCheck size={16} />
              {adminUnlocked ? '管理员后台' : '管理员入口'}
            </button>
          </div>
        </div>

        <div className="campus-banner">
          <div>
            <h1>{viewTitle(view)}</h1>
            <span>{viewSubtitle(view)}</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="主导航">
          <NavButton active={view === 'hall'} icon={<LayoutDashboard />} label="首页" onClick={() => switchView('hall')} />
          <NavButton active={view === 'posts'} icon={<FileText />} label="组队广场" onClick={() => switchView('posts')} />
          <NavButton active={view === 'teams'} icon={<Users />} label="队伍空间" onClick={() => switchView('teams')} />
          <NavButton active={view === 'profile'} icon={<LogIn />} label="个人中心" onClick={() => switchView('profile')} />
        </nav>
      </header>

      <main className="main-panel">
        {showSearch && (
          <div className="topbar">
            <div className="search-box">
              <Search size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索比赛、学校、队伍、帖子或技能" />
            </div>
            {view === 'posts' && (
              <button className="toolbar-button" onClick={openComposeModal}>
                <MessageSquarePlus size={18} />
                发布招募令
              </button>
            )}
          </div>
        )}

        {notice && (
          <button className={noticeLeaving ? 'toast leaving' : 'toast'} onClick={() => setNotice('')} aria-label="关闭提示">
            <Check size={18} />
            {notice}
          </button>
        )}

        {view === 'hall' && (
          <HallView
            data={data}
            posts={hallPosts}
            hallSort={hallSort}
            setHallSort={setHallSort}
            onOpenPost={(post) => {
              setSelectedPostId(post.id)
              setCategoryId('all')
              switchView('posts')
            }}
          />
        )}

        {view === 'posts' && (
          <PostsView
            data={data}
            posts={filteredPosts}
            categoryId={categoryId}
            setCategoryId={setCategoryId}
            selectedPost={selectedPost}
            selectedTeam={selectedTeam}
            setSelectedPostId={setSelectedPostId}
            openApplyModal={openApplyModal}
          />
        )}

        {view === 'teams' && (
          <TeamsView
            data={data}
            currentUser={currentUser}
            reviewApplication={reviewApplication}
            openTeamDetail={openTeamDetail}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            data={data}
            currentUser={currentUser}
            updateProfile={updateProfile}
            uploadAvatar={uploadAvatar}
            openTeamDetail={openTeamDetail}
          />
        )}

        {view === 'auth' && (
          <AuthView
            authMode={authMode}
            setAuthMode={setAuthMode}
            loginForm={loginForm}
            setLoginForm={setLoginForm}
            registerForm={registerForm}
            setRegisterForm={setRegisterForm}
            handleLogin={handleLogin}
            handleRegister={handleRegister}
          />
        )}

        {view === 'admin' && (
          <AdminView
            data={data}
            openTeamDetail={openTeamDetail}
            openAnnouncementModal={openAnnouncementModal}
            deleteAnnouncement={deleteAnnouncement}
            onExitAdmin={exitAdmin}
          />
        )}

        {composeOpen && (
          <PostComposeModal
            data={data}
            currentUser={currentUser}
            draftPost={draftPost}
            setDraftPost={setDraftPost}
            createPost={createPost}
            onClose={() => setComposeOpen(false)}
          />
        )}

        {applyOpen && (
          <ApplyModal
            team={applyTargetTeam}
            currentUser={currentUser}
            draftApplication={draftApplication}
            setDraftApplication={setDraftApplication}
            onClose={() => {
              setApplyOpen(false)
              setApplyTeamId(null)
            }}
            onSubmit={async () => {
              const submitted = await applyToTeam(applyTargetTeam?.id)
              if (submitted) {
                setApplyOpen(false)
                setApplyTeamId(null)
              }
            }}
          />
        )}

        {detailTeam && (
          <TeamDetailModal
            data={data}
            team={detailTeam}
            onClose={() => setDetailTeamId(null)}
          />
        )}

        {announcementOpen && (
          <AnnouncementModal
            editing={Boolean(editingAnnouncementId)}
            announcementForm={announcementForm}
            setAnnouncementForm={setAnnouncementForm}
            onSave={saveAnnouncement}
            onClose={() => {
              setAnnouncementOpen(false)
              setEditingAnnouncementId(null)
            }}
          />
        )}

        {adminPasswordOpen && (
          <AdminPasswordModal
            password={adminPassword}
            setPassword={(value) => {
              setAdminPassword(value)
              setAdminPasswordError('')
            }}
            error={adminPasswordError}
            onSubmit={enterAdmin}
            onClose={() => {
              setAdminPasswordOpen(false)
              setAdminPassword('')
              setAdminPasswordError('')
            }}
          />
        )}
      </main>
    </div>
  )
}

function NavButton({ active, icon, label, onClick }) {
  return (
    <button className={active ? 'nav-item active' : 'nav-item'} onClick={onClick} title={label}>
      {React.cloneElement(icon, { size: 18 })}
      <span>{label}</span>
    </button>
  )
}

function HallView({ data, posts, hallSort, setHallSort, onOpenPost }) {
  return (
    <section className="view-grid hall-grid">
      <section className="work-surface forum-board">
        <div className="section-heading board-heading">
          <div>
            <h2>竞赛队伍招募信息</h2>
            <span>系统按照发布时间或浏览热度筛选展示招募帖，学生可进入帖子查看关联队伍并提交申请。</span>
          </div>
          <div className="segmented-control" aria-label="大厅排序">
            <button className={hallSort === 'new' ? 'active' : ''} onClick={() => setHallSort('new')}>
              最新发布
            </button>
            <button className={hallSort === 'hot' ? 'active' : ''} onClick={() => setHallSort('hot')}>
              浏览较高
            </button>
          </div>
        </div>
        <div className="forum-table">
          <div className="forum-head">
            <span>招募主题</span>
            <span>方向</span>
            <span>学校</span>
            <span>队伍</span>
            <span>人数</span>
            <span>发布时间</span>
            <span />
          </div>
          {posts.length === 0 && <div className="empty-state table-empty">没有找到匹配的招募信息</div>}
          {posts.map((post) => {
            const team = teamById(data, post.teamId)
            return (
              <button className="forum-row" key={post.id} onClick={() => onOpenPost(post)}>
                <span className="forum-title">
                  <strong>{post.title}</strong>
                  <small>{post.body}</small>
                </span>
                <span>{categoryName(data, post.categoryId)}</span>
                <span>{team.school}</span>
                <span>{team.name}</span>
                <span>{memberCount(data, team.id)}/{team.maxMembers}</span>
                <span>{post.createdAt}</span>
                <ChevronRight size={18} />
              </button>
            )
          })}
        </div>
      </section>

      <aside className="work-surface announcement-panel">
        <div className="section-heading">
          <div>
            <h2>平台公告</h2>
          </div>
          <Bell size={20} />
        </div>
        <div className="announcement-list">
          {data.announcements.map((announcement) => (
            <article className="announcement-item" key={announcement.id}>
              <strong>{announcement.title}</strong>
              <p>{announcement.body}</p>
              <time>{announcement.publishedAt}</time>
            </article>
          ))}
        </div>
      </aside>
    </section>
  )
}

function PostsView({
  data,
  posts,
  categoryId,
  setCategoryId,
  selectedPost,
  selectedTeam,
  setSelectedPostId,
  openApplyModal
}) {
  const leader = selectedTeam ? userById(data, selectedTeam.leaderId) : null
  const teamMembers = selectedTeam ? data.members.filter((member) => member.teamId === selectedTeam.id) : []
  const hasSelection = Boolean(selectedPost && selectedTeam)
  return (
    <section className="view-grid post-grid">
      <section className="work-surface list-pane">
        <div className="filter-line">
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="all">全部方向</option>
            {data.categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <span>{posts.length} 条招募帖</span>
        </div>
        <div className="post-list">
          {posts.length === 0 && <div className="empty-state">没有找到匹配的招募信息</div>}
          {posts.map((post) => (
            <PostRow
              data={data}
              post={post}
              key={post.id}
              active={post.id === selectedPost?.id}
              onClick={() => {
                setSelectedPostId(post.id)
              }}
            />
          ))}
        </div>
      </section>

      <section className="work-surface detail-pane">
        {!hasSelection ? (
          <div className="empty-state detail-empty">没有找到匹配的招募信息</div>
        ) : (
          <>
            <div className="section-heading align-start">
              <div>
                <p className="eyebrow">{categoryName(data, selectedPost.categoryId)} · {selectedPost.createdAt}</p>
                <h2>{selectedPost.title}</h2>
              </div>
              <span className="status-pill">{selectedPost.status}</span>
            </div>
            <p className="body-copy">{selectedPost.body}</p>
            <div className="tag-line">
              {selectedPost.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <div className="linked-team">
              <div>
                <p className="eyebrow">关联队伍</p>
                <strong>{selectedTeam.name}</strong>
                <span>{selectedTeam.competition}</span>
              </div>
              <span className={selectedTeam.status === '招募中' ? 'status-pill live' : 'status-pill'}>{selectedTeam.status}</span>
            </div>
            <div className="team-meta compact-meta">
              <span>队长：{leader.name}</span>
              <span>指导老师：{selectedTeam.teacher}</span>
              <span>人数：{teamMembers.length}/{selectedTeam.maxMembers}</span>
              <span>学校：{selectedTeam.school}</span>
            </div>
            <div className="requirement-box">
              <strong>队伍简介</strong>
              <span>{selectedTeam.description}</span>
            </div>
            <div className="requirement-box">
              <strong>招募需求</strong>
              <span>{selectedTeam.requirements}</span>
            </div>
            <div className="detail-actions">
              <button className="action-button compact-action" onClick={() => openApplyModal(selectedTeam.id)}>
                <ClipboardList size={18} />
                申请加入该队伍
              </button>
            </div>
          </>
        )}
      </section>
    </section>
  )
}

function ModalShell({ title, eyebrow, icon, size = '', onClose, children }) {
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section className={`modal-card ${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2>{title}</h2>
          </div>
          <div className="modal-tools">
            {icon}
            <button className="icon-button" onClick={onClose} title="关闭">
              <X size={18} />
            </button>
          </div>
        </div>
        {children}
      </section>
    </div>
  )
}

function PostComposeModal({ data, currentUser, draftPost, setDraftPost, createPost, onClose }) {
  const managedTeams = data.teams.filter((team) => team.leaderId === currentUser.id)
  const selectedTeamId = managedTeams.some((team) => team.id === Number(draftPost.teamId)) ? draftPost.teamId : ''

  return (
    <ModalShell title="发布招募令" eyebrow="组队广场" icon={<MessageSquarePlus size={20} />} size="wide-modal" onClose={onClose}>
      {managedTeams.length === 0 ? (
        <div className="empty-state">当前账号没有可发布招募令的队伍。</div>
      ) : (
        <div className="form-grid">
          <label>
            标题
            <input value={draftPost.title} onChange={(event) => setDraftPost({ ...draftPost, title: event.target.value })} />
          </label>
          <label>
            正文
            <textarea value={draftPost.body} onChange={(event) => setDraftPost({ ...draftPost, body: event.target.value })} rows={6} />
          </label>
          <label>
            标签关键词
            <input
              value={draftPost.tagsText || ''}
              placeholder="如 Python、论文、前端、市场调研"
              onChange={(event) => setDraftPost({ ...draftPost, tagsText: event.target.value })}
            />
          </label>
          <div className="two-fields">
            <label>
              竞赛方向
              <select value={draftPost.categoryId} onChange={(event) => setDraftPost({ ...draftPost, categoryId: Number(event.target.value) })}>
                {data.categories.map((category) => (
                  <option value={category.id} key={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              关联队伍
              <select
                value={selectedTeamId}
                onChange={(event) => {
                  const team = data.teams.find((item) => item.id === Number(event.target.value))
                  setDraftPost({ ...draftPost, teamId: Number(event.target.value), categoryId: team?.categoryId || draftPost.categoryId })
                }}
              >
                {managedTeams.map((team) => (
                  <option value={team.id} key={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="modal-actions">
            <button className="secondary-button" onClick={onClose}>
              取消
            </button>
            <button className="action-button compact-action" onClick={createPost} disabled={!selectedTeamId}>
              <MessageSquarePlus size={18} />
              发布招募令
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  )
}

function ApplyModal({ team, currentUser, draftApplication, setDraftApplication, onSubmit, onClose }) {
  return (
    <ModalShell title="提交入队申请" eyebrow={currentUser.name} icon={<ClipboardList size={20} />} onClose={onClose}>
      {!team ? (
        <div className="empty-state">请先选择一个招募帖子。</div>
      ) : (
        <div className="form-grid">
          <div className="linked-team modal-team-summary">
            <div>
              <p className="eyebrow">申请队伍</p>
              <strong>{team.name}</strong>
              <span>{team.competition}</span>
            </div>
            <span className={team.status === '招募中' ? 'status-pill live' : 'status-pill'}>{team.status}</span>
          </div>
          <label>
            申请内容
            <textarea value={draftApplication} onChange={(event) => setDraftApplication(event.target.value)} rows={6} />
          </label>
          <div className="modal-actions">
            <button className="secondary-button" onClick={onClose}>
              取消
            </button>
            <button className="action-button compact-action" onClick={onSubmit} disabled={!draftApplication.trim()}>
              <ClipboardList size={18} />
              提交申请
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  )
}

function TeamDetailModal({ data, team, onClose }) {
  const leader = userById(data, team.leaderId)
  const members = data.members.filter((member) => member.teamId === team.id)
  const relatedPosts = data.posts.filter((post) => post.teamId === team.id)

  return (
    <ModalShell title={team.name} eyebrow={`${categoryName(data, team.categoryId)} · ${team.school}`} icon={<Users size={20} />} size="wide-modal" onClose={onClose}>
      <div className="team-detail">
        <div className="linked-team team-detail-hero">
          <div>
            <p className="eyebrow">参赛信息</p>
            <strong>{team.competition}</strong>
            <span>指导老师：{team.teacher}</span>
          </div>
          <span className={team.status === '招募中' ? 'status-pill live' : 'status-pill'}>{team.status}</span>
        </div>

        <div className="team-meta team-detail-meta">
          <span>队长：{leader.name}</span>
          <span>学校：{team.school}</span>
          <span>人数：{members.length}/{team.maxMembers}</span>
          <span>创建时间：{team.createdAt}</span>
        </div>

        <div className="requirement-box">
          <strong>队伍简介</strong>
          <span>{team.description}</span>
        </div>
        <div className="requirement-box">
          <strong>招募需求</strong>
          <span>{team.requirements}</span>
        </div>

        <div className="detail-section-title">
          <strong>成员信息</strong>
          <span>{members.length} 名成员</span>
        </div>
        <div className="team-member-list">
          {members.map((member) => {
            const user = userById(data, member.userId)
            return (
              <div className="team-member-row" key={member.id}>
                <div className="avatar">
                  <AvatarContent user={user} />
                </div>
                <span>
                  <strong>{user.name}</strong>
                  <small>{user.school} · {user.major}</small>
                </span>
                <em>{member.teamRole}</em>
              </div>
            )
          })}
        </div>

        <div className="detail-section-title">
          <strong>关联招募令</strong>
          <span>{relatedPosts.length} 条</span>
        </div>
        <div className="related-post-list">
          {relatedPosts.length === 0 && <div className="empty-state">暂无关联招募令</div>}
          {relatedPosts.map((post) => (
            <div className="related-post-row" key={post.id}>
              <strong>{post.title}</strong>
              <span>{post.createdAt}</span>
            </div>
          ))}
        </div>
      </div>
    </ModalShell>
  )
}

function ApplicantProfileModal({ data, user, team, application, onClose }) {
  return (
    <ModalShell title={`${user.name}的申请资料`} eyebrow={`${team.name} · ${application.status}`} icon={<FileText size={20} />} size="wide-modal" onClose={onClose}>
      <div className="applicant-detail">
        <div className="applicant-hero">
          <div className="large-avatar">
            <AvatarContent user={user} />
          </div>
          <div>
            <p className="eyebrow">{user.username} · {user.grade}</p>
            <h3>{user.name}</h3>
            <span>{user.school} · {user.major}</span>
          </div>
          <span className={application.status === '待审核' ? 'status-pill' : application.status === '已通过' ? 'status-pill live' : 'status-pill rejected'}>
            {application.status}
          </span>
        </div>

        <div className="profile-summary-grid">
          <div>
            <strong>联系方式</strong>
            <span>{user.contact || '未填写'}</span>
          </div>
          <div>
            <strong>申请队伍</strong>
            <span>{team.name}</span>
          </div>
          <div>
            <strong>参赛方向</strong>
            <span>{categoryName(data, team.categoryId)}</span>
          </div>
          <div>
            <strong>提交时间</strong>
            <span>{application.submittedAt}</span>
          </div>
        </div>

        <div className="requirement-box">
          <strong>申请说明</strong>
          <span>{application.reason}</span>
        </div>
        <div className="requirement-box">
          <strong>个人简介</strong>
          <span>{user.bio}</span>
        </div>
        <div className="requirement-box">
          <strong>技能描述</strong>
          <span>{user.skills}</span>
        </div>
        <div className="requirement-box">
          <strong>招募/求队友描述</strong>
          <span>{user.recruitNote}</span>
        </div>

        <div className="tag-line big-tags">
          {user.skillTags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
          {user.interests.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>

        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

function TeamsView({ data, currentUser, reviewApplication, openTeamDetail }) {
  const [inspectingApplicationId, setInspectingApplicationId] = React.useState(null)
  const myMemberships = data.members.filter((member) => member.userId === currentUser.id)
  const myTeams = myMemberships.map((member) => ({ member, team: teamById(data, member.teamId) }))
  const managedTeams = data.teams.filter((team) => team.leaderId === currentUser.id)
  const managedTeamIds = new Set(managedTeams.map((team) => team.id))
  const pendingForMyTeams = data.applications.filter((application) => managedTeamIds.has(application.teamId) && application.status === '待审核')
  const myApplications = data.applications.filter((application) => application.userId === currentUser.id)
  const inspectingApplication = data.applications.find((application) => application.id === inspectingApplicationId)
  const inspectingUser = inspectingApplication ? userById(data, inspectingApplication.userId) : null
  const inspectingTeam = inspectingApplication ? teamById(data, inspectingApplication.teamId) : null

  return (
    <section className="view-grid team-space-grid">
      <section className="work-surface">
        <div className="section-heading">
          <div>
            <h2>已加入队伍</h2>
          </div>
          <Users size={20} />
        </div>
        <div className="team-list">
          {myTeams.length === 0 && <div className="empty-state">暂未加入任何队伍</div>}
          {myTeams.map(({ member, team }) => (
            <div className="team-row static-row" key={member.id}>
              <span>
                <button className="team-link" onClick={() => openTeamDetail(team.id)}>
                  {team.name}
                </button>
                <small>{team.school} · {team.competition}</small>
              </span>
              <em>{member.teamRole}</em>
            </div>
          ))}
        </div>
      </section>

      <section className="work-surface">
        <div className="section-heading">
          <div>
            <h2>待我审核</h2>
          </div>
          <ClipboardList size={20} />
        </div>
        <div className="application-table">
          {pendingForMyTeams.length === 0 && <div className="empty-state">暂无需要审核的入队申请</div>}
          {pendingForMyTeams.map((application) => {
            const user = userById(data, application.userId)
            const team = teamById(data, application.teamId)
            return (
              <div className="application-row" key={application.id}>
                <span>
                  <strong>{user.name}</strong>
                  <small>{user.school} · {user.major}</small>
                </span>
                <span>
                  <button className="team-link" onClick={() => openTeamDetail(team.id)}>
                    {team.name}
                  </button>
                  <small>{application.reason}</small>
                </span>
                <div className="row-actions">
                  <button className="icon-button primary" onClick={() => setInspectingApplicationId(application.id)} title="查看申请人资料">
                    <FileText size={18} />
                  </button>
                  <button className="icon-button success" onClick={() => reviewApplication(application.id, '已通过')} title="通过">
                    <Check size={18} />
                  </button>
                  <button className="icon-button danger" onClick={() => reviewApplication(application.id, '已拒绝')} title="拒绝">
                    <X size={18} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="work-surface wide">
        <div className="section-heading">
          <div>
            <h2>我的入队申请</h2>
          </div>
          <FileText size={20} />
        </div>
        <div className="application-table">
          {myApplications.length === 0 && <div className="empty-state">暂未提交入队申请</div>}
          {myApplications.map((application) => {
            const team = teamById(data, application.teamId)
            return (
              <div className="application-row status-row" key={application.id}>
                <span>
                  <button className="team-link" onClick={() => openTeamDetail(team.id)}>
                    {team.name}
                  </button>
                  <small>{team.competition}</small>
                </span>
                <span>
                  <strong>{application.reason}</strong>
                  <small>提交时间：{application.submittedAt}</small>
                </span>
                <span className={application.status === '待审核' ? 'status-pill' : application.status === '已通过' ? 'status-pill live' : 'status-pill rejected'}>
                  {application.status}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="work-surface wide">
        <div className="section-heading">
          <div>
            <h2>队伍资料</h2>
          </div>
          <ShieldCheck size={20} />
        </div>
        <div className="member-team-grid">
          {managedTeams.length === 0 && <div className="empty-state">当前账号不是任何队伍的队长</div>}
          {managedTeams.map((team) => (
            <button className="team-mini-card team-card-button" key={team.id} onClick={() => openTeamDetail(team.id)}>
              <strong>{team.name}</strong>
              <span>{team.competition}</span>
              <span>{team.requirements}</span>
              <em>{team.status}</em>
            </button>
          ))}
        </div>
      </section>

      {inspectingApplication && inspectingUser && inspectingTeam && (
        <ApplicantProfileModal
          data={data}
          user={inspectingUser}
          team={inspectingTeam}
          application={inspectingApplication}
          onClose={() => setInspectingApplicationId(null)}
        />
      )}
    </section>
  )
}

function AuthView({ authMode, setAuthMode, loginForm, setLoginForm, registerForm, setRegisterForm, handleLogin, handleRegister }) {
  return (
    <section className="view-grid auth-grid">
      <section className="work-surface auth-panel">
        <div className="section-heading">
          <div>
            <h2>{authMode === 'login' ? '用户登录' : '创建账号'}</h2>
          </div>
          {authMode === 'login' ? <LogIn size={20} /> : <UserPlus size={20} />}
        </div>
        <div className="segmented-control auth-tabs" aria-label="账号操作">
          <button className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')}>
            登录
          </button>
          <button className={authMode === 'register' ? 'active' : ''} onClick={() => setAuthMode('register')}>
            注册
          </button>
        </div>

        {authMode === 'login' ? (
          <div className="form-grid">
            <label>
              用户名
              <input value={loginForm.username} onChange={(event) => setLoginForm({ ...loginForm, username: event.target.value })} />
            </label>
            <label>
              密码
              <input type="password" value={loginForm.password} onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })} />
            </label>
            <button className="action-button" onClick={handleLogin}>
              <LogIn size={18} />
              登录账号
            </button>
          </div>
        ) : (
          <div className="form-grid">
            <div className="two-fields">
              <label>
                用户名
                <input value={registerForm.username} onChange={(event) => setRegisterForm({ ...registerForm, username: event.target.value })} />
              </label>
              <label>
                密码
                <input type="password" value={registerForm.password} onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })} />
              </label>
            </div>
            <div className="two-fields">
              <label>
                姓名
                <input value={registerForm.name} onChange={(event) => setRegisterForm({ ...registerForm, name: event.target.value })} />
              </label>
              <label>
                年级
                <select value={registerForm.grade} onChange={(event) => setRegisterForm({ ...registerForm, grade: event.target.value })}>
                  {GRADE_OPTIONS.map((grade) => (
                    <option value={grade} key={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              学校
              <input value={registerForm.school} onChange={(event) => setRegisterForm({ ...registerForm, school: event.target.value })} />
            </label>
            <button className="action-button" onClick={handleRegister}>
              <UserPlus size={18} />
              创建账号
            </button>
          </div>
        )}
      </section>
    </section>
  )
}

function ProfileView({ data, currentUser, updateProfile, uploadAvatar, openTeamDetail }) {
  const [profileForm, setProfileForm] = React.useState(() => profileToForm(currentUser))
  const [editOpen, setEditOpen] = React.useState(false)

  React.useEffect(() => {
    if (!editOpen) {
      setProfileForm(profileToForm(currentUser))
    }
  }, [currentUser.id, currentUser.avatar, currentUser.avatarText, editOpen])

  return (
    <section className="view-grid profile-grid">
      <section className="work-surface profile-main">
        <div className="profile-header">
          <div className="large-avatar">
            <AvatarContent user={currentUser} />
          </div>
          <div className="profile-identity">
            <p className="eyebrow">{currentUser.username} · {currentUser.grade}</p>
            <h2>{currentUser.name}</h2>
            <span>{currentUser.school} · {currentUser.major}</span>
          </div>
          <button className="secondary-button profile-edit-button" onClick={() => setEditOpen(true)}>
            <Save size={18} />
            修改个人信息
          </button>
        </div>
        <dl className="profile-list">
          <dt>个人简介</dt>
          <dd>{currentUser.bio}</dd>
          <dt>技能描述</dt>
          <dd>{currentUser.skills}</dd>
          <dt>招募/求队友描述</dt>
          <dd>{currentUser.recruitNote}</dd>
          <dt>联系方式</dt>
          <dd>{currentUser.contact}</dd>
        </dl>
      </section>
      <section className="work-surface">
        <div className="section-heading">
          <div>
            <h2>能力画像</h2>
          </div>
          <Sparkles size={20} />
        </div>
        <div className="tag-line big-tags">
          {currentUser.skillTags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
          {currentUser.interests.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </section>
      <section className="work-surface wide">
        <div className="section-heading">
          <div>
            <h2>参与队伍</h2>
          </div>
          <Users size={20} />
        </div>
        <div className="member-team-grid">
          {data.members
            .filter((member) => member.userId === currentUser.id)
            .map((member) => {
              const team = teamById(data, member.teamId)
              return (
                <button className="team-mini-card team-card-button" key={member.id} onClick={() => openTeamDetail(team.id)}>
                  <strong>{team.name}</strong>
                  <span>{team.competition}</span>
                  <em>{member.teamRole}</em>
                </button>
              )
            })}
        </div>
      </section>
      {editOpen && (
        <ProfileEditModal
          profileForm={profileForm}
          setProfileForm={setProfileForm}
          uploadAvatar={uploadAvatar}
          onClose={() => setEditOpen(false)}
          onSave={async () => {
            await updateProfile(profileForm)
            setEditOpen(false)
          }}
        />
      )}
    </section>
  )
}

function ProfileEditModal({ profileForm, setProfileForm, uploadAvatar, onClose, onSave }) {
  const [avatarSource, setAvatarSource] = React.useState('')
  const [avatarFileName, setAvatarFileName] = React.useState('')
  const [avatarCrop, setAvatarCrop] = React.useState({ scale: 1, x: 50, y: 50 })
  const [avatarUploading, setAvatarUploading] = React.useState(false)
  const [avatarError, setAvatarError] = React.useState('')

  React.useEffect(() => {
    return () => {
      if (avatarSource) {
        URL.revokeObjectURL(avatarSource)
      }
    }
  }, [avatarSource])

  const chooseAvatarFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }
    if (!file.type.startsWith('image/')) {
      setAvatarError('请选择图片文件')
      event.target.value = ''
      return
    }
    if (avatarSource) {
      URL.revokeObjectURL(avatarSource)
    }
    setAvatarSource(URL.createObjectURL(file))
    setAvatarFileName(file.name)
    setAvatarCrop({ scale: 1, x: 50, y: 50 })
    setAvatarError('')
    event.target.value = ''
  }

  const uploadCroppedAvatar = async () => {
    if (!avatarSource) {
      setAvatarError('请先选择一张图片')
      return
    }
    setAvatarUploading(true)
    setAvatarError('')
    try {
      const blob = await cropAvatarImage(avatarSource, avatarCrop)
      const avatar = await uploadAvatar(blob)
      setProfileForm((old) => ({ ...old, avatar }))
      if (avatarSource) {
        URL.revokeObjectURL(avatarSource)
      }
      setAvatarSource('')
      setAvatarFileName('')
    } catch {
      setAvatarError('头像上传失败，请稍后重试')
    } finally {
      setAvatarUploading(false)
    }
  }

  return (
    <ModalShell title="修改个人信息" eyebrow="资料维护" icon={<Save size={20} />} size="wide-modal" onClose={onClose}>
      <div className="form-grid">
        <div className="avatar-editor">
          <div className="avatar-preview">
            <AvatarContent user={profileForm} />
          </div>
          <div className="avatar-fields">
            <div className="avatar-upload-row">
              <label className="secondary-button avatar-file-button">
                <ImagePlus size={18} />
                选择头像图片
                <input type="file" accept="image/*" onChange={chooseAvatarFile} />
              </label>
              <button className="toolbar-button compact-toolbar" onClick={uploadCroppedAvatar} disabled={!avatarSource || avatarUploading}>
                <Upload size={18} />
                {avatarUploading ? '上传中' : '上传裁剪头像'}
              </button>
            </div>
            {avatarSource && (
              <div className="avatar-cropper">
                <div
                  className="avatar-crop-preview"
                  style={{
                    backgroundImage: `url("${avatarSource}")`,
                    backgroundSize: `${avatarCrop.scale * 100}%`,
                    backgroundPosition: `${avatarCrop.x}% ${avatarCrop.y}%`
                  }}
                  aria-label="头像裁剪预览"
                />
                <div className="avatar-crop-controls">
                  <label>
                    缩放
                    <input
                      type="range"
                      min="1"
                      max="2.4"
                      step="0.01"
                      value={avatarCrop.scale}
                      onChange={(event) => setAvatarCrop({ ...avatarCrop, scale: Number(event.target.value) })}
                    />
                  </label>
                  <label>
                    水平位置
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={avatarCrop.x}
                      onChange={(event) => setAvatarCrop({ ...avatarCrop, x: Number(event.target.value) })}
                    />
                  </label>
                  <label>
                    垂直位置
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={avatarCrop.y}
                      onChange={(event) => setAvatarCrop({ ...avatarCrop, y: Number(event.target.value) })}
                    />
                  </label>
                </div>
              </div>
            )}
            <div className="two-fields avatar-text-fields">
              <label>
                当前头像路径
                <input value={profileForm.avatar} readOnly placeholder="上传裁剪头像后自动生成" />
              </label>
              <label>
                头像文字
                <input
                  value={profileForm.avatarText}
                  maxLength={2}
                  onChange={(event) => setProfileForm({ ...profileForm, avatarText: event.target.value })}
                />
              </label>
            </div>
            {avatarFileName && <p className="muted-line">已选择：{avatarFileName}</p>}
            {avatarError && <p className="form-error">{avatarError}</p>}
          </div>
        </div>
        <div className="two-fields">
          <label>
            姓名
            <input value={profileForm.name} onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })} />
          </label>
          <label>
            年级
            <select value={profileForm.grade} onChange={(event) => setProfileForm({ ...profileForm, grade: event.target.value })}>
              {GRADE_OPTIONS.map((grade) => (
                <option value={grade} key={grade}>
                  {grade}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="two-fields">
          <label>
            学校
            <input value={profileForm.school} onChange={(event) => setProfileForm({ ...profileForm, school: event.target.value })} />
          </label>
          <label>
            专业
            <input value={profileForm.major} onChange={(event) => setProfileForm({ ...profileForm, major: event.target.value })} />
          </label>
        </div>
        <label>
          联系方式
          <input value={profileForm.contact} onChange={(event) => setProfileForm({ ...profileForm, contact: event.target.value })} />
        </label>
        <label>
          个人简介
          <textarea rows={3} value={profileForm.bio} onChange={(event) => setProfileForm({ ...profileForm, bio: event.target.value })} />
        </label>
        <label>
          技能描述
          <textarea rows={3} value={profileForm.skills} onChange={(event) => setProfileForm({ ...profileForm, skills: event.target.value })} />
        </label>
        <label>
          招募/求队友描述
          <textarea rows={3} value={profileForm.recruitNote} onChange={(event) => setProfileForm({ ...profileForm, recruitNote: event.target.value })} />
        </label>
        <div className="two-fields">
          <label>
            技能标签
            <input value={profileForm.skillTagsText} onChange={(event) => setProfileForm({ ...profileForm, skillTagsText: event.target.value })} />
          </label>
          <label>
            竞赛兴趣
            <input value={profileForm.interestsText} onChange={(event) => setProfileForm({ ...profileForm, interestsText: event.target.value })} />
          </label>
        </div>
        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>
            取消
          </button>
          <button className="action-button compact-action" onClick={onSave}>
            <Save size={18} />
            保存资料
          </button>
        </div>
      </div>
    </ModalShell>
  )
}
function AdminPasswordModal({ password, setPassword, error, onSubmit, onClose }) {
  return (
    <ModalShell title="管理员入口" eyebrow="权限验证" icon={<ShieldCheck size={20} />} onClose={onClose}>
      <div className="form-grid">
        <label>
          管理员密码
          <input
            type="password"
            value={password}
            autoFocus
            onChange={(event) => setPassword(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                onSubmit()
              }
            }}
          />
        </label>
        {error ? <p className="form-error">{error}</p> : <p className="muted-line">请输入管理员入口密码后进入后台。</p>}
        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>
            取消
          </button>
          <button className="action-button compact-action" onClick={onSubmit}>
            <ShieldCheck size={18} />
            进入后台
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

function AnnouncementModal({ editing, announcementForm, setAnnouncementForm, onSave, onClose }) {
  return (
    <ModalShell title={editing ? '编辑平台公告' : '发布平台公告'} eyebrow="公告管理" icon={<Bell size={20} />} onClose={onClose}>
      <div className="form-grid">
        <label>
          公告标题
          <input value={announcementForm.title} onChange={(event) => setAnnouncementForm({ ...announcementForm, title: event.target.value })} />
        </label>
        <label>
          公告内容
          <textarea rows={6} value={announcementForm.body} onChange={(event) => setAnnouncementForm({ ...announcementForm, body: event.target.value })} />
        </label>
        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>
            取消
          </button>
          <button className="action-button compact-action" onClick={onSave}>
            <Bell size={18} />
            {editing ? '保存公告' : '发布公告'}
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

function AdminView({ data, openTeamDetail, openAnnouncementModal, deleteAnnouncement, onExitAdmin }) {
  const applicationRecords = [...data.applications].sort((left, right) => right.submittedAt.localeCompare(left.submittedAt))
  return (
    <section className="view-grid admin-grid">
      <section className="work-surface wide admin-toolbar-panel">
        <div>
          <h2>管理员后台</h2>
        </div>
        <button className="secondary-button" onClick={onExitAdmin}>
          <LogOut size={18} />
          退出管理员模式
        </button>
      </section>
      <div className="summary-band">
        <Metric label="平台用户" value={data.stats.userCount} tone="blue" />
        <Metric label="队伍总数" value={data.stats.teamCount} tone="green" />
        <Metric label="帖子总数" value={data.stats.postCount} tone="orange" />
        <Metric label="申请记录" value={data.stats.applicationCount} tone="red" />
      </div>
      <section className="work-surface wide">
        <div className="section-heading">
          <div>
            <h2>入队申请流转</h2>
          </div>
          <ShieldCheck size={20} />
        </div>
        <div className="application-table">
          {applicationRecords.map((application) => {
            const user = userById(data, application.userId)
            const team = teamById(data, application.teamId)
            return (
              <div className="application-row status-row" key={application.id}>
                <span>
                  <strong>{user.name}</strong>
                  <small>{user.school} · {user.major}</small>
                </span>
                <span>
                  <button className="team-link" onClick={() => openTeamDetail(team.id)}>
                    {team.name}
                  </button>
                  <small>{application.reason}</small>
                </span>
                <span className={application.status === '待审核' ? 'status-pill' : application.status === '已通过' ? 'status-pill live' : 'status-pill rejected'}>
                  {application.status}
                </span>
              </div>
            )
          })}
        </div>
      </section>
      <section className="work-surface">
        <div className="section-heading">
          <div>
            <h2>平台公告</h2>
          </div>
          <button className="toolbar-button compact-toolbar" onClick={() => openAnnouncementModal()}>
            <Bell size={18} />
            发布公告
          </button>
        </div>
        <div className="mini-stack">
          {data.announcements.length === 0 && <div className="empty-state">暂无平台公告，可点击右上角发布</div>}
          {data.announcements.map((announcement) => (
            <div className="notice-item" key={announcement.id}>
              <div className="notice-content">
                <strong>{announcement.title}</strong>
                <span>{announcement.body}</span>
                <small>发布时间：{announcement.publishedAt}</small>
              </div>
              <div className="row-actions">
                <button className="icon-button" onClick={() => openAnnouncementModal(announcement)} title="编辑公告">
                  <Pencil size={18} />
                </button>
                <button className="icon-button danger" onClick={() => deleteAnnouncement(announcement.id)} title="删除公告">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="work-surface">
        <div className="section-heading">
          <div>
            <h2>方向队伍数</h2>
          </div>
          <Gauge size={20} />
        </div>
        <div className="stat-bars">
          {Object.entries(data.stats.categoryTeamCounts).map(([name, count]) => (
            <div className="bar-line" key={name}>
              <span>{name}</span>
              <div>
                <i style={{ width: `${Math.max(count * 20, 12)}%` }} />
              </div>
              <b>{count}</b>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}

function PostRow({ data, post, active, onClick }) {
  const team = teamById(data, post.teamId)
  const author = userById(data, post.authorId)
  const members = memberCount(data, team.id)
  return (
    <button className={active ? 'post-row active' : 'post-row'} onClick={onClick}>
      <span className="post-category" style={{ background: categoryColor(data, post.categoryId) }} />
      <span className="post-row-body">
        <strong>{post.title}</strong>
        <small>{author.name} · {team.school} · {team.name}</small>
      </span>
      <em>{members}/{team.maxMembers}</em>
    </button>
  )
}

function AvatarContent({ user }) {
  const avatar = String(user.avatar || '').trim()
  const [imageFailed, setImageFailed] = React.useState(false)

  React.useEffect(() => {
    setImageFailed(false)
  }, [avatar])

  if (avatar && !imageFailed) {
    return <img src={avatar} alt="" onError={() => setImageFailed(true)} />
  }
  return avatarLabel(user)
}

function Metric({ label, value, tone }) {
  return (
    <div className={`metric ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function viewTitle(view) {
  return {
    hall: '首页',
    posts: '组队广场',
    teams: '队伍空间',
    profile: '个人中心',
    auth: '账号入口',
    admin: '管理员后台'
  }[view]
}

function viewSubtitle(view) {
  return {
    hall: '面向大学生学科竞赛的招募发布、队伍申请与组队管理',
    posts: '浏览招募令、检索竞赛队伍并提交入队申请',
    teams: '查看已加入队伍、审核队员申请并追踪自己的入队申请',
    profile: '维护个人资料、技能标签与参赛意向',
    auth: '登录或创建学生账号',
    admin: '管理平台公告、查看申请流转与分类统计'
  }[view]
}

function userById(data, id) {
  return data.users.find((user) => user.id === id) || data.users[0]
}

function teamById(data, id) {
  return data.teams.find((team) => team.id === id) || data.teams[0]
}

function memberCount(data, teamId) {
  return data.members.filter((member) => member.teamId === teamId).length
}

function categoryName(data, id) {
  return data.categories.find((category) => category.id === id)?.name || '其他'
}

function categoryColor(data, id) {
  return data.categories.find((category) => category.id === id)?.color || '#64748b'
}

function avatarLabel(user) {
  return String(user.avatarText || user.name || user.username || '?').trim().slice(0, 2) || '?'
}

function profileToForm(user) {
  return {
    avatar: user.avatar || '',
    avatarText: avatarLabel(user),
    name: user.name || '',
    school: user.school || '',
    grade: user.grade || '',
    major: user.major || '',
    contact: user.contact || '',
    bio: user.bio || '',
    skills: user.skills || '',
    recruitNote: user.recruitNote || '',
    skillTagsText: (user.skillTags || []).join('、'),
    interestsText: (user.interests || []).join('、')
  }
}

function cropAvatarImage(source, crop) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const size = 360
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const context = canvas.getContext('2d')
      if (!context) {
        reject(new Error('canvas unavailable'))
        return
      }
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, size, size)

      const imageRatio = image.naturalWidth / image.naturalHeight
      const targetRatio = 1
      let drawWidth = size
      let drawHeight = size
      if (imageRatio > targetRatio) {
        drawHeight = size * crop.scale
        drawWidth = drawHeight * imageRatio
      } else {
        drawWidth = size * crop.scale
        drawHeight = drawWidth / imageRatio
      }

      const minX = size - drawWidth
      const minY = size - drawHeight
      const x = minX * (crop.x / 100)
      const y = minY * (crop.y / 100)
      context.drawImage(image, x, y, drawWidth, drawHeight)
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error('avatar export failed'))
        }
      }, 'image/png')
    }
    image.onerror = () => reject(new Error('avatar image load failed'))
    image.src = source
  })
}

function splitTags(value) {
  return String(value || '')
    .split(/[、,，;；\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function uniqueTags(tags) {
  const seen = new Set()
  return tags.filter((tag) => {
    const key = tag.toLowerCase()
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}

function searchPost(data, post, query) {
  if (!query.trim()) {
    return true
  }
  const team = teamById(data, post.teamId)
  const author = userById(data, post.authorId)
  const leader = userById(data, team.leaderId)
  const text = [
    post.title,
    post.body,
    post.tags.join(' '),
    team.name,
    team.school,
    team.competition,
    team.teacher,
    team.description,
    team.requirements,
    author.name,
    author.username,
    author.skills,
    author.recruitNote,
    author.skillTags.join(' '),
    author.interests.join(' '),
    leader.name,
    leader.username,
    categoryName(data, post.categoryId)
  ]
    .join(' ')
    .toLowerCase()
  return text.includes(query.trim().toLowerCase())
}

createRoot(document.getElementById('root')).render(<App />)
