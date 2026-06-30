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

const emptyData = {
  users: [],
  categories: [],
  teams: [],
  members: [],
  posts: [],
  applications: [],
  announcements: [],
  stats: {
    userCount: 0,
    teamCount: 0,
    postCount: 0,
    applicationCount: 0,
    pendingApplicationCount: 0,
    categoryTeamCounts: {}
  },
  recommendations: []
}

const guestUser = {
  id: 0,
  username: '',
  role: 'USER',
  name: '未登录',
  school: '',
  grade: '',
  major: '',
  contact: '',
  bio: '',
  skills: '',
  recruitNote: '',
  skillTags: [],
  interests: [],
  avatar: '',
  avatarText: ''
}

function App() {
  const [data, setData] = React.useState(emptyData)
  const [loading, setLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState('')
  const [postResults, setPostResults] = React.useState([])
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
  const [editingPostId, setEditingPostId] = React.useState(null)
  const [teamCreateOpen, setTeamCreateOpen] = React.useState(false)
  const [editingTeamId, setEditingTeamId] = React.useState(null)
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
  const [draftTeam, setDraftTeam] = React.useState({
    name: '新的竞赛队伍',
    categoryId: 1,
    school: '',
    competition: '',
    teacher: '',
    description: '',
    requirements: '',
    maxMembers: 4,
    status: '招募中'
  })
  const [draftApplication, setDraftApplication] = React.useState('我对这个方向感兴趣，可以稳定参与讨论和任务推进。')

  const switchView = (nextView) => {
    if (nextView !== view) {
      setQuery('')
    }
    setView(nextView)
  }

  const refreshData = React.useCallback(async () => {
    const response = await fetch(`${API_BASE}/bootstrap`)
    if (!response.ok) {
      throw new Error('backend unavailable')
    }
    const payload = await response.json()
    setData(payload)
    setPostResults(payload.posts)
    setLoadError('')
    return payload
  }, [])

  React.useEffect(() => {
    refreshData()
      .catch(() => {
        setLoadError('无法连接后端数据库服务，请确认后端和 MySQL 已启动。')
      })
      .finally(() => setLoading(false))
  }, [refreshData])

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

  const currentUser = userById(data, currentUserId) || guestUser
  const filteredPosts = postResults
  const hallPosts = postResults.slice(0, 10)
  const selectedPost = filteredPosts.find((post) => post.id === selectedPostId) || filteredPosts[0] || null
  const selectedTeam = selectedPost ? teamById(data, selectedPost.teamId) : null
  const applyTargetTeam = applyTeamId ? data.teams.find((team) => team.id === applyTeamId) : selectedTeam
  const detailTeam = detailTeamId ? data.teams.find((team) => team.id === detailTeamId) : null
  const showSearch = view === 'hall' || view === 'posts'

  React.useEffect(() => {
    if (loading || loadError || !showSearch) {
      return undefined
    }

    const controller = new AbortController()
    const params = new URLSearchParams()
    if (query.trim()) {
      params.set('keyword', query.trim())
    }
    if (view === 'posts' && categoryId !== 'all') {
      params.set('categoryId', categoryId)
    }
    params.set('sort', view === 'hall' ? hallSort : 'hot')

    fetch(`${API_BASE}/posts?${params.toString()}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error('post search failed')
        }
        return response.json()
      })
      .then((posts) => setPostResults(posts))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setNotice('搜索失败，请稍后重试')
        }
      })

    return () => controller.abort()
  }, [categoryId, hallSort, loadError, loading, query, showSearch, view])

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
      setNotice('登录失败，请确认后端和数据库正常运行')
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
      setNotice('注册失败，请确认后端和数据库正常运行')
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
    try {
      const response = await fetch(`${API_BASE}/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        const savedUser = await response.json()
        upsertUser(savedUser)
        setNotice('个人资料已保存')
      } else {
        throw new Error('profile update failed')
      }
    } catch {
      setNotice('资料保存失败，请稍后重试')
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
      setDraftPost({
        title: '',
        body: '',
        categoryId: targetTeam.categoryId,
        teamId: targetTeam.id,
        tagsText: ''
      })
    }
    setEditingPostId(null)
    setComposeOpen(true)
  }

  const openEditPostModal = (post) => {
    const targetTeam = teamById(data, post.teamId)
    if (!targetTeam || targetTeam.leaderId !== currentUserId) {
      setNotice('仅队长可以编辑该队伍的招募令')
      return
    }
    setDraftPost({
      title: post.title,
      body: post.body,
      categoryId: post.categoryId,
      teamId: post.teamId,
      tagsText: (post.tags || []).join('、')
    })
    setEditingPostId(post.id)
    setComposeOpen(true)
  }

  const openCreateTeamModal = () => {
    setDraftTeam({
      name: '',
      categoryId: data.categories[0]?.id || 1,
      school: currentUser.school || '',
      competition: '',
      teacher: '',
      description: '',
      requirements: '',
      maxMembers: 4,
      status: '招募中'
    })
    setEditingTeamId(null)
    setTeamCreateOpen(true)
  }

  const openEditTeamModal = (team) => {
    if (team.leaderId !== currentUserId) {
      setNotice('仅队长可以修改队伍资料')
      return
    }
    setDraftTeam({
      name: team.name,
      categoryId: team.categoryId,
      school: team.school,
      competition: team.competition,
      teacher: team.teacher,
      description: team.description,
      requirements: team.requirements,
      maxMembers: team.maxMembers,
      status: team.status
    })
    setEditingTeamId(team.id)
    setTeamCreateOpen(true)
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
            : [savedAnnouncement, ...old.announcements]
        }))
        setAnnouncementOpen(false)
        setEditingAnnouncementId(null)
        setNotice(editingId ? '公告已更新' : '公告已发布')
      } else {
        throw new Error('announcement save failed')
      }
    } catch {
      setNotice('公告保存失败，请稍后重试')
    }
  }

  const deleteAnnouncement = async (announcementId) => {
    try {
      const response = await fetch(`${API_BASE}/announcements/${announcementId}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('announcement delete failed')
      }
      setData((old) => ({ ...old, announcements: old.announcements.filter((announcement) => announcement.id !== announcementId) }))
      setNotice('公告已删除')
    } catch {
      setNotice('公告删除失败，请稍后重试')
    }
  }

  const savePost = async () => {
    const editingId = editingPostId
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
    try {
      const response = await fetch(`${API_BASE}/posts${editingId ? `/${editingId}` : ''}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!response.ok) {
        throw new Error('post create failed')
      }
      const savedPost = await response.json()
      setData((old) => ({
        ...old,
        posts: editingId
          ? old.posts.map((post) => (post.id === savedPost.id ? savedPost : post))
          : [savedPost, ...old.posts],
        stats: editingId ? old.stats : { ...old.stats, postCount: old.stats.postCount + 1 }
      }))
      setPostResults((old) => (
        editingId
          ? old.map((post) => (post.id === savedPost.id ? savedPost : post))
          : [savedPost, ...old]
      ))
      setSelectedPostId(savedPost.id)
      setCategoryId(String(payload.categoryId))
      setQuery('')
      setView('posts')
      setComposeOpen(false)
      setEditingPostId(null)
      setNotice(editingId ? '招募帖已更新' : '招募帖已发布')
    } catch {
      setNotice(editingId ? '招募帖更新失败，请稍后重试' : '招募帖发布失败，请稍后重试')
    }
  }

  const deletePost = async (post) => {
    const targetTeam = teamById(data, post.teamId)
    if (!targetTeam || targetTeam.leaderId !== currentUserId) {
      setNotice('仅队长可以删除该队伍的招募令')
      return
    }
    if (!window.confirm(`确定删除「${post.title}」吗？`)) {
      return
    }
    try {
      const response = await fetch(`${API_BASE}/posts/${post.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('post delete failed')
      }
      setData((old) => ({
        ...old,
        posts: old.posts.filter((item) => item.id !== post.id),
        stats: { ...old.stats, postCount: Math.max(0, old.stats.postCount - 1) }
      }))
      setPostResults((old) => old.filter((item) => item.id !== post.id))
      setSelectedPostId(0)
      setNotice('招募帖已删除')
    } catch {
      setNotice('招募帖删除失败，请稍后重试')
    }
  }

  const saveTeam = async () => {
    const editingId = editingTeamId
    const payload = {
      name: draftTeam.name.trim(),
      leaderId: currentUserId,
      categoryId: Number(draftTeam.categoryId),
      school: draftTeam.school.trim() || currentUser.school || '未填写学校',
      competition: draftTeam.competition.trim(),
      teacher: draftTeam.teacher.trim(),
      description: draftTeam.description.trim(),
      requirements: draftTeam.requirements.trim(),
      maxMembers: Number(draftTeam.maxMembers) || 4,
      status: draftTeam.status
    }
    if (!payload.name || !payload.competition || !payload.description || !payload.requirements) {
      setNotice('请填写队伍名称、竞赛名称、简介和招募需求')
      return
    }
    try {
      const response = await fetch(`${API_BASE}/teams${editingId ? `/${editingId}` : ''}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!response.ok) {
        throw new Error('team create failed')
      }
      const savedTeam = await response.json()
      await refreshData()
      setTeamCreateOpen(false)
      setEditingTeamId(null)
      setView('teams')
      setDetailTeamId(savedTeam.id)
      setNotice(editingId ? '队伍资料已更新' : '队伍已创建')
    } catch {
      setNotice(editingId ? '队伍资料更新失败，请稍后重试' : '队伍创建失败，请稍后重试')
    }
  }

  const deleteTeam = async (team) => {
    if (team.leaderId !== currentUserId) {
      setNotice('仅队长可以解散队伍')
      return
    }
    if (!window.confirm(`确定解散「${team.name}」吗？关联招募帖、成员关系和申请记录都会删除。`)) {
      return
    }
    try {
      const response = await fetch(`${API_BASE}/teams/${team.id}?leaderId=${currentUserId}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('team delete failed')
      }
      await refreshData()
      setDetailTeamId((old) => (old === team.id ? null : old))
      setSelectedPostId((old) => {
        const selectedPost = data.posts.find((post) => post.id === old)
        return selectedPost?.teamId === team.id ? 0 : old
      })
      setNotice(`已解散「${team.name}」`)
    } catch {
      setNotice('解散队伍失败，请稍后重试')
    }
  }

  const leaveTeam = async (team) => {
    if (team.leaderId === currentUserId) {
      setNotice('队长不能直接退出队伍')
      return
    }
    if (!window.confirm(`确定退出「${team.name}」吗？`)) {
      return
    }
    try {
      const response = await fetch(`${API_BASE}/teams/${team.id}/members/${currentUserId}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('team leave failed')
      }
      await refreshData()
      setNotice(`已退出「${team.name}」`)
    } catch {
      setNotice('退出队伍失败，请稍后重试')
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
    try {
      const response = await fetch(`${API_BASE}/teams/${targetTeam.id}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!response.ok) {
        throw new Error('application submit failed')
      }
      const savedApplication = await response.json()
      setData((old) => ({
        ...old,
        applications: [savedApplication, ...old.applications],
        stats: {
          ...old.stats,
          applicationCount: old.stats.applicationCount + 1,
          pendingApplicationCount: old.stats.pendingApplicationCount + 1
        }
      }))
      setNotice(`已向「${targetTeam.name}」提交入队申请`)
    } catch {
      setNotice('入队申请提交失败，请稍后重试')
      return false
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
    try {
      const response = await fetch(`${API_BASE}/applications/${applicationId}/review`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      if (!response.ok) {
        throw new Error('application review failed')
      }
      await refreshData()
      setNotice(`申请已${status.replace('已', '')}`)
    } catch {
      setNotice('申请审核失败，请稍后重试')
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
        {loading && (
          <section className="work-surface">
            <div className="empty-state">正在连接数据库并加载数据</div>
          </section>
        )}

        {!loading && loadError && (
          <section className="work-surface">
            <div className="empty-state">{loadError}</div>
          </section>
        )}

        {!loading && !loadError && showSearch && (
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

        {!loading && !loadError && view === 'hall' && (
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

        {!loading && !loadError && view === 'posts' && (
          <PostsView
            data={data}
            currentUser={currentUser}
            posts={filteredPosts}
            categoryId={categoryId}
            setCategoryId={setCategoryId}
            selectedPost={selectedPost}
            selectedTeam={selectedTeam}
            setSelectedPostId={setSelectedPostId}
            openApplyModal={openApplyModal}
            openEditPostModal={openEditPostModal}
            deletePost={deletePost}
          />
        )}

        {!loading && !loadError && view === 'teams' && (
          <TeamsView
            data={data}
            currentUser={currentUser}
            reviewApplication={reviewApplication}
            openTeamDetail={openTeamDetail}
            openCreateTeamModal={openCreateTeamModal}
            openEditTeamModal={openEditTeamModal}
            leaveTeam={leaveTeam}
            deleteTeam={deleteTeam}
          />
        )}

        {!loading && !loadError && view === 'profile' && (
          <ProfileView
            data={data}
            currentUser={currentUser}
            updateProfile={updateProfile}
            uploadAvatar={uploadAvatar}
            openTeamDetail={openTeamDetail}
          />
        )}

        {!loading && !loadError && view === 'auth' && (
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

        {!loading && !loadError && view === 'admin' && (
          <AdminView
            data={data}
            openTeamDetail={openTeamDetail}
            openAnnouncementModal={openAnnouncementModal}
            deleteAnnouncement={deleteAnnouncement}
            onExitAdmin={exitAdmin}
          />
        )}

        {!loading && !loadError && composeOpen && (
          <PostComposeModal
            data={data}
            currentUser={currentUser}
            draftPost={draftPost}
            setDraftPost={setDraftPost}
            editing={Boolean(editingPostId)}
            savePost={savePost}
            onClose={() => {
              setComposeOpen(false)
              setEditingPostId(null)
            }}
          />
        )}

        {!loading && !loadError && teamCreateOpen && (
          <TeamCreateModal
            data={data}
            draftTeam={draftTeam}
            setDraftTeam={setDraftTeam}
            editing={Boolean(editingTeamId)}
            saveTeam={saveTeam}
            onClose={() => {
              setTeamCreateOpen(false)
              setEditingTeamId(null)
            }}
          />
        )}

        {!loading && !loadError && applyOpen && (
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

        {!loading && !loadError && detailTeam && (
          <TeamDetailModal
            data={data}
            team={detailTeam}
            onClose={() => setDetailTeamId(null)}
          />
        )}

        {!loading && !loadError && announcementOpen && (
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

        {!loading && !loadError && adminPasswordOpen && (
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
  currentUser,
  posts,
  categoryId,
  setCategoryId,
  selectedPost,
  selectedTeam,
  setSelectedPostId,
  openApplyModal,
  openEditPostModal,
  deletePost
}) {
  const leader = selectedTeam ? userById(data, selectedTeam.leaderId) : null
  const teamMembers = selectedTeam ? data.members.filter((member) => member.teamId === selectedTeam.id) : []
  const hasSelection = Boolean(selectedPost && selectedTeam)
  const canManageSelectedPost = Boolean(selectedPost && selectedTeam && selectedTeam.leaderId === currentUser.id)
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
              {canManageSelectedPost && (
                <>
                  <button className="secondary-button" onClick={() => openEditPostModal(selectedPost)}>
                    <Pencil size={18} />
                    编辑招募帖
                  </button>
                  <button className="secondary-button danger-button" onClick={() => deletePost(selectedPost)}>
                    <Trash2 size={18} />
                    删除招募帖
                  </button>
                </>
              )}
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

function PostComposeModal({ data, currentUser, draftPost, setDraftPost, editing, savePost, onClose }) {
  const managedTeams = data.teams.filter((team) => team.leaderId === currentUser.id)
  const selectedTeamId = managedTeams.some((team) => team.id === Number(draftPost.teamId)) ? draftPost.teamId : ''

  return (
    <ModalShell title={editing ? '编辑招募令' : '发布招募令'} eyebrow="组队广场" icon={<MessageSquarePlus size={20} />} size="wide-modal" onClose={onClose}>
      {managedTeams.length === 0 ? (
        <div className="empty-state">当前账号没有可发布招募令的队伍，请先创建队伍。</div>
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
            <button className="action-button compact-action" onClick={savePost} disabled={!selectedTeamId}>
              {editing ? <Save size={18} /> : <MessageSquarePlus size={18} />}
              {editing ? '保存招募令' : '发布招募令'}
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  )
}

function TeamCreateModal({ data, draftTeam, setDraftTeam, editing, saveTeam, onClose }) {
  return (
    <ModalShell title={editing ? '编辑队伍资料' : '创建队伍'} eyebrow="队伍空间" icon={<Users size={20} />} size="wide-modal" onClose={onClose}>
      <div className="form-grid">
        <div className="two-fields">
          <label>
            队伍名称
            <input value={draftTeam.name} onChange={(event) => setDraftTeam({ ...draftTeam, name: event.target.value })} />
          </label>
          <label>
            竞赛方向
            <select value={draftTeam.categoryId} onChange={(event) => setDraftTeam({ ...draftTeam, categoryId: Number(event.target.value) })}>
              {data.categories.map((category) => (
                <option value={category.id} key={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="two-fields">
          <label>
            学校
            <input value={draftTeam.school} onChange={(event) => setDraftTeam({ ...draftTeam, school: event.target.value })} />
          </label>
          <label>
            参赛项目
            <input value={draftTeam.competition} onChange={(event) => setDraftTeam({ ...draftTeam, competition: event.target.value })} />
          </label>
        </div>
        <div className="two-fields">
          <label>
            指导老师
            <input value={draftTeam.teacher} onChange={(event) => setDraftTeam({ ...draftTeam, teacher: event.target.value })} />
          </label>
          <label>
            队伍人数上限
            <input
              type="number"
              min="2"
              max="12"
              value={draftTeam.maxMembers}
              onChange={(event) => setDraftTeam({ ...draftTeam, maxMembers: event.target.value })}
            />
          </label>
        </div>
        <label>
          队伍简介
          <textarea rows={4} value={draftTeam.description} onChange={(event) => setDraftTeam({ ...draftTeam, description: event.target.value })} />
        </label>
        <label>
          招募需求
          <textarea rows={4} value={draftTeam.requirements} onChange={(event) => setDraftTeam({ ...draftTeam, requirements: event.target.value })} />
        </label>
        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>
            取消
          </button>
          <button className="action-button compact-action" onClick={saveTeam}>
            {editing ? <Save size={18} /> : <Users size={18} />}
            {editing ? '保存队伍资料' : '创建队伍'}
          </button>
        </div>
      </div>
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

function TeamsView({ data, currentUser, reviewApplication, openTeamDetail, openCreateTeamModal, openEditTeamModal, leaveTeam, deleteTeam }) {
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
          <button className="toolbar-button compact-toolbar" onClick={openCreateTeamModal}>
            <Users size={18} />
            创建队伍
          </button>
        </div>
        <div className="team-list">
          {myTeams.length === 0 && <div className="empty-state">暂未加入任何队伍</div>}
          {myTeams.map(({ member, team }) => {
            const isLeader = team.leaderId === currentUser.id
            return (
              <div className="team-row static-row" key={member.id}>
                <span>
                  <button className="team-link" onClick={() => openTeamDetail(team.id)}>
                    {team.name}
                  </button>
                  <small>{team.school} · {team.competition}</small>
                </span>
                <div className="team-row-actions">
                  <em>{member.teamRole}</em>
                  {!isLeader && (
                    <button className="icon-button danger" onClick={() => leaveTeam(team)} title="退出队伍">
                      <LogOut size={18} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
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
            <article className="team-mini-card managed-team-card" key={team.id}>
              <strong>{team.name}</strong>
              <span>{team.competition}</span>
              <span>{team.requirements}</span>
              <div className="managed-team-actions">
                <em>{team.status}</em>
                <div className="row-actions">
                  <button className="icon-button primary" onClick={() => openTeamDetail(team.id)} title="查看队伍">
                    <FileText size={18} />
                  </button>
                  <button className="icon-button" onClick={() => openEditTeamModal(team)} title="编辑队伍资料">
                    <Pencil size={18} />
                  </button>
                  <button className="icon-button danger" onClick={() => deleteTeam(team)} title="解散队伍">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </article>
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

createRoot(document.getElementById('root')).render(<App />)
