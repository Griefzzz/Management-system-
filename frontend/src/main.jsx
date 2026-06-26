import React from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bell,
  Check,
  ChevronRight,
  ClipboardList,
  FileText,
  Gauge,
  LayoutDashboard,
  LogIn,
  MessageSquarePlus,
  Search,
  ShieldCheck,
  Sparkles,
  Save,
  UserPlus,
  Users,
  X
} from 'lucide-react'
import './styles.css'

const API_BASE = import.meta.env.VITE_API_BASE || `${window.location.protocol}//${window.location.hostname}:8081/api`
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
    { id: 9, teamId: 5, userId: 4, teamRole: '成员', joinedAt: '2026-06-11 16:25' }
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
    teamCount: 5,
    postCount: 5,
    applicationCount: 4,
    pendingApplicationCount: 2,
    categoryTeamCounts: {
      数学建模: 1,
      程序设计: 1,
      创新创业: 1,
      电子设计: 1,
      外语与文科: 1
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
  const [loginForm, setLoginForm] = React.useState({ username: 'linyu', password: '123456' })
  const [registerForm, setRegisterForm] = React.useState({ username: '', password: '', name: '', school: '', grade: '2024级' })
  const [composeOpen, setComposeOpen] = React.useState(false)
  const [applyOpen, setApplyOpen] = React.useState(false)
  const [applyTeamId, setApplyTeamId] = React.useState(null)
  const [draftPost, setDraftPost] = React.useState({
    title: '全国数模队伍补充招募论文队友',
    body: '队伍正在准备全国大学生数学建模竞赛，希望补充一名能够参与模型分析、论文表达和赛前训练的同学。',
    categoryId: 1,
    teamId: 1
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
  const selectedPost = filteredPosts.find((post) => post.id === selectedPostId) || filteredPosts[0] || null
  const selectedTeam = selectedPost ? teamById(data, selectedPost.teamId) : null
  const applyTargetTeam = applyTeamId ? data.teams.find((team) => team.id === applyTeamId) : selectedTeam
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
      interests: splitTags(profile.interestsText)
    }
    const localUser = { ...currentUser, ...payload, avatar: profile.avatar, avatarText: profile.avatarText || avatarLabel(profile) }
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
        upsertUser({ ...savedUser, avatar: localUser.avatar, avatarText: localUser.avatarText })
      }
    } catch {
      setSource('演示数据')
    }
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
      tags: [categoryName(data, Number(draftPost.categoryId)), '招募中']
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
          <div>
            <strong>大学生学科竞赛组队匹配与管理系统</strong>
            <span>Management Information System Course Project</span>
          </div>
          <div className="user-bar">
            <span>当前登录：{currentUser.name}</span>
            <button className="admin-link" onClick={() => switchView('auth')}>
              <LogIn size={16} />
              登录注册
            </button>
            <button className="admin-link" onClick={() => switchView('admin')}>
              <ShieldCheck size={16} />
              管理员入口
            </button>
          </div>
        </div>

        <div className="campus-banner">
          <div>
            <p>竞赛组队信息服务平台</p>
            <h1>{viewTitle(view)}</h1>
            <span>面向校内学生的招募发布、队伍申请与组队管理</span>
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
          <button className="toast" onClick={() => setNotice('')} aria-label="关闭提示">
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
          />
        )}

        {view === 'profile' && <ProfileView data={data} currentUser={currentUser} updateProfile={updateProfile} />}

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

        {view === 'admin' && <AdminView data={data} />}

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
            <p className="eyebrow">首页</p>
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
            <p className="eyebrow">公告栏</p>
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

function TeamsView({ data, currentUser, reviewApplication }) {
  const myMemberships = data.members.filter((member) => member.userId === currentUser.id)
  const myTeams = myMemberships.map((member) => ({ member, team: teamById(data, member.teamId) }))
  const managedTeams = data.teams.filter((team) => team.leaderId === currentUser.id)
  const managedTeamIds = new Set(managedTeams.map((team) => team.id))
  const pendingForMyTeams = data.applications.filter((application) => managedTeamIds.has(application.teamId) && application.status === '待审核')
  const myApplications = data.applications.filter((application) => application.userId === currentUser.id)

  return (
    <section className="view-grid team-space-grid">
      <section className="work-surface wide">
        <div className="section-heading">
          <div>
            <p className="eyebrow">队伍空间</p>
            <h2>我的队伍与申请</h2>
          </div>
          <Users size={20} />
        </div>
        <p className="body-copy">这里用于查看自己所在的小队、自己管理的小队，以及需要由我作为队长审核的入队申请。</p>
      </section>

      <section className="work-surface">
        <div className="section-heading">
          <div>
            <p className="eyebrow">我的小队</p>
            <h2>已加入队伍</h2>
          </div>
          <Users size={20} />
        </div>
        <div className="team-list">
          {myTeams.length === 0 && <div className="empty-state">暂未加入任何队伍</div>}
          {myTeams.map(({ member, team }) => (
            <div className="team-row static-row" key={member.id}>
              <span>
                <strong>{team.name}</strong>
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
            <p className="eyebrow">队长工作台</p>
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
                  <strong>{team.name}</strong>
                  <small>{application.reason}</small>
                </span>
                <div className="row-actions">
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
            <p className="eyebrow">申请记录</p>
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
                  <strong>{team.name}</strong>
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
            <p className="eyebrow">我管理的队伍</p>
            <h2>队伍资料</h2>
          </div>
          <ShieldCheck size={20} />
        </div>
        <div className="member-team-grid">
          {managedTeams.length === 0 && <div className="empty-state">当前账号不是任何队伍的队长</div>}
          {managedTeams.map((team) => (
            <div className="team-mini-card" key={team.id}>
              <strong>{team.name}</strong>
              <span>{team.competition}</span>
              <span>{team.requirements}</span>
              <em>{team.status}</em>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}

function AuthView({ authMode, setAuthMode, loginForm, setLoginForm, registerForm, setRegisterForm, handleLogin, handleRegister }) {
  return (
    <section className="view-grid auth-grid">
      <section className="work-surface auth-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">账号入口</p>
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

function ProfileView({ data, currentUser, updateProfile }) {
  const [profileForm, setProfileForm] = React.useState(() => profileToForm(currentUser))
  const [editOpen, setEditOpen] = React.useState(false)

  React.useEffect(() => {
    setProfileForm(profileToForm(currentUser))
  }, [currentUser.id, currentUser.avatar, currentUser.avatarText])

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
            <p className="eyebrow">个人标签</p>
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
            <p className="eyebrow">我的关联</p>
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
                <div className="team-mini-card" key={member.id}>
                  <strong>{team.name}</strong>
                  <span>{team.competition}</span>
                  <em>{member.teamRole}</em>
                </div>
              )
            })}
        </div>
      </section>
      {editOpen && (
        <ProfileEditModal
          profileForm={profileForm}
          setProfileForm={setProfileForm}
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

function ProfileEditModal({ profileForm, setProfileForm, onClose, onSave }) {
  return (
    <ModalShell title="修改个人信息" eyebrow="资料维护" icon={<Save size={20} />} size="wide-modal" onClose={onClose}>
      <div className="form-grid">
        <div className="avatar-editor">
          <div className="avatar-preview">
            <AvatarContent user={profileForm} />
          </div>
          <div className="two-fields avatar-fields">
            <label>
              头像图片地址
              <input value={profileForm.avatar} onChange={(event) => setProfileForm({ ...profileForm, avatar: event.target.value })} />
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

function AdminView({ data }) {
  const applicationRecords = [...data.applications].sort((left, right) => right.submittedAt.localeCompare(left.submittedAt))
  return (
    <section className="view-grid admin-grid">
      <div className="summary-band">
        <Metric label="平台用户" value={data.stats.userCount} tone="blue" />
        <Metric label="队伍总数" value={data.stats.teamCount} tone="green" />
        <Metric label="帖子总数" value={data.stats.postCount} tone="orange" />
        <Metric label="申请记录" value={data.stats.applicationCount} tone="red" />
      </div>
      <section className="work-surface wide">
        <div className="section-heading">
          <div>
            <p className="eyebrow">平台记录</p>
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
                  <strong>{team.name}</strong>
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
            <p className="eyebrow">公告管理</p>
            <h2>平台公告</h2>
          </div>
          <Bell size={20} />
        </div>
        <div className="mini-stack">
          {data.announcements.map((announcement) => (
            <div className="notice-item" key={announcement.id}>
              <strong>{announcement.title}</strong>
              <span>{announcement.body}</span>
              <small>{announcement.publishedAt}</small>
            </div>
          ))}
        </div>
      </section>
      <section className="work-surface">
        <div className="section-heading">
          <div>
            <p className="eyebrow">分类统计</p>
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
  return (
    <button className={active ? 'post-row active' : 'post-row'} onClick={onClick}>
      <span className="post-category" style={{ background: categoryColor(data, post.categoryId) }} />
      <span className="post-row-body">
        <strong>{post.title}</strong>
        <small>{author.name} · {team.school} · {team.name}</small>
      </span>
      <em>{post.views}</em>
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

function splitTags(value) {
  return String(value || '')
    .split(/[、,，;；\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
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
