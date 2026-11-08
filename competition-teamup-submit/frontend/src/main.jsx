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
import { API_BASE, apiFetch, jsonHeaders } from './api'
import './styles.css'

const AUTH_USER_ID_KEY = 'competition-teamup.currentUserId'
const DIFY_CHATBOT_TOKEN = import.meta.env.VITE_DIFY_CHATBOT_TOKEN || 'ib3VxnSVVgS7lwyN'
const DIFY_CHATBOT_BASE_URL = stripTrailingSlash(import.meta.env.VITE_DIFY_CHATBOT_BASE_URL || 'http://localhost:8088')
const AGENT_CONTEXT_DOCKER_API_BASE = stripTrailingSlash(import.meta.env.VITE_AGENT_CONTEXT_DOCKER_API_BASE || 'http://host.docker.internal:8081/api')
const DIFY_CHATBOT_ENABLED = (import.meta.env.VITE_DIFY_CHATBOT_ENABLED || 'true') !== 'false'
const DIFY_CHATBOT_BUTTON_ID = 'dify-chatbot-bubble-button'
const DIFY_CHATBOT_FRAME_ID = 'dify-chatbot-bubble-window'
const DIFY_CHATBOT_RESIZE_HANDLE_ID = 'dify-chatbot-resize-handle'
const ModalCloseContext = React.createContext(null)
const GRADE_OPTIONS = ['2021级', '2022级', '2023级', '2024级', '2025级', '2026级', '研究生', '教师']
const TEAM_STATUS_OPTIONS = ['招募中', '暂停招募', '已满员']

const emptyData = {
  users: [],
  categories: [],
  teams: [],
  members: [],
  posts: [],
  applications: [],
  announcements: [],
  notifications: [],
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
  const initialUserId = readStoredUserId()
  const [data, setData] = React.useState(emptyData)
  const [loading, setLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState('')
  const [postResults, setPostResults] = React.useState([])
  const [postPage, setPostPage] = React.useState(1)
  const [postPageInfo, setPostPageInfo] = React.useState({ page: 1, size: 8, total: 0, totalPages: 1 })
  const [view, setView] = React.useState(initialUserId ? 'hall' : 'auth')
  const [query, setQuery] = React.useState('')
  const [searchText, setSearchText] = React.useState('')
  const [submittingAction, setSubmittingAction] = React.useState('')
  const [categoryId, setCategoryId] = React.useState('all')
  const [selectedPostId, setSelectedPostId] = React.useState(2)
  const [hallSort, setHallSort] = React.useState('new')
  const [currentUserId, setCurrentUserId] = React.useState(initialUserId)
  const [authMode, setAuthMode] = React.useState('login')
  const [notice, setNotice] = React.useState('')
  const [noticeLeaving, setNoticeLeaving] = React.useState(false)
  const deletingNotificationIdsRef = React.useRef(new Set())
  const deletedNotificationIdsRef = React.useRef(new Set())
  const [loginForm, setLoginForm] = React.useState({ username: '', password: '' })
  const [registerForm, setRegisterForm] = React.useState({ username: '', password: '', name: '', school: '', grade: '2024级' })
  const [composeOpen, setComposeOpen] = React.useState(false)
  const [editingPostId, setEditingPostId] = React.useState(null)
  const [teamCreateOpen, setTeamCreateOpen] = React.useState(false)
  const [editingTeamId, setEditingTeamId] = React.useState(null)
  const [applyOpen, setApplyOpen] = React.useState(false)
  const [applyTeamId, setApplyTeamId] = React.useState(null)
  const [detailTeamId, setDetailTeamId] = React.useState(null)
  const [profileUserId, setProfileUserId] = React.useState(null)
  const [profileTeamId, setProfileTeamId] = React.useState(null)
  const [postDetailId, setPostDetailId] = React.useState(null)
  const [announcementOpen, setAnnouncementOpen] = React.useState(false)
  const [editingAnnouncementId, setEditingAnnouncementId] = React.useState(null)
  const [categoryOpen, setCategoryOpen] = React.useState(false)
  const [editingCategoryId, setEditingCategoryId] = React.useState(null)
  const [announcementForm, setAnnouncementForm] = React.useState({
    title: '组队平台使用提醒',
    body: '请各位同学完善个人资料后再提交入队申请，队长可在队伍空间中审核申请。'
  })
  const [categoryForm, setCategoryForm] = React.useState({
    name: '',
    description: '',
    color: '#64748b'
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
    const targetView = currentUserId || nextView === 'auth' ? nextView : 'auth'
    if (nextView !== view) {
      setQuery('')
      setSearchText('')
    }
    setView(targetView)
  }

  const refreshData = React.useCallback(async () => {
    const response = await apiFetch('/bootstrap')
    if (!response.ok) {
      throw new Error('backend unavailable')
    }
    const payload = await response.json()
    const nextData = { ...emptyData, ...payload, notifications: payload.notifications || [] }
    setData(nextData)
    setPostResults(nextData.posts)
    setPostPageInfo({ page: 1, size: 8, total: nextData.posts.length, totalPages: Math.max(1, Math.ceil(nextData.posts.length / 8)) })
    setLoadError('')
    return nextData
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

  const currentUser = currentUserId ? data.users.find((user) => user.id === currentUserId) || guestUser : guestUser
  const isAuthenticated = Boolean(currentUserId && currentUser.id)
  const canAccessAdmin = hasAdminRole(currentUser)
  const canManageRoles = isSuperAdminRole(currentUser)
  const filteredPosts = postResults
  const hallPosts = postResults.slice(0, 6)
  const selectedPost = filteredPosts.find((post) => post.id === selectedPostId) || filteredPosts[0] || null
  const selectedTeam = selectedPost ? teamById(data, selectedPost.teamId) : null
  const applyTargetTeam = applyTeamId ? data.teams.find((team) => team.id === applyTeamId) : selectedTeam
  const detailTeam = detailTeamId ? data.teams.find((team) => team.id === detailTeamId) : null
  const profileUser = profileUserId ? data.users.find((user) => user.id === profileUserId) : null
  const profileTeam = profileTeamId ? data.teams.find((team) => team.id === profileTeamId) : null
  const detailPost = postDetailId ? data.posts.find((post) => post.id === postDetailId) : null
  const currentNotifications = (data.notifications || [])
    .filter((notification) => notification.userId === currentUser.id)
    .sort((left, right) => right.id - left.id)
  const showSearch = isAuthenticated && (view === 'hall' || view === 'posts')

  React.useEffect(() => {
    if (loading || loadError) {
      return
    }
    if (!currentUserId) {
      setView('auth')
      return
    }
    const storedUserExists = data.users.some((user) => user.id === currentUserId)
    if (!storedUserExists) {
      clearStoredUserId()
      setCurrentUserId(null)
      setView('auth')
      setNotice('登录状态已失效，请重新登录')
    }
  }, [currentUserId, data.users, loadError, loading])

  React.useEffect(() => {
    if (!loading && !loadError && view === 'admin' && !canAccessAdmin) {
      setView('hall')
      setNotice('当前账号没有管理员权限')
    }
  }, [canAccessAdmin, loadError, loading, view])

  React.useEffect(() => {
    if (view === 'posts') {
      setPostPage(1)
    }
  }, [categoryId, query, view])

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
    if (view === 'posts') {
      params.set('page', String(postPage))
      params.set('size', '8')
    }

    apiFetch(`${view === 'posts' ? '/posts/page' : '/posts'}?${params.toString()}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error('post search failed')
        }
        return response.json()
      })
      .then((payload) => {
        const posts = view === 'posts' ? payload.items || [] : payload
        setPostResults(posts)
        if (view === 'posts') {
          setPostPageInfo({
            page: payload.page || postPage,
            size: payload.size || 8,
            total: payload.total || 0,
            totalPages: payload.totalPages || 1
          })
          if (posts.length > 0 && !posts.some((post) => post.id === selectedPostId)) {
            setSelectedPostId(posts[0].id)
          }
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setNotice('搜索失败，请稍后重试')
        }
      })

    return () => controller.abort()
  }, [categoryId, hallSort, loadError, loading, postPage, query, selectedPostId, showSearch, view])

  React.useEffect(() => {
    if (loading || loadError || !currentUserId) {
      return undefined
    }
    const controller = new AbortController()
    apiFetch(`/recommendations?userId=${currentUserId}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error('recommendation fetch failed')
        }
        return response.json()
      })
      .then((recommendations) => {
        setData((old) => ({ ...old, recommendations: recommendations || [] }))
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setData((old) => ({ ...old, recommendations: [] }))
        }
      })

    return () => controller.abort()
  }, [currentUserId, data.applications.length, data.members.length, data.posts.length, loadError, loading])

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

  const finishAuthentication = (user, message) => {
    upsertUser(user)
    storeUserId(user.id)
    setCurrentUserId(user.id)
    setView('profile')
    setQuery('')
    setSearchText('')
    setNotice(message)
  }

  const submitSearch = (event) => {
    event.preventDefault()
    setPostPage(1)
    setQuery(searchText.trim())
  }

  const runSubmitting = async (key, task) => {
    if (submittingAction) {
      return undefined
    }
    setSubmittingAction(key)
    try {
      return await task()
    } finally {
      setSubmittingAction('')
    }
  }

  const closeSessionViews = () => {
    setComposeOpen(false)
    setTeamCreateOpen(false)
    setApplyOpen(false)
    setApplyTeamId(null)
    setDetailTeamId(null)
    setProfileUserId(null)
    setProfileTeamId(null)
    setPostDetailId(null)
    setAnnouncementOpen(false)
    setCategoryOpen(false)
  }

  const handleLogout = () => {
    clearStoredUserId()
    setCurrentUserId(null)
    closeSessionViews()
    setView('auth')
    setLoginForm({ username: '', password: '' })
    setNotice('已退出登录')
  }

  const handleLogin = async () => {
    const loginPayload = { username: loginForm.username.trim(), password: loginForm.password.trim() }
    if (!loginPayload.username || !loginPayload.password) {
      setNotice('请输入用户名和密码')
      return
    }
    return runSubmitting('login', async () => {
      try {
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        headers: jsonHeaders(),
        body: JSON.stringify(loginPayload)
      })
      if (!response.ok) {
        setNotice('用户名或密码错误')
        return
      }
      const user = await response.json()
      finishAuthentication(user, `已登录：${user.name}`)
      } catch {
        setNotice('登录失败，请确认后端和数据库正常运行')
      }
    })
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
    return runSubmitting('register', async () => {
      try {
      const response = await apiFetch('/auth/register', {
        method: 'POST',
        headers: jsonHeaders(),
        body: JSON.stringify(registerPayload)
      })
      if (!response.ok) {
        throw new Error('register failed')
      }
      const user = await response.json()
      finishAuthentication(user, `账号已创建：${user.name}`)
      } catch {
        setNotice('注册失败，请确认后端和数据库正常运行')
      }
    })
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
    return runSubmitting('profile', async () => {
      try {
      const response = await apiFetch(`/users/${currentUser.id}`, {
        method: 'PUT',
        headers: jsonHeaders(),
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
    })
  }

  const uploadAvatar = async (avatarBlob) => {
    const formData = new FormData()
    formData.append('file', avatarBlob, `avatar-${currentUser.id}.png`)
    const response = await apiFetch(`/users/${currentUser.id}/avatar`, {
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

  const openUserProfileModal = (userId, teamId = null) => {
    const targetUser = data.users.find((user) => user.id === Number(userId))
    if (!targetUser) {
      setNotice('未找到该用户资料')
      return
    }
    setProfileUserId(targetUser.id)
    setProfileTeamId(teamId)
  }

  const openPostDetailModal = (postId) => {
    const targetPost = data.posts.find((post) => post.id === Number(postId))
    if (!targetPost) {
      setNotice('未找到该招募令')
      return
    }
    setPostDetailId(targetPost.id)
  }

  const openAdminEntry = () => {
    if (!canAccessAdmin) {
      setNotice('当前账号没有管理员权限')
      return
    }
    switchView('admin')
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
    return runSubmitting('announcement', async () => {
      try {
      const response = await apiFetch(`/announcements${editingId ? `/${editingId}` : ''}?operatorId=${currentUserId}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: jsonHeaders(),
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
        setNotice(await responseMessage(response, '公告保存失败'))
        return
      }
      } catch {
        setNotice('公告保存失败，请稍后重试')
      }
    })
  }

  const deleteAnnouncement = async (announcement) => {
    const announcementId = typeof announcement === 'object' ? announcement.id : announcement
    const title = typeof announcement === 'object' ? announcement.title : '该公告'
    if (!window.confirm(`确定删除「${title}」吗？删除后首页公告区将不再展示。`)) {
      return
    }
    return runSubmitting(`announcement-delete-${announcementId}`, async () => {
      try {
      const response = await apiFetch(`/announcements/${announcementId}?operatorId=${currentUserId}`, { method: 'DELETE' })
      if (!response.ok) {
        setNotice(await responseMessage(response, '公告删除失败'))
        return
      }
      await refreshData()
      setNotice('公告已删除')
      } catch {
        setNotice('公告删除失败，请稍后重试')
      }
    })
  }

  const openCategoryModal = (category = null) => {
    if (category) {
      setEditingCategoryId(category.id)
      setCategoryForm({
        name: category.name,
        description: category.description,
        color: category.color || '#64748b'
      })
    } else {
      setEditingCategoryId(null)
      setCategoryForm({ name: '', description: '', color: '#64748b' })
    }
    setCategoryOpen(true)
  }

  const saveCategory = async () => {
    const editingId = editingCategoryId
    const payload = {
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim(),
      color: categoryForm.color || '#64748b'
    }
    if (!payload.name) {
      setNotice('请填写分类名称')
      return
    }
    return runSubmitting('category', async () => {
      try {
      const response = await apiFetch(`/categories${editingId ? `/${editingId}` : ''}?operatorId=${currentUserId}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: jsonHeaders(),
        body: JSON.stringify(payload)
      })
      if (!response.ok) {
        setNotice(await responseMessage(response, '分类保存失败'))
        return
      }
      await refreshData()
      setCategoryOpen(false)
      setEditingCategoryId(null)
      setNotice(editingId ? '分类已更新' : '分类已创建')
      } catch {
        setNotice('分类保存失败，请稍后重试')
      }
    })
  }

  const deleteCategory = async (category) => {
    if (!window.confirm(`确定删除「${category.name}」分类吗？已被队伍或招募令使用的分类不能删除。`)) {
      return
    }
    return runSubmitting(`category-delete-${category.id}`, async () => {
      try {
      const response = await apiFetch(`/categories/${category.id}?operatorId=${currentUserId}`, { method: 'DELETE' })
      if (!response.ok) {
        setNotice(await responseMessage(response, '分类删除失败'))
        return
      }
      await refreshData()
      setNotice('分类已删除')
      } catch {
        setNotice('分类删除失败，请稍后重试')
      }
    })
  }

  const updateUserRole = async (user, role) => {
    if (!canManageRoles) {
      setNotice('只有超级管理员可以发放管理员权限')
      return
    }
    if (isSuperAdminRole(user)) {
      setNotice('超级管理员身份只能在数据库中维护')
      return
    }
    const message = role === 'ADMIN'
      ? `确定将「${user.name}」设为管理员吗？`
      : `确定取消「${user.name}」的管理员权限吗？`
    if (!window.confirm(message)) {
      return
    }
    return runSubmitting(`role-${user.id}`, async () => {
      try {
      const response = await apiFetch(`/users/${user.id}/role?operatorId=${currentUserId}`, {
        method: 'PATCH',
        headers: jsonHeaders(),
        body: JSON.stringify({ role })
      })
      if (!response.ok) {
        setNotice(await responseMessage(response, '权限更新失败'))
        return
      }
      const savedUser = await response.json()
      upsertUser(savedUser)
      setNotice(role === 'ADMIN' ? '管理员权限已发放' : '管理员权限已取消')
      } catch {
        setNotice('权限更新失败，请稍后重试')
      }
    })
  }

  const markNotificationRead = async (notificationId) => {
    if (deletingNotificationIdsRef.current.has(notificationId) || deletedNotificationIdsRef.current.has(notificationId)) {
      return
    }
    setData((old) => ({
      ...old,
      notifications: (old.notifications || []).map((notification) => (
        notification.id === notificationId ? { ...notification, read: true, readAt: notification.readAt || notification.createdAt } : notification
      ))
    }))
    try {
      const response = await apiFetch(`/notifications/${notificationId}/read`, { method: 'PATCH' })
      if (!response.ok) {
        throw new Error('notification read failed')
      }
      const savedNotification = await response.json()
      setData((old) => ({
        ...old,
        notifications: (old.notifications || []).map((notification) => (
          notification.id === savedNotification.id ? savedNotification : notification
        ))
      }))
    } catch {
      if (deletingNotificationIdsRef.current.has(notificationId) || deletedNotificationIdsRef.current.has(notificationId)) {
        return
      }
      setNotice('通知状态更新失败，请稍后重试')
    }
  }

  const markAllNotificationsRead = async () => {
    if (!currentUserId) {
      return
    }
    try {
      const response = await apiFetch(`/notifications/read-all?userId=${currentUserId}`, { method: 'PATCH' })
      if (!response.ok) {
        throw new Error('notifications read failed')
      }
      const savedNotifications = await response.json()
      setData((old) => ({
        ...old,
        notifications: [
          ...(old.notifications || []).filter((notification) => notification.userId !== currentUserId),
          ...savedNotifications
        ]
      }))
    } catch {
      setNotice('通知状态更新失败，请稍后重试')
    }
  }

  const deleteNotification = async (notificationId) => {
    if (!currentUserId || deletingNotificationIdsRef.current.has(notificationId)) {
      return
    }
    deletingNotificationIdsRef.current.add(notificationId)
    try {
      const response = await apiFetch(`/notifications/${notificationId}?userId=${currentUserId}`, { method: 'DELETE' })
      if (!response.ok) {
        setNotice(await responseMessage(response, '通知删除失败'))
        return
      }
      deletedNotificationIdsRef.current.add(notificationId)
      setData((old) => ({
        ...old,
        notifications: (old.notifications || []).filter((notification) => notification.id !== notificationId)
      }))
    } catch {
      setNotice('通知删除失败，请稍后重试')
    } finally {
      deletingNotificationIdsRef.current.delete(notificationId)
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
    return runSubmitting('post', async () => {
      try {
      const response = await apiFetch(`/posts${editingId ? `/${editingId}` : ''}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: jsonHeaders(),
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
      setPostPage(1)
      setSelectedPostId(savedPost.id)
      setCategoryId(String(payload.categoryId))
      setQuery('')
      setSearchText('')
      setView('posts')
      setComposeOpen(false)
      setEditingPostId(null)
      setNotice(editingId ? '招募帖已更新' : '招募帖已发布')
      } catch {
        setNotice(editingId ? '招募帖更新失败，请稍后重试' : '招募帖发布失败，请稍后重试')
      }
    })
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
    return runSubmitting(`post-delete-${post.id}`, async () => {
      try {
      const response = await apiFetch(`/posts/${post.id}`, { method: 'DELETE' })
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
      setPostDetailId((old) => (old === post.id ? null : old))
      setNotice('招募帖已删除')
      } catch {
        setNotice('招募帖删除失败，请稍后重试')
      }
    })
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
    return runSubmitting('team', async () => {
      try {
      const response = await apiFetch(`/teams${editingId ? `/${editingId}` : ''}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: jsonHeaders(),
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
    })
  }

  const deleteTeam = async (team) => {
    if (team.leaderId !== currentUserId) {
      setNotice('仅队长可以解散队伍')
      return
    }
    if (!window.confirm(`确定解散「${team.name}」吗？关联招募帖、成员关系和申请记录都会删除。`)) {
      return
    }
    return runSubmitting(`team-delete-${team.id}`, async () => {
      try {
      const response = await apiFetch(`/teams/${team.id}?leaderId=${currentUserId}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('team delete failed')
      }
      await refreshData()
      setDetailTeamId((old) => (old === team.id ? null : old))
      setSelectedPostId((old) => {
        const selectedPost = data.posts.find((post) => post.id === old)
        return selectedPost?.teamId === team.id ? 0 : old
      })
      setPostDetailId((old) => {
        const openedPost = data.posts.find((post) => post.id === old)
        return openedPost?.teamId === team.id ? null : old
      })
      setNotice(`已解散「${team.name}」`)
      } catch {
        setNotice('解散队伍失败，请稍后重试')
      }
    })
  }

  const leaveTeam = async (team) => {
    if (team.leaderId === currentUserId) {
      setNotice('队长不能直接退出队伍')
      return
    }
    if (!window.confirm(`确定退出「${team.name}」吗？`)) {
      return
    }
    return runSubmitting(`team-leave-${team.id}`, async () => {
      try {
      const response = await apiFetch(`/teams/${team.id}/members/${currentUserId}?requesterId=${currentUserId}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('team leave failed')
      }
      await refreshData()
      setNotice(`已退出「${team.name}」`)
      } catch {
        setNotice('退出队伍失败，请稍后重试')
      }
    })
  }

  const kickTeamMember = async (team, user) => {
    if (!team || !user) {
      setNotice('未找到队伍或成员信息')
      return
    }
    if (team.leaderId !== currentUserId) {
      setNotice('仅队长可以移除队伍成员')
      return
    }
    if (team.leaderId === user.id) {
      setNotice('不能移除队长')
      return
    }
    if (!window.confirm(`确定将「${user.name}」移出「${team.name}」吗？移出后该成员将无法再访问队伍空间中的队伍记录。`)) {
      return
    }
    return runSubmitting(`member-kick-${team.id}-${user.id}`, async () => {
      try {
      const response = await apiFetch(`/teams/${team.id}/members/${user.id}?requesterId=${currentUserId}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('team member kick failed')
      }
      await refreshData()
      setProfileUserId(null)
      setProfileTeamId(null)
      setNotice(`已将「${user.name}」移出队伍`)
      } catch {
        setNotice('移除成员失败，请稍后重试')
      }
    })
  }

  const transferTeamLeader = async (team, user) => {
    if (!team || !user) {
      setNotice('未找到队伍或成员信息')
      return
    }
    if (team.leaderId !== currentUserId) {
      setNotice('仅当前队长可以转让队长')
      return
    }
    if (team.leaderId === user.id) {
      setNotice('该成员已经是队长')
      return
    }
    if (!window.confirm(`确定将「${team.name}」的队长转让给「${user.name}」吗？转让后你将变为普通成员，队伍资料和招募令管理权限会交给新队长。`)) {
      return
    }
    return runSubmitting(`leader-transfer-${team.id}`, async () => {
      try {
      const response = await apiFetch(`/teams/${team.id}/leader`, {
        method: 'PATCH',
        headers: jsonHeaders(),
        body: JSON.stringify({ requesterId: currentUserId, newLeaderId: user.id })
      })
      if (!response.ok) {
        throw new Error('leader transfer failed')
      }
      await refreshData()
      setProfileUserId(null)
      setProfileTeamId(null)
      setNotice(`已将「${team.name}」的队长转让给「${user.name}」`)
      } catch {
        setNotice('转让队长失败，请稍后重试')
      }
    })
  }

  const applyToTeam = async (teamId = selectedTeam?.id) => {
    const targetTeam = data.teams.find((team) => team.id === Number(teamId))
    if (!targetTeam) {
      setNotice('请先选择一个队伍')
      return false
    }
    const applicationState = teamApplicationState(data, currentUserId, targetTeam.id)
    if (!applicationState.canApply) {
      setNotice(applicationState.detail)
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
    return runSubmitting(`apply-${targetTeam.id}`, async () => {
      try {
      const response = await apiFetch(`/teams/${targetTeam.id}/applications`, {
        method: 'POST',
        headers: jsonHeaders(),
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
        return true
      } catch {
        setNotice('入队申请提交失败，请稍后重试')
        return false
      }
    })
  }

  const reviewApplication = async (applicationId, status) => {
    const targetApplication = data.applications.find((application) => application.id === applicationId)
    const targetTeam = targetApplication ? data.teams.find((team) => team.id === targetApplication.teamId) : null
    if (!targetApplication || targetTeam?.leaderId !== currentUserId) {
      setNotice('仅队长可以审核对应队伍的入队申请')
      return
    }
    const applicant = userById(data, targetApplication.userId)
    const message = status === '已拒绝'
      ? `确定拒绝「${applicant.name}」加入「${targetTeam.name}」的申请吗？`
      : `确定通过「${applicant.name}」加入「${targetTeam.name}」的申请吗？通过后会将其加入队伍成员。`
    if (!window.confirm(message)) {
      return
    }
    return runSubmitting(`application-review-${applicationId}`, async () => {
      try {
      const response = await apiFetch(`/applications/${applicationId}/review`, {
        method: 'PATCH',
        headers: jsonHeaders(),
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
    })
  }

  const deleteMyApplication = async (application) => {
    const targetTeam = teamById(data, application.teamId)
    const pending = application.status === '待审核'
    const message = pending
      ? `确定撤销对「${targetTeam.name}」的入队申请吗？`
      : `确定删除「${targetTeam.name}」的申请记录吗？这不会影响已加入的队伍成员关系。`
    if (!window.confirm(message)) {
      return
    }
    return runSubmitting(`application-delete-${application.id}`, async () => {
      try {
      const response = await apiFetch(`/applications/${application.id}?userId=${currentUserId}`, { method: 'DELETE' })
      if (!response.ok) {
        setNotice(await responseMessage(response, pending ? '申请撤销失败' : '申请记录删除失败'))
        return
      }
      await refreshData()
      setNotice(pending ? '入队申请已撤销' : '申请记录已删除')
      } catch {
        setNotice(pending ? '申请撤销失败，请稍后重试' : '申请记录删除失败，请稍后重试')
      }
    })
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
            {isAuthenticated ? (
              <>
                <button className="user-identity-button" onClick={() => switchView('profile')} title="进入个人中心">
                  <span className="header-avatar">
                    <AvatarContent user={currentUser} />
                  </span>
                  <strong>{currentUser.name}</strong>
                </button>
                <button className="admin-link" onClick={handleLogout}>
                  <LogOut size={16} />
                  退出登录
                </button>
                {canAccessAdmin && (
                  <button className="admin-link" onClick={openAdminEntry}>
                    <ShieldCheck size={16} />
                    管理员后台
                  </button>
                )}
              </>
            ) : null}
          </div>
        </div>

        <div className="campus-banner">
          <div>
            <h1>{viewTitle(isAuthenticated ? view : 'auth')}</h1>
            <span>{viewSubtitle(isAuthenticated ? view : 'auth')}</span>
          </div>
        </div>

        {isAuthenticated && (
          <nav className="nav-list" aria-label="主导航">
            <NavButton active={view === 'hall'} icon={<LayoutDashboard />} label="首页" onClick={() => switchView('hall')} />
            <NavButton active={view === 'posts'} icon={<FileText />} label="组队广场" onClick={() => switchView('posts')} />
            <NavButton active={view === 'teams'} icon={<Users />} label="队伍空间" onClick={() => switchView('teams')} />
          </nav>
        )}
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
            <form className="search-box" onSubmit={submitSearch}>
              <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="搜索比赛、学校、队伍、帖子或技能" />
              <button className="search-submit" type="submit" title="搜索" aria-label="搜索">
                <Search size={18} />
              </button>
            </form>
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

        {!loading && !loadError && isAuthenticated && view === 'hall' && (
          <HallView
            data={data}
            posts={hallPosts}
            query={query}
            notifications={currentNotifications}
            hallSort={hallSort}
            setHallSort={setHallSort}
            markNotificationRead={markNotificationRead}
            deleteNotification={deleteNotification}
            onOpenPost={(post) => {
              setSelectedPostId(post.id)
              setCategoryId('all')
              switchView('posts')
            }}
          />
        )}

        {!loading && !loadError && isAuthenticated && view === 'posts' && (
          <PostsView
            data={data}
            currentUser={currentUser}
            posts={filteredPosts}
            categoryId={categoryId}
            setCategoryId={setCategoryId}
            query={query}
            postPageInfo={postPageInfo}
            setPostPage={setPostPage}
            selectedPost={selectedPost}
            selectedTeam={selectedTeam}
            setSelectedPostId={setSelectedPostId}
            openApplyModal={openApplyModal}
            openUserProfileModal={openUserProfileModal}
          />
        )}

        {!loading && !loadError && isAuthenticated && view === 'teams' && (
          <TeamsView
            data={data}
            currentUser={currentUser}
            reviewApplication={reviewApplication}
            deleteMyApplication={deleteMyApplication}
            openTeamDetail={openTeamDetail}
            openCreateTeamModal={openCreateTeamModal}
            openEditTeamModal={openEditTeamModal}
            openComposeModal={openComposeModal}
            openEditPostModal={openEditPostModal}
            openPostDetailModal={openPostDetailModal}
            leaveTeam={leaveTeam}
            deleteTeam={deleteTeam}
            deletePost={deletePost}
            submittingAction={submittingAction}
          />
        )}

        {!loading && !loadError && isAuthenticated && view === 'profile' && (
          <ProfileView
            data={data}
            currentUser={currentUser}
            updateProfile={updateProfile}
            uploadAvatar={uploadAvatar}
            openTeamDetail={openTeamDetail}
            isSaving={submittingAction === 'profile'}
          />
        )}

        {!loading && !loadError && (!isAuthenticated || view === 'auth') && (
          <AuthView
            authMode={authMode}
            setAuthMode={setAuthMode}
            loginForm={loginForm}
            setLoginForm={setLoginForm}
            registerForm={registerForm}
            setRegisterForm={setRegisterForm}
            handleLogin={handleLogin}
            handleRegister={handleRegister}
            submittingAction={submittingAction}
          />
        )}

        {!loading && !loadError && isAuthenticated && canAccessAdmin && view === 'admin' && (
          <AdminView
            data={data}
            currentUser={currentUser}
            openTeamDetail={openTeamDetail}
            openAnnouncementModal={openAnnouncementModal}
            deleteAnnouncement={deleteAnnouncement}
            openCategoryModal={openCategoryModal}
            deleteCategory={deleteCategory}
            updateUserRole={updateUserRole}
            submittingAction={submittingAction}
          />
        )}

        {!loading && !loadError && isAuthenticated && composeOpen && (
          <PostComposeModal
            data={data}
            currentUser={currentUser}
            draftPost={draftPost}
            setDraftPost={setDraftPost}
            editing={Boolean(editingPostId)}
            savePost={savePost}
            saving={submittingAction === 'post'}
            onClose={() => {
              setComposeOpen(false)
              setEditingPostId(null)
            }}
          />
        )}

        {!loading && !loadError && isAuthenticated && teamCreateOpen && (
          <TeamCreateModal
            data={data}
            draftTeam={draftTeam}
            setDraftTeam={setDraftTeam}
            editing={Boolean(editingTeamId)}
            saveTeam={saveTeam}
            saving={submittingAction === 'team'}
            onClose={() => {
              setTeamCreateOpen(false)
              setEditingTeamId(null)
            }}
          />
        )}

        {!loading && !loadError && isAuthenticated && applyOpen && (
          <ApplyModal
            team={applyTargetTeam}
            currentUser={currentUser}
            draftApplication={draftApplication}
            setDraftApplication={setDraftApplication}
            submitting={submittingAction === `apply-${applyTargetTeam?.id}`}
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

        {!loading && !loadError && isAuthenticated && detailTeam && (
          <TeamDetailModal
            data={data}
            currentUser={currentUser}
            team={detailTeam}
            openUserProfileModal={openUserProfileModal}
            openPostDetailModal={openPostDetailModal}
            onClose={() => setDetailTeamId(null)}
          />
        )}

        {!loading && !loadError && isAuthenticated && profileUser && (
          <UserProfileModal
            data={data}
            user={profileUser}
            team={profileTeam}
            currentUser={currentUser}
            kickTeamMember={kickTeamMember}
            transferTeamLeader={transferTeamLeader}
            submittingAction={submittingAction}
            onClose={() => {
              setProfileUserId(null)
              setProfileTeamId(null)
            }}
          />
        )}

        {!loading && !loadError && isAuthenticated && detailPost && (
          <RecruitPostDetailModal
            data={data}
            currentUser={currentUser}
            post={detailPost}
            openApplyModal={openApplyModal}
            openEditPostModal={openEditPostModal}
            deletePost={deletePost}
            openUserProfileModal={openUserProfileModal}
            submittingAction={submittingAction}
            onClose={() => setPostDetailId(null)}
          />
        )}

        {!loading && !loadError && isAuthenticated && announcementOpen && (
          <AnnouncementModal
            editing={Boolean(editingAnnouncementId)}
            announcementForm={announcementForm}
            setAnnouncementForm={setAnnouncementForm}
            onSave={saveAnnouncement}
            saving={submittingAction === 'announcement'}
            onClose={() => {
              setAnnouncementOpen(false)
              setEditingAnnouncementId(null)
            }}
          />
        )}

        {!loading && !loadError && isAuthenticated && categoryOpen && (
          <CategoryModal
            editing={Boolean(editingCategoryId)}
            categoryForm={categoryForm}
            setCategoryForm={setCategoryForm}
            onSave={saveCategory}
            saving={submittingAction === 'category'}
            onClose={() => {
              setCategoryOpen(false)
              setEditingCategoryId(null)
            }}
          />
        )}

      </main>
      <DifyChatbot currentUser={currentUser} isAuthenticated={isAuthenticated} />
    </div>
  )
}

function DifyChatbot({ currentUser, isAuthenticated }) {
  React.useEffect(() => {
    if (!DIFY_CHATBOT_ENABLED || !DIFY_CHATBOT_TOKEN || !DIFY_CHATBOT_BASE_URL) {
      return undefined
    }

    let cancelled = false
    let script = null
    removeDifyChatbotElements()

    async function mountChatbot() {
      const inputs = await agentContextInputs(currentUser, isAuthenticated)
      if (cancelled) {
        return
      }

      window.difyChatbotConfig = {
        token: DIFY_CHATBOT_TOKEN,
        baseUrl: DIFY_CHATBOT_BASE_URL,
        dynamicScript: true,
        inputs,
        systemVariables: isAuthenticated ? { user_id: String(currentUser.id) } : {},
        userVariables: isAuthenticated
          ? cleanObject({
              name: currentUser.name || currentUser.username,
              avatar_url: publicAvatarUrl(currentUser.avatar)
            })
          : {}
      }

      script = document.createElement('script')
      script.id = DIFY_CHATBOT_TOKEN
      script.src = `${DIFY_CHATBOT_BASE_URL}/embed.min.js`
      script.defer = true
      document.body.appendChild(script)
    }

    mountChatbot()

    return () => {
      cancelled = true
      script?.remove()
      removeDifyChatbotElements()
      if (window.difyChatbotConfig?.token === DIFY_CHATBOT_TOKEN) {
        delete window.difyChatbotConfig
      }
    }
  }, [currentUser.avatar, currentUser.id, currentUser.name, currentUser.username, isAuthenticated])

  React.useEffect(() => {
    if (!DIFY_CHATBOT_ENABLED) {
      return undefined
    }

    let activeFrame = null
    let cleanupResizeHandle = null

    function connectResizeHandle() {
      const frame = document.getElementById(DIFY_CHATBOT_FRAME_ID)
      if (frame === activeFrame) {
        return
      }

      cleanupResizeHandle?.()
      activeFrame = frame
      cleanupResizeHandle = frame ? attachDifyChatbotResizeHandle(frame) : null
    }

    const observer = new MutationObserver(connectResizeHandle)
    observer.observe(document.body, { childList: true, subtree: true })
    connectResizeHandle()

    return () => {
      observer.disconnect()
      cleanupResizeHandle?.()
    }
  }, [])

  return null
}

function NavButton({ active, icon, label, onClick }) {
  return (
    <button className={active ? 'nav-item active' : 'nav-item'} onClick={onClick} title={label}>
      {React.cloneElement(icon, { size: 18 })}
      <span>{label}</span>
    </button>
  )
}

function HallView({ data, posts, query, notifications, hallSort, setHallSort, markNotificationRead, deleteNotification, onOpenPost }) {
  const unreadCount = notifications.filter((notification) => !notification.read).length
  const [selectedAnnouncement, setSelectedAnnouncement] = React.useState(null)
  const hasSearch = Boolean(query.trim())
  const recommendedItems = (data.recommendations || [])
    .map((recommendation) => ({
      recommendation,
      post: data.posts.find((post) => post.id === recommendation.postId),
      team: data.teams.find((team) => team.id === recommendation.teamId)
    }))
    .filter((item) => item.post && item.team)
    .slice(0, 4)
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
          {posts.length === 0 && (
            <div className="empty-state table-empty">
              {hasSearch ? '没有找到符合搜索条件的招募信息' : '暂无招募信息，队长可以先创建队伍并发布招募令'}
            </div>
          )}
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
        <div className="recommendation-block main-recommendation-block">
          <div className="recommendation-heading">
            <div>
              <h2>推荐队伍</h2>
              <span>{recommendedItems.length > 0 ? '按你的资料、申请状态和队伍招募状态推荐招募令' : '完善兴趣和技能后会更准确'}</span>
            </div>
            <Sparkles size={22} />
          </div>
          <div className="recommendation-list main-recommendation-list">
            {recommendedItems.length === 0 && <div className="empty-state">暂无可推荐的招募令</div>}
            {recommendedItems.map(({ recommendation, post, team }) => (
              <button className="recommendation-row" key={`${recommendation.teamId}-${recommendation.postId}`} onClick={() => onOpenPost(post)}>
                <span className="recommendation-main">
                  <strong>{post.title}</strong>
                  <small>{recommendation.reasons.join('、') || post.body}</small>
                </span>
                <span className="recommendation-meta">
                  <b>{categoryName(data, post.categoryId)}</b>
                  <small>{team.school}</small>
                </span>
                <span className="recommendation-meta">
                  <b>{team.name}</b>
                  <small>{memberCount(data, team.id)}/{team.maxMembers} 人</small>
                </span>
                <span className="match-score">
                  匹配 {recommendation.score}
                </span>
                <ChevronRight size={18} />
              </button>
            ))}
          </div>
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
          {data.announcements.length === 0 && <div className="empty-state">暂无平台公告</div>}
          {data.announcements.map((announcement) => (
            <button className="announcement-item" key={announcement.id} onClick={() => setSelectedAnnouncement(announcement)}>
              <strong>{announcement.title}</strong>
              <p>{announcement.body}</p>
              <time>{announcement.publishedAt}</time>
            </button>
          ))}
        </div>
        <div className="notification-block">
          <div className="section-heading compact-heading">
            <div>
              <h2>站内通知</h2>
              <span>{unreadCount > 0 ? `${unreadCount} 条未读` : '暂无未读通知'}</span>
            </div>
          </div>
          <div className="notification-list">
            {notifications.length === 0 && <div className="empty-state">暂无站内通知</div>}
            {notifications.map((notification) => (
              <article
                className={notification.read ? 'notification-item' : 'notification-item unread'}
                key={notification.id}
                onMouseEnter={() => {
                  if (!notification.read) {
                    markNotificationRead(notification.id)
                  }
                }}
              >
                <button className="notification-content" onClick={() => markNotificationRead(notification.id)}>
                  <strong>{notification.title}</strong>
                  <span>{notification.body}</span>
                  <time>{notification.createdAt}</time>
                </button>
                <button
                  className="notification-delete"
                  onClick={(event) => {
                    event.stopPropagation()
                    deleteNotification(notification.id)
                  }}
                  title="删除通知"
                  aria-label="删除通知"
                >
                  <X size={15} />
                </button>
              </article>
            ))}
          </div>
        </div>
      </aside>
      {selectedAnnouncement && (
        <AnnouncementDetailModal announcement={selectedAnnouncement} onClose={() => setSelectedAnnouncement(null)} />
      )}
    </section>
  )
}

function AnnouncementDetailModal({ announcement, onClose }) {
  return (
    <ModalShell title={announcement.title} eyebrow={`平台公告 · ${announcement.publishedAt || '未记录发布时间'}`} icon={<Bell size={20} />} size="wide-modal" onClose={onClose}>
      <div className="announcement-detail">
        <p>{announcement.body}</p>
        <div className="modal-actions">
          <ModalCloseButton>
            关闭
          </ModalCloseButton>
        </div>
      </div>
    </ModalShell>
  )
}

function PostsView({
  data,
  currentUser,
  posts,
  categoryId,
  setCategoryId,
  query,
  postPageInfo,
  setPostPage,
  selectedPost,
  selectedTeam,
  setSelectedPostId,
  openApplyModal,
  openUserProfileModal
}) {
  const leader = selectedTeam ? userById(data, selectedTeam.leaderId) : null
  const teamMembers = selectedTeam ? data.members.filter((member) => member.teamId === selectedTeam.id) : []
  const hasSelection = Boolean(selectedPost && selectedTeam)
  const alreadyInSelectedTeam = Boolean(selectedTeam && (
    selectedTeam.leaderId === currentUser.id ||
    data.members.some((member) => member.teamId === selectedTeam.id && member.userId === currentUser.id)
  ))
  const applicationState = selectedTeam ? teamApplicationState(data, currentUser.id, selectedTeam.id) : null
  const hasActiveFilter = Boolean(query.trim() || categoryId !== 'all')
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
          <span>共 {postPageInfo.total} 条招募帖</span>
        </div>
        <div className="post-list">
          {posts.length === 0 && (
            <div className="empty-state">
              {hasActiveFilter ? '没有找到符合筛选条件的招募信息' : '暂无招募信息，队长可以先发布招募令'}
            </div>
          )}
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
        <div className="pager">
          <button className="secondary-button compact-toolbar" onClick={() => setPostPage((page) => Math.max(1, page - 1))} disabled={postPageInfo.page <= 1}>
            上一页
          </button>
          <span>{postPageInfo.page} / {postPageInfo.totalPages}</span>
          <button
            className="secondary-button compact-toolbar"
            onClick={() => setPostPage((page) => Math.min(postPageInfo.totalPages, page + 1))}
            disabled={postPageInfo.page >= postPageInfo.totalPages}
          >
            下一页
          </button>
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
              <span className="status-text neutral">{selectedPost.status}</span>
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
              <span className={teamStatusTextClass(selectedTeam.status)}>{selectedTeam.status}</span>
            </div>
            <div className="team-meta compact-meta">
              <span>
                队长：
                <button className="inline-link" onClick={() => openUserProfileModal(leader.id, selectedTeam.id)}>
                  {leader.name}
                </button>
              </span>
              <span>指导老师：{selectedTeam.teacher}</span>
              <span>人数：{teamMembers.length}/{selectedTeam.maxMembers}</span>
              <span>学校：{selectedTeam.school}</span>
            </div>
            {applicationState && <ApplicationStatusStrip state={applicationState} />}
            <div className="requirement-box">
              <strong>队伍简介</strong>
              <span>{selectedTeam.description}</span>
            </div>
            <div className="requirement-box">
              <strong>招募需求</strong>
              <span>{selectedTeam.requirements}</span>
            </div>
            <div className="detail-actions">
              {!alreadyInSelectedTeam && applicationState?.canApply && (
                <button className="action-button compact-action" onClick={() => openApplyModal(selectedTeam.id)}>
                  <ClipboardList size={18} />
                  申请加入该队伍
                </button>
              )}
              {!applicationState?.canApply && applicationState && (
                <span className="muted-line">{applicationState.detail}</span>
              )}
            </div>
          </>
        )}
      </section>
    </section>
  )
}

function ModalShell({ title, eyebrow, icon, size = '', onClose, children }) {
  const [closing, setClosing] = React.useState(false)
  const closeTimerRef = React.useRef(null)

  const requestClose = (afterClose) => {
    if (closing) {
      return
    }
    setClosing(true)
    closeTimerRef.current = window.setTimeout(() => {
      onClose()
      if (typeof afterClose === 'function') {
        afterClose()
      }
    }, 150)
  }

  React.useEffect(() => () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  React.useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        requestClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  })

  return (
    <div
      className={`modal-backdrop${closing ? ' is-closing' : ''}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          requestClose()
        }
      }}
    >
      <ModalCloseContext.Provider value={requestClose}>
        <section className={`modal-card ${size}`} role="dialog" aria-modal="true" aria-label={title}>
          <div className="modal-header">
            <div>
              {eyebrow && <p className="eyebrow">{eyebrow}</p>}
              <h2>{title}</h2>
            </div>
            <div className="modal-tools">
              {icon}
              <button className="icon-button" onClick={() => requestClose()} title="关闭">
                <X size={18} />
              </button>
            </div>
          </div>
          {children}
        </section>
      </ModalCloseContext.Provider>
    </div>
  )
}

function ModalCloseButton({ className = 'secondary-button', afterClose, children }) {
  const requestClose = React.useContext(ModalCloseContext)
  return (
    <button className={className} type="button" onClick={() => requestClose?.(afterClose)}>
      {children}
    </button>
  )
}

function ApplicationStatusStrip({ state }) {
  return (
    <div className="application-status-strip">
      <span className={statusTextClass(state.tone)}>{state.label}</span>
      <small>{state.detail}</small>
    </div>
  )
}

function PostComposeModal({ data, currentUser, draftPost, setDraftPost, editing, savePost, saving, onClose }) {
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
            <ModalCloseButton>
              取消
            </ModalCloseButton>
            <button className="action-button compact-action" onClick={savePost} disabled={!selectedTeamId || saving}>
              {editing ? <Save size={18} /> : <MessageSquarePlus size={18} />}
              {saving ? '处理中' : editing ? '保存招募令' : '发布招募令'}
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  )
}

function TeamCreateModal({ data, draftTeam, setDraftTeam, editing, saveTeam, saving, onClose }) {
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
          队伍状态
          <select value={draftTeam.status} onChange={(event) => setDraftTeam({ ...draftTeam, status: event.target.value })}>
            {TEAM_STATUS_OPTIONS.map((status) => (
              <option value={status} key={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label>
          队伍简介
          <textarea rows={4} value={draftTeam.description} onChange={(event) => setDraftTeam({ ...draftTeam, description: event.target.value })} />
        </label>
        <label>
          招募需求
          <textarea rows={4} value={draftTeam.requirements} onChange={(event) => setDraftTeam({ ...draftTeam, requirements: event.target.value })} />
        </label>
        <div className="modal-actions">
          <ModalCloseButton>
            取消
          </ModalCloseButton>
          <button className="action-button compact-action" onClick={saveTeam} disabled={saving}>
            {editing ? <Save size={18} /> : <Users size={18} />}
            {saving ? '处理中' : editing ? '保存队伍资料' : '创建队伍'}
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

function ApplyModal({ team, currentUser, draftApplication, setDraftApplication, submitting, onSubmit, onClose }) {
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
            <span className={teamStatusTextClass(team.status)}>{team.status}</span>
          </div>
          <label>
            申请内容
            <textarea value={draftApplication} onChange={(event) => setDraftApplication(event.target.value)} rows={6} />
          </label>
          <div className="modal-actions">
            <ModalCloseButton>
              取消
            </ModalCloseButton>
            <button className="action-button compact-action" onClick={onSubmit} disabled={!draftApplication.trim() || submitting}>
              <ClipboardList size={18} />
              {submitting ? '提交中' : '提交申请'}
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  )
}

function TeamDetailModal({ data, currentUser, team, openUserProfileModal, openPostDetailModal, onClose }) {
  const leader = userById(data, team.leaderId)
  const members = data.members.filter((member) => member.teamId === team.id)
  const relatedPosts = data.posts.filter((post) => post.teamId === team.id)
  const applicationState = teamApplicationState(data, currentUser.id, team.id)

  return (
    <ModalShell title={team.name} eyebrow={`${categoryName(data, team.categoryId)} · ${team.school}`} icon={<Users size={20} />} size="wide-modal" onClose={onClose}>
      <div className="team-detail">
        <div className="linked-team team-detail-hero">
          <div>
            <p className="eyebrow">参赛信息</p>
            <strong>{team.competition}</strong>
            <span>指导老师：{team.teacher}</span>
          </div>
          <span className={teamStatusTextClass(team.status)}>{team.status}</span>
        </div>

        <div className="team-meta team-detail-meta">
          <span>
            队长：
            <button className="inline-link" onClick={() => openUserProfileModal(leader.id, team.id)}>
              {leader.name}
            </button>
          </span>
          <span>学校：{team.school}</span>
          <span>人数：{members.length}/{team.maxMembers}</span>
          <span>创建时间：{team.createdAt}</span>
        </div>
        <ApplicationStatusStrip state={applicationState} />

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
          {members.length === 0 && <div className="empty-state">暂无队伍成员</div>}
          {members.map((member) => {
            const user = userById(data, member.userId)
            return (
              <div className="team-member-row" key={member.id}>
                <div className="avatar">
                  <AvatarContent user={user} />
                </div>
                <span>
                  <button className="team-link" onClick={() => openUserProfileModal(user.id, team.id)}>
                    {user.name}
                  </button>
                  <small>{user.school} · {user.major}</small>
                </span>
                <em className={teamRoleTextClass(member.teamRole)}>{member.teamRole}</em>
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
            <button className="related-post-row" key={post.id} onClick={() => openPostDetailModal(post.id)}>
              <strong>{post.title}</strong>
              <span>{post.createdAt}</span>
            </button>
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
          <span className={applicationStatusTextClass(application.status)}>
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
          <ModalCloseButton>
            关闭
          </ModalCloseButton>
        </div>
      </div>
    </ModalShell>
  )
}

function UserProfileModal({ data, user, team, currentUser, kickTeamMember, transferTeamLeader, submittingAction, onClose }) {
  const membership = team ? data.members.find((member) => member.teamId === team.id && member.userId === user.id) : null
  const canKick = Boolean(team && membership && team.leaderId === currentUser.id && user.id !== team.leaderId)
  const canTransferLeader = canKick

  return (
    <ModalShell title={`${user.name}的个人资料`} eyebrow={team ? `${team.name} · ${membership?.teamRole || '成员资料'}` : user.username} icon={<FileText size={20} />} size="wide-modal" onClose={onClose}>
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
          {membership && <span className={teamRoleTextClass(membership.teamRole)}>{membership.teamRole}</span>}
        </div>

        <div className="profile-summary-grid">
          <div>
            <strong>联系方式</strong>
            <span>{user.contact || '未填写'}</span>
          </div>
          <div>
            <strong>学校专业</strong>
            <span>{user.school} · {user.major}</span>
          </div>
          <div>
            <strong>年级</strong>
            <span>{user.grade || '未填写'}</span>
          </div>
          <div>
            <strong>账号</strong>
            <span>{user.username}</span>
          </div>
        </div>

        <div className="requirement-box">
          <strong>个人简介</strong>
          <span>{user.bio || '暂无个人简介'}</span>
        </div>
        <div className="requirement-box">
          <strong>技能描述</strong>
          <span>{user.skills || '暂无技能描述'}</span>
        </div>
        <div className="requirement-box">
          <strong>招募/求队友描述</strong>
          <span>{user.recruitNote || '暂无描述'}</span>
        </div>

        <div className="tag-line big-tags">
          {(user.skillTags || []).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
          {(user.interests || []).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>

        <div className="modal-actions">
          {canTransferLeader && (
            <button className="secondary-button" onClick={() => transferTeamLeader(team, user)} disabled={submittingAction === `leader-transfer-${team.id}`}>
              <ShieldCheck size={18} />
              {submittingAction === `leader-transfer-${team.id}` ? '转让中' : '转让队长'}
            </button>
          )}
          {canKick && (
            <button className="secondary-button danger-button" onClick={() => kickTeamMember(team, user)} disabled={submittingAction === `member-kick-${team.id}-${user.id}`}>
              <LogOut size={18} />
              {submittingAction === `member-kick-${team.id}-${user.id}` ? '移出中' : '移出队伍'}
            </button>
          )}
          <ModalCloseButton>
            关闭
          </ModalCloseButton>
        </div>
      </div>
    </ModalShell>
  )
}

function RecruitPostDetailModal({ data, currentUser, post, openApplyModal, openEditPostModal, deletePost, openUserProfileModal, submittingAction, onClose }) {
  const team = teamById(data, post.teamId)
  const leader = userById(data, team.leaderId)
  const teamMembers = data.members.filter((member) => member.teamId === team.id)
  const alreadyInTeam = team.leaderId === currentUser.id || data.members.some((member) => member.teamId === team.id && member.userId === currentUser.id)
  const canManagePost = team.leaderId === currentUser.id
  const applicationState = teamApplicationState(data, currentUser.id, team.id)

  return (
    <ModalShell title={post.title} eyebrow={`${categoryName(data, post.categoryId)} · ${post.createdAt}`} icon={<FileText size={20} />} size="wide-modal" onClose={onClose}>
      <div className="team-detail">
        <p className="body-copy">{post.body}</p>
        <div className="tag-line">
          {post.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="linked-team">
          <div>
            <p className="eyebrow">关联队伍</p>
            <strong>{team.name}</strong>
            <span>{team.competition}</span>
          </div>
          <span className={teamStatusTextClass(team.status)}>{team.status}</span>
        </div>
        <div className="team-meta compact-meta">
          <span>
            队长：
            <button className="inline-link" onClick={() => openUserProfileModal(leader.id, team.id)}>
              {leader.name}
            </button>
          </span>
          <span>指导老师：{team.teacher}</span>
          <span>人数：{teamMembers.length}/{team.maxMembers}</span>
          <span>学校：{team.school}</span>
        </div>
        <ApplicationStatusStrip state={applicationState} />
        <div className="requirement-box">
          <strong>招募需求</strong>
          <span>{team.requirements}</span>
        </div>
        <div className="modal-actions">
          {!alreadyInTeam && applicationState.canApply && (
            <ModalCloseButton className="action-button compact-action" afterClose={() => openApplyModal(team.id)}>
              <ClipboardList size={18} />
              申请加入该队伍
            </ModalCloseButton>
          )}
          {!applicationState.canApply && (
            <span className="muted-line">{applicationState.detail}</span>
          )}
          {canManagePost && (
            <>
              <ModalCloseButton className="secondary-button" afterClose={() => openEditPostModal(post)}>
                <Pencil size={18} />
                编辑招募令
              </ModalCloseButton>
              <button className="secondary-button danger-button" onClick={() => deletePost(post)} disabled={submittingAction === `post-delete-${post.id}`}>
                <Trash2 size={18} />
                {submittingAction === `post-delete-${post.id}` ? '删除中' : '删除招募令'}
              </button>
            </>
          )}
          <ModalCloseButton>
            关闭
          </ModalCloseButton>
        </div>
      </div>
    </ModalShell>
  )
}

function TeamsView({
  data,
  currentUser,
  reviewApplication,
  deleteMyApplication,
  openTeamDetail,
  openCreateTeamModal,
  openEditTeamModal,
  openComposeModal,
  openEditPostModal,
  openPostDetailModal,
  leaveTeam,
  deleteTeam,
  deletePost,
  submittingAction
}) {
  const [inspectingApplicationId, setInspectingApplicationId] = React.useState(null)
  const myMemberships = data.members.filter((member) => member.userId === currentUser.id)
  const myTeams = myMemberships.map((member) => ({ member, team: teamById(data, member.teamId) }))
  const managedTeams = data.teams.filter((team) => team.leaderId === currentUser.id)
  const managedTeamIds = new Set(managedTeams.map((team) => team.id))
  const myRecruitPosts = data.posts.filter((post) => post.authorId === currentUser.id || managedTeamIds.has(post.teamId))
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
                  <em className={teamRoleTextClass(member.teamRole)}>{member.teamRole}</em>
                  {!isLeader && (
                    <button className="icon-button danger" onClick={() => leaveTeam(team)} disabled={submittingAction === `team-leave-${team.id}`} title="退出队伍">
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
                  <button className="icon-button success" onClick={() => reviewApplication(application.id, '已通过')} disabled={submittingAction === `application-review-${application.id}`} title="通过">
                    <Check size={18} />
                  </button>
                  <button className="icon-button danger" onClick={() => reviewApplication(application.id, '已拒绝')} disabled={submittingAction === `application-review-${application.id}`} title="拒绝">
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
            const pending = application.status === '待审核'
            return (
              <div className="application-row application-manage-row" key={application.id}>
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
                <span className={applicationStatusTextClass(application.status)}>
                  {application.status}
                </span>
                <div className="row-actions">
                  <button
                    className={pending ? 'icon-button danger' : 'icon-button'}
                    onClick={() => deleteMyApplication(application)}
                    disabled={submittingAction === `application-delete-${application.id}`}
                    title={pending ? '撤销申请' : '删除申请记录'}
                  >
                    {pending ? <X size={18} /> : <Trash2 size={18} />}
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
            <h2>招募令管理</h2>
          </div>
          <button className="toolbar-button compact-toolbar" onClick={openComposeModal}>
            <MessageSquarePlus size={18} />
            发布招募令
          </button>
        </div>
        <div className="application-table">
          {myRecruitPosts.length === 0 && <div className="empty-state">暂无由你管理的招募令</div>}
          {myRecruitPosts.map((post) => {
            const team = teamById(data, post.teamId)
            const canManagePost = team.leaderId === currentUser.id
            return (
              <div className="application-row recruit-manage-row" key={post.id}>
                <span>
                  <strong>{post.title}</strong>
                  <small>{categoryName(data, post.categoryId)} · {post.createdAt}</small>
                </span>
                <span>
                  <button className="team-link" onClick={() => openTeamDetail(team.id)}>
                    {team.name}
                  </button>
                  <small>{post.body}</small>
                </span>
                <div className="row-actions">
                  <button className="icon-button primary" onClick={() => openPostDetailModal(post.id)} title="查看招募令">
                    <FileText size={18} />
                  </button>
                  {canManagePost && (
                    <>
                      <button className="icon-button" onClick={() => openEditPostModal(post)} title="编辑招募令">
                        <Pencil size={18} />
                      </button>
                      <button className="icon-button danger" onClick={() => deletePost(post)} disabled={submittingAction === `post-delete-${post.id}`} title="删除招募令">
                        <Trash2 size={18} />
                      </button>
                    </>
                  )}
                </div>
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
                <em className={teamStatusTextClass(team.status)}>{team.status}</em>
                <div className="row-actions">
                  <button className="icon-button primary" onClick={() => openTeamDetail(team.id)} title="查看队伍">
                    <FileText size={18} />
                  </button>
                  <button className="icon-button" onClick={() => openEditTeamModal(team)} title="编辑队伍资料">
                    <Pencil size={18} />
                  </button>
                  <button className="icon-button danger" onClick={() => deleteTeam(team)} disabled={submittingAction === `team-delete-${team.id}`} title="解散队伍">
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

function AuthView({ authMode, setAuthMode, loginForm, setLoginForm, registerForm, setRegisterForm, handleLogin, handleRegister, submittingAction }) {
  const loggingIn = submittingAction === 'login'
  const registering = submittingAction === 'register'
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
            <button className="action-button" onClick={handleLogin} disabled={loggingIn}>
              <LogIn size={18} />
              {loggingIn ? '登录中' : '登录账号'}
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
            <button className="action-button" onClick={handleRegister} disabled={registering}>
              <UserPlus size={18} />
              {registering ? '创建中' : '创建账号'}
            </button>
          </div>
        )}
      </section>
    </section>
  )
}

function ProfileView({ data, currentUser, updateProfile, uploadAvatar, openTeamDetail, isSaving }) {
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
                  <em className={teamRoleTextClass(member.teamRole)}>{member.teamRole}</em>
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
          isSaving={isSaving}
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

function ProfileEditModal({ profileForm, setProfileForm, uploadAvatar, isSaving, onClose, onSave }) {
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
          <ModalCloseButton>
            取消
          </ModalCloseButton>
          <button className="action-button compact-action" onClick={onSave} disabled={isSaving}>
            <Save size={18} />
            {isSaving ? '保存中' : '保存资料'}
          </button>
        </div>
      </div>
    </ModalShell>
  )
}
function AnnouncementModal({ editing, announcementForm, setAnnouncementForm, saving, onSave, onClose }) {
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
          <ModalCloseButton>
            取消
          </ModalCloseButton>
          <button className="action-button compact-action" onClick={onSave} disabled={saving}>
            <Bell size={18} />
            {saving ? '处理中' : editing ? '保存公告' : '发布公告'}
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

function CategoryModal({ editing, categoryForm, setCategoryForm, saving, onSave, onClose }) {
  return (
    <ModalShell title={editing ? '编辑竞赛分类' : '创建竞赛分类'} eyebrow="分类管理" icon={<Gauge size={20} />} onClose={onClose}>
      <div className="form-grid">
        <label>
          分类名称
          <input value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} />
        </label>
        <label>
          分类说明
          <textarea rows={4} value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} />
        </label>
        <div className="two-fields">
          <label>
            标识颜色
            <input type="color" value={categoryForm.color} onChange={(event) => setCategoryForm({ ...categoryForm, color: event.target.value })} />
          </label>
          <label>
            颜色值
            <input value={categoryForm.color} onChange={(event) => setCategoryForm({ ...categoryForm, color: event.target.value })} />
          </label>
        </div>
        <div className="modal-actions">
          <ModalCloseButton>
            取消
          </ModalCloseButton>
          <button className="action-button compact-action" onClick={onSave} disabled={saving}>
            <Save size={18} />
            {saving ? '处理中' : editing ? '保存分类' : '创建分类'}
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

function AdminView({
  data,
  currentUser,
  openTeamDetail,
  openAnnouncementModal,
  deleteAnnouncement,
  openCategoryModal,
  deleteCategory,
  updateUserRole,
  submittingAction
}) {
  const canManageRoles = isSuperAdminRole(currentUser)
  const [applicationFlowOpen, setApplicationFlowOpen] = React.useState(false)
  const [roleManagementOpen, setRoleManagementOpen] = React.useState(false)

  return (
    <section className="view-grid admin-grid">
      <div className="summary-band">
        <Metric label="平台用户" value={data.stats.userCount} tone="blue" />
        <Metric label="队伍总数" value={data.stats.teamCount} tone="green" />
        <Metric label="帖子总数" value={data.stats.postCount} tone="orange" />
        <Metric label="申请记录" value={data.stats.applicationCount} tone="red" />
      </div>
      <section className="work-surface wide admin-entry-panel">
        <div>
          <h2>管理入口</h2>
        </div>
        <div className="admin-entry-actions">
          {canManageRoles && (
            <button className="toolbar-button compact-toolbar" onClick={() => setRoleManagementOpen(true)}>
              <ShieldCheck size={18} />
              账号权限
            </button>
          )}
          <button className="toolbar-button compact-toolbar" onClick={() => setApplicationFlowOpen(true)}>
            <ClipboardList size={18} />
            入队申请流转
          </button>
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
                <button
                  className="icon-button danger"
                  onClick={(event) => {
                    event.stopPropagation()
                    deleteAnnouncement(announcement)
                  }}
                  disabled={submittingAction === `announcement-delete-${announcement.id}`}
                  title="删除公告"
                >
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
            <h2>竞赛分类</h2>
          </div>
          <button className="toolbar-button compact-toolbar" onClick={() => openCategoryModal()}>
            <Gauge size={18} />
            创建分类
          </button>
        </div>
        <div className="mini-stack">
          {data.categories.length === 0 && <div className="empty-state">暂无竞赛分类，可点击右上角创建</div>}
          {data.categories.map((category) => {
            const teamCount = data.teams.filter((team) => team.categoryId === category.id).length
            const postCount = data.posts.filter((post) => post.categoryId === category.id).length
            return (
              <div className="notice-item category-item" key={category.id}>
                <span className="category-swatch" style={{ background: category.color || '#64748b' }} />
                <div className="notice-content">
                  <strong>{category.name}</strong>
                  <span>{category.description}</span>
                  <small>队伍 {teamCount} 支 · 招募令 {postCount} 条</small>
                </div>
                <div className="row-actions">
                  <button className="icon-button" onClick={() => openCategoryModal(category)} title="编辑分类">
                    <Pencil size={18} />
                  </button>
                  <button className="icon-button danger" onClick={() => deleteCategory(category)} disabled={submittingAction === `category-delete-${category.id}`} title="删除分类">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            )
          })}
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
      {applicationFlowOpen && (
        <ApplicationFlowModal
          data={data}
          onOpenTeam={(teamId) => {
            setApplicationFlowOpen(false)
            openTeamDetail(teamId)
          }}
          onClose={() => setApplicationFlowOpen(false)}
        />
      )}
      {roleManagementOpen && (
        <RoleManagementModal
          data={data}
          updateUserRole={updateUserRole}
          submittingAction={submittingAction}
          onClose={() => setRoleManagementOpen(false)}
        />
      )}
    </section>
  )
}

function RoleManagementModal({ data, updateUserRole, submittingAction, onClose }) {
  const [query, setQuery] = React.useState('')
  const [roleFilter, setRoleFilter] = React.useState('all')
  const [pageSize, setPageSize] = React.useState(8)
  const [page, setPage] = React.useState(1)
  const search = query.trim().toLowerCase()
  const users = data.users.filter((user) => {
    const matchesRole = roleFilter === 'all'
      || (roleFilter === 'super' && isSuperAdminRole(user))
      || (roleFilter === 'admin' && user.role === 'ADMIN')
      || (roleFilter === 'user' && user.role === 'USER')
    if (!matchesRole) {
      return false
    }
    if (!search) {
      return true
    }
    return [
      user.name,
      user.username,
      user.school,
      user.grade,
      user.major,
      user.contact,
      roleLabel(user.role)
    ].some((value) => String(value || '').toLowerCase().includes(search))
  })
  const totalPages = Math.max(1, Math.ceil(users.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageUsers = users.slice((safePage - 1) * pageSize, safePage * pageSize)

  React.useEffect(() => {
    setPage(1)
  }, [pageSize, query, roleFilter])

  React.useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  return (
    <ModalShell title="账号权限" eyebrow="管理员后台" icon={<ShieldCheck size={20} />} size="large-modal" onClose={onClose}>
      <div className="application-flow">
        <div className="admin-filter-bar application-flow-filters">
          <div className="search-box">
            <Search size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索姓名、用户名、学校、专业或联系方式"
            />
          </div>
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="all">全部角色</option>
            <option value="super">超级管理员</option>
            <option value="admin">管理员</option>
            <option value="user">普通用户</option>
          </select>
          <select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>
            <option value={5}>每页 5 人</option>
            <option value={8}>每页 8 人</option>
            <option value={12}>每页 12 人</option>
          </select>
          <span>{users.length} 个账号</span>
        </div>
        <div className="application-table application-flow-table">
          {pageUsers.length === 0 && (
            <div className="empty-state">
              {data.users.length === 0 ? '暂无账号数据' : '没有找到匹配的账号'}
            </div>
          )}
          {pageUsers.map((user) => {
            const superAdmin = isSuperAdminRole(user)
            const admin = hasAdminRole(user)
            return (
              <div className="application-row role-row" key={user.id}>
                <span>
                  <strong>{user.name}</strong>
                  <small>{user.username} · {user.school || '未填写学校'}</small>
                </span>
                <span>
                  <strong>{roleLabel(user.role)}</strong>
                  <small>{user.enabled ? '账号正常' : '账号已禁用'}</small>
                </span>
                <span className={accountRoleTextClass(user)}>
                  {roleLabel(user.role)}
                </span>
                <div className="row-actions">
                  {superAdmin ? (
                    <span className="muted-line">数据库维护</span>
                  ) : admin ? (
                    <button className="secondary-button compact-toolbar" onClick={() => updateUserRole(user, 'USER')} disabled={submittingAction === `role-${user.id}`}>
                      {submittingAction === `role-${user.id}` ? '处理中' : '取消管理员'}
                    </button>
                  ) : (
                    <button className="toolbar-button compact-toolbar" onClick={() => updateUserRole(user, 'ADMIN')} disabled={submittingAction === `role-${user.id}`}>
                      {submittingAction === `role-${user.id}` ? '处理中' : '设为管理员'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        <div className="pager">
          <button className="secondary-button compact-toolbar" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={safePage <= 1}>
            上一页
          </button>
          <span>{safePage} / {totalPages}</span>
          <button
            className="secondary-button compact-toolbar"
            onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
            disabled={safePage >= totalPages}
          >
            下一页
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

function ApplicationFlowModal({ data, onOpenTeam, onClose }) {
  const [query, setQuery] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('all')
  const [pageSize, setPageSize] = React.useState(8)
  const [page, setPage] = React.useState(1)
  const search = query.trim().toLowerCase()
  const records = [...data.applications]
    .sort((left, right) => right.id - left.id)
    .filter((application) => {
      if (statusFilter !== 'all' && application.status !== statusFilter) {
        return false
      }
      if (!search) {
        return true
      }
      const user = userById(data, application.userId)
      const team = teamById(data, application.teamId)
      return [
        user.name,
        user.username,
        user.school,
        user.major,
        team.name,
        team.competition,
        categoryName(data, team.categoryId),
        application.reason,
        application.status,
        application.submittedAt,
        application.reviewedAt
      ].some((value) => String(value || '').toLowerCase().includes(search))
    })
  const totalPages = Math.max(1, Math.ceil(records.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRecords = records.slice((safePage - 1) * pageSize, safePage * pageSize)

  React.useEffect(() => {
    setPage(1)
  }, [pageSize, query, statusFilter])

  React.useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  return (
    <ModalShell title="入队申请流转" eyebrow="管理员后台" icon={<ClipboardList size={20} />} size="large-modal" onClose={onClose}>
      <div className="application-flow">
        <div className="admin-filter-bar application-flow-filters">
          <div className="search-box">
            <Search size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索申请人、队伍、竞赛、学校、专业或申请理由"
            />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">全部状态</option>
            <option value="待审核">待审核</option>
            <option value="已通过">已通过</option>
            <option value="已拒绝">已拒绝</option>
          </select>
          <select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>
            <option value={8}>每页 8 条</option>
            <option value={12}>每页 12 条</option>
            <option value={20}>每页 20 条</option>
          </select>
          <span>{records.length} 条记录</span>
        </div>
        <div className="application-table application-flow-table">
          {pageRecords.length === 0 && (
            <div className="empty-state">
              {data.applications.length === 0 ? '暂无入队申请记录' : '没有找到符合条件的申请记录'}
            </div>
          )}
          {pageRecords.map((application) => {
            const user = userById(data, application.userId)
            const team = teamById(data, application.teamId)
            return (
              <div className="application-row flow-row" key={application.id}>
                <span>
                  <strong>{user.name}</strong>
                  <small>{user.school || '未填写学校'} · {user.major || '未填写专业'}</small>
                </span>
                <span>
                  <button className="team-link" onClick={() => onOpenTeam(team.id)}>
                    {team.name}
                  </button>
                  <small>{team.competition} · {categoryName(data, team.categoryId)}</small>
                </span>
                <span>
                  <strong>{application.reason || '未填写申请理由'}</strong>
                  <small>提交：{application.submittedAt || '未记录'}{application.reviewedAt ? ` · 审核：${application.reviewedAt}` : ''}</small>
                </span>
                <span className={applicationStatusTextClass(application.status)}>
                  {application.status}
                </span>
              </div>
            )
          })}
        </div>
        <div className="pager">
          <button className="secondary-button compact-toolbar" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={safePage <= 1}>
            上一页
          </button>
          <span>{safePage} / {totalPages}</span>
          <button
            className="secondary-button compact-toolbar"
            onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
            disabled={safePage >= totalPages}
          >
            下一页
          </button>
        </div>
      </div>
    </ModalShell>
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
    admin: '管理平台公告、竞赛分类、申请流转、账号权限与分类统计'
  }[view]
}

async function responseMessage(response, fallback) {
  try {
    const payload = await response.json()
    return payload.message || fallback
  } catch {
    return fallback
  }
}

function hasAdminRole(user) {
  return user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
}

function isSuperAdminRole(user) {
  return user?.role === 'SUPER_ADMIN'
}

function roleLabel(role) {
  return {
    SUPER_ADMIN: '超级管理员',
    ADMIN: '管理员',
    USER: '普通用户'
  }[role] || '普通用户'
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

function teamApplicationState(data, userId, teamId) {
  const team = data.teams.find((item) => item.id === teamId)
  if (!team || !userId) {
    return { label: '尚未申请', tone: 'neutral', detail: '登录后可查看自己的申请状态', canApply: false }
  }
  const membership = data.members.find((member) => member.teamId === teamId && member.userId === userId)
  if (membership) {
    return {
      label: membership.teamRole === '队长' ? '我是队长' : '已加入队伍',
      tone: 'live',
      detail: membership.teamRole === '队长' ? '你可以在队伍空间管理资料、成员和招募令' : `加入时间：${membership.joinedAt || '未记录'}`,
      canApply: false
    }
  }

  const isFull = memberCount(data, teamId) >= team.maxMembers
  const isRecruiting = team.status === '招募中'
  const canTeamAccept = isRecruiting && !isFull
  const applications = [...data.applications]
    .filter((application) => application.teamId === teamId && application.userId === userId)
    .sort((left, right) => right.id - left.id)
  const pending = applications.find((application) => application.status === '待审核')
  if (pending) {
    return { label: '申请待审核', tone: 'pending', detail: `提交时间：${pending.submittedAt}`, canApply: false }
  }
  const accepted = applications.find((application) => application.status === '已通过')
  if (accepted) {
    return { label: '申请已通过', tone: 'live', detail: '队伍成员关系正在同步，可在队伍空间查看', canApply: false }
  }
  const latest = applications[0]
  if (latest?.status === '已拒绝') {
    return {
      label: '上次申请已拒绝',
      tone: 'rejected',
      detail: canTeamAccept ? '可以根据队长反馈重新提交申请' : teamUnavailableText(team, isFull),
      canApply: canTeamAccept
    }
  }
  if (!canTeamAccept) {
    return { label: isFull ? '队伍已满员' : team.status, tone: isFull ? 'rejected' : 'neutral', detail: teamUnavailableText(team, isFull), canApply: false }
  }
  return { label: '尚未申请', tone: 'neutral', detail: '可以通过关联招募令提交入队申请', canApply: true }
}

function teamUnavailableText(team, isFull) {
  if (isFull) {
    return '当前成员数已达到人数上限'
  }
  return team.status === '招募中' ? '当前可以提交申请' : '队伍当前不接收入队申请'
}

function statusTextClass(tone) {
  if (tone === 'live') {
    return 'status-text live'
  }
  if (tone === 'pending') {
    return 'status-text pending'
  }
  if (tone === 'rejected') {
    return 'status-text rejected'
  }
  return 'status-text neutral'
}

function teamStatusTextClass(status) {
  if (status === '招募中') {
    return 'team-status-text live'
  }
  if (status === '暂停招募') {
    return 'team-status-text paused'
  }
  if (status === '已满员') {
    return 'team-status-text full'
  }
  return 'team-status-text'
}

function applicationStatusTextClass(status) {
  if (status === '已通过') {
    return 'status-text live'
  }
  if (status === '待审核') {
    return 'status-text pending'
  }
  if (status === '已拒绝') {
    return 'status-text rejected'
  }
  return 'status-text neutral'
}

function teamRoleTextClass(role) {
  if (role === '队长') {
    return 'status-text live'
  }
  return 'status-text neutral'
}

function accountRoleTextClass(user) {
  if (isSuperAdminRole(user)) {
    return 'status-text live'
  }
  if (hasAdminRole(user)) {
    return 'status-text pending'
  }
  return 'status-text neutral'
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

function readStoredUserId() {
  try {
    const rawValue = window.localStorage.getItem(AUTH_USER_ID_KEY)
    const parsedValue = Number(rawValue)
    return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : null
  } catch {
    return null
  }
}

function storeUserId(userId) {
  try {
    window.localStorage.setItem(AUTH_USER_ID_KEY, String(userId))
  } catch {
    // A private browsing or restricted storage mode should not block login.
  }
}

function clearStoredUserId() {
  try {
    window.localStorage.removeItem(AUTH_USER_ID_KEY)
  } catch {
    // Ignore storage cleanup failures; React state still logs the user out.
  }
}

function stripTrailingSlash(value) {
  return String(value || '').replace(/\/+$/, '')
}

function cleanObject(value) {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => Boolean(item)))
}

function publicAvatarUrl(value) {
  if (!value) {
    return ''
  }
  if (/^(https?:|data:)/i.test(value)) {
    return value
  }
  if (value.startsWith('/')) {
    return `${window.location.origin}${value}`
  }
  return ''
}

function absoluteUrl(value) {
  return new URL(value, window.location.origin).toString()
}

async function agentContextInputs(currentUser, isAuthenticated) {
  if (!isAuthenticated || !currentUser?.id) {
    return {}
  }

  const contextPath = `/agent/recommendation-context?userId=${encodeURIComponent(currentUser.id)}`
  const publicApiBase = stripTrailingSlash(API_BASE || '/api')
  const websiteContextJson = await loadWebsiteContextJson(currentUser)
  return cleanObject({
    user_id: String(currentUser.id),
    website_context_json: websiteContextJson,
    recommendation_context_url: absoluteUrl(`${publicApiBase}${contextPath}`),
    recommendation_context_path: `${publicApiBase}${contextPath}`,
    recommendation_context_docker_url: AGENT_CONTEXT_DOCKER_API_BASE
      ? `${AGENT_CONTEXT_DOCKER_API_BASE}${contextPath}`
      : ''
  })
}

async function loadWebsiteContextJson(currentUser) {
  try {
    const response = await apiFetch(`/agent/recommendation-context?userId=${encodeURIComponent(currentUser.id)}`)
    if (!response.ok) {
      throw new Error('agent context fetch failed')
    }
    return JSON.stringify(await response.json())
  } catch {
    return JSON.stringify({
      user: {
        id: currentUser.id,
        name: currentUser.name || currentUser.username || ''
      },
      memberships: [],
      applications: [],
      recommendedRecruitments: [],
      openRecruitments: [],
      profileTips: ['暂时没有读取到网站推荐上下文，请刷新页面后再试']
    })
  }
}

function attachDifyChatbotResizeHandle(frame) {
  const handle = document.createElement('button')
  handle.id = DIFY_CHATBOT_RESIZE_HANDLE_ID
  handle.type = 'button'
  handle.title = '拖动调整聊天窗口大小'
  handle.setAttribute('aria-label', '拖动调整聊天窗口大小')
  document.body.appendChild(handle)

  let resizeFrame = null

  function isFrameVisible() {
    if (!document.body.contains(frame)) {
      return false
    }
    const style = window.getComputedStyle(frame)
    const rect = frame.getBoundingClientRect()
    return style.display !== 'none' && rect.width > 0 && rect.height > 0
  }

  function syncHandlePosition() {
    if (!document.body.contains(frame)) {
      cleanup()
      return
    }

    if (!isFrameVisible()) {
      handle.hidden = true
      return
    }

    const rect = frame.getBoundingClientRect()
    handle.hidden = false
    handle.style.left = `${rect.left}px`
    handle.style.top = `${rect.top}px`
  }

  function scheduleSync() {
    window.cancelAnimationFrame(resizeFrame)
    resizeFrame = window.requestAnimationFrame(syncHandlePosition)
  }

  function handlePointerDown(event) {
    if (!isFrameVisible()) {
      return
    }

    event.preventDefault()
    handle.setPointerCapture?.(event.pointerId)

    const rect = frame.getBoundingClientRect()
    const startX = event.clientX
    const startY = event.clientY
    const startWidth = rect.width
    const startHeight = rect.height
    const minWidth = window.innerWidth <= 640 ? 288 : 320
    const minHeight = window.innerWidth <= 640 ? 352 : 384
    const maxWidth = Math.max(minWidth, window.innerWidth - 32)
    const maxHeight = Math.max(minHeight, window.innerHeight - 96)

    function handlePointerMove(moveEvent) {
      const nextWidth = clampNumber(startWidth + startX - moveEvent.clientX, minWidth, maxWidth)
      const nextHeight = clampNumber(startHeight + startY - moveEvent.clientY, minHeight, maxHeight)
      frame.style.setProperty('width', `${nextWidth}px`, 'important')
      frame.style.setProperty('height', `${nextHeight}px`, 'important')
      scheduleSync()
    }

    function handlePointerUp() {
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerup', handlePointerUp)
      handle.releasePointerCapture?.(event.pointerId)
      scheduleSync()
    }

    document.addEventListener('pointermove', handlePointerMove)
    document.addEventListener('pointerup', handlePointerUp)
  }

  const frameObserver = new MutationObserver(scheduleSync)
  frameObserver.observe(frame, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] })
  const resizeObserver = new ResizeObserver(scheduleSync)
  resizeObserver.observe(frame)
  window.addEventListener('resize', scheduleSync)
  window.addEventListener('scroll', scheduleSync, true)
  handle.addEventListener('pointerdown', handlePointerDown)
  scheduleSync()

  function cleanup() {
    window.cancelAnimationFrame(resizeFrame)
    frameObserver.disconnect()
    resizeObserver.disconnect()
    window.removeEventListener('resize', scheduleSync)
    window.removeEventListener('scroll', scheduleSync, true)
    handle.removeEventListener('pointerdown', handlePointerDown)
    handle.remove()
  }

  return cleanup
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function removeDifyChatbotElements() {
  document.getElementById(DIFY_CHATBOT_TOKEN)?.remove()
  ;[
    `#${DIFY_CHATBOT_BUTTON_ID}`,
    `#${DIFY_CHATBOT_FRAME_ID}`,
    `#${DIFY_CHATBOT_RESIZE_HANDLE_ID}`
  ].forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => element.remove())
  })
}

createRoot(document.getElementById('root')).render(<App />)
