package com.example.teamup;

import com.example.teamup.Domain.ApplicationRequest;
import com.example.teamup.Domain.Announcement;
import com.example.teamup.Domain.AnnouncementRequest;
import com.example.teamup.Domain.BootstrapData;
import com.example.teamup.Domain.CompetitionCategory;
import com.example.teamup.Domain.DashboardStats;
import com.example.teamup.Domain.LoginRequest;
import com.example.teamup.Domain.PostRequest;
import com.example.teamup.Domain.ProfileRequest;
import com.example.teamup.Domain.Recommendation;
import com.example.teamup.Domain.RecruitPost;
import com.example.teamup.Domain.RegisterRequest;
import com.example.teamup.Domain.ReviewRequest;
import com.example.teamup.Domain.Team;
import com.example.teamup.Domain.TeamApplication;
import com.example.teamup.Domain.TeamMember;
import com.example.teamup.Domain.TeamRequest;
import com.example.teamup.Domain.UserProfile;
import jakarta.annotation.PostConstruct;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class PlatformService {
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final List<UserProfile> users = new ArrayList<>();
    private final List<CompetitionCategory> categories = new ArrayList<>();
    private final List<Team> teams = new ArrayList<>();
    private final List<TeamMember> members = new ArrayList<>();
    private final List<RecruitPost> posts = new ArrayList<>();
    private final List<TeamApplication> applications = new ArrayList<>();
    private final List<Announcement> announcements = new ArrayList<>();
    private final AtomicLong userSeq = new AtomicLong(10);
    private final AtomicLong teamSeq = new AtomicLong(20);
    private final AtomicLong memberSeq = new AtomicLong(40);
    private final AtomicLong postSeq = new AtomicLong(40);
    private final AtomicLong applicationSeq = new AtomicLong(20);
    private final AtomicLong announcementSeq = new AtomicLong(20);

    @PostConstruct
    public void init() {
        seedDemoData();
    }

    public synchronized BootstrapData bootstrap() {
        return new BootstrapData(safeUsers(), List.copyOf(categories), List.copyOf(teams), List.copyOf(members),
            List.copyOf(posts), List.copyOf(applications), List.copyOf(announcements), stats(), recommendations(1L));
    }

    public synchronized BootstrapData databaseBootstrap() {
        return new BootstrapData(List.copyOf(users), List.copyOf(categories), List.copyOf(teams), List.copyOf(members),
            List.copyOf(posts), List.copyOf(applications), List.copyOf(announcements), stats(), recommendations(1L));
    }

    public synchronized List<UserProfile> users() {
        return safeUsers();
    }

    public synchronized Optional<UserProfile> login(LoginRequest request) {
        if (request == null) {
            return Optional.empty();
        }
        return users.stream()
            .filter(UserProfile::enabled)
            .filter(user -> user.username().equals(request.username()))
            .filter(user -> user.password().equals(request.password()))
            .findFirst()
            .map(UserProfile::safe);
    }

    public synchronized UserProfile register(RegisterRequest request) {
        long id = userSeq.incrementAndGet();
        UserProfile user = new UserProfile(id, text(request.username(), "student" + id), text(request.password(), "123456"),
            "USER", text(request.name(), "新同学"), text(request.school(), "未填写学校"), text(request.grade(), "2024级"),
            "信息管理与信息系统", "", "正在完善个人资料。", "待补充技能标签。",
            "希望找到目标一致、沟通积极的竞赛伙伴。", List.of("沟通协作"), List.of("创新创业"), "", "", true);
        users.add(user);
        return user.safe();
    }

    public synchronized UserProfile updateProfile(long id, ProfileRequest request) {
        UserProfile old = findUser(id);
        UserProfile updated = new UserProfile(old.id(), old.username(), old.password(), old.role(), text(request.name(), old.name()),
            text(request.school(), old.school()), text(request.grade(), old.grade()), text(request.major(), old.major()),
            text(request.contact(), old.contact()), text(request.bio(), old.bio()), text(request.skills(), old.skills()),
            text(request.recruitNote(), old.recruitNote()), listOrDefault(request.skillTags(), old.skillTags()),
            listOrDefault(request.interests(), old.interests()), text(request.avatar(), old.avatar()),
            text(request.avatarText(), old.avatarText()), old.enabled());
        replace(users, old, updated);
        return updated.safe();
    }

    public synchronized UserProfile updateAvatar(long id, String avatarUrl) {
        UserProfile old = findUser(id);
        UserProfile updated = new UserProfile(old.id(), old.username(), old.password(), old.role(), old.name(), old.school(),
            old.grade(), old.major(), old.contact(), old.bio(), old.skills(), old.recruitNote(), old.skillTags(),
            old.interests(), text(avatarUrl, old.avatar()), old.avatarText(), old.enabled());
        replace(users, old, updated);
        return updated.safe();
    }

    public synchronized List<RecruitPost> posts(String keyword, Long categoryId, String sort) {
        return posts.stream()
            .filter(post -> categoryId == null || post.categoryId() == categoryId)
            .filter(post -> matchesPost(post, keyword))
            .sorted(postComparator(sort))
            .toList();
    }

    public synchronized Optional<RecruitPost> post(long id) {
        Optional<RecruitPost> found = posts.stream().filter(post -> post.id() == id).findFirst();
        found.ifPresent(post -> {
            RecruitPost viewed = new RecruitPost(post.id(), post.title(), post.body(), post.authorId(), post.teamId(),
                post.categoryId(), post.views() + 1, post.status(), post.createdAt(), post.tags());
            replace(posts, post, viewed);
        });
        return found;
    }

    public synchronized RecruitPost createPost(PostRequest request) {
        long id = postSeq.incrementAndGet();
        RecruitPost post = new RecruitPost(id, text(request.title(), "新的竞赛招募令"), text(request.body(), "欢迎加入我们的队伍。"),
            request.authorId(), request.teamId(), request.categoryId(), 0, "正常", now(), listOrDefault(request.tags(), List.of("招募中")));
        posts.add(post);
        return post;
    }

    public synchronized List<Team> teams(String keyword, Long categoryId) {
        return teams.stream()
            .filter(team -> categoryId == null || team.categoryId() == categoryId)
            .filter(team -> matchesTeam(team, keyword))
            .sorted(Comparator.comparing(Team::id).reversed())
            .toList();
    }

    public synchronized Optional<Team> team(long id) {
        return teams.stream().filter(team -> team.id() == id).findFirst();
    }

    public synchronized Team createTeam(TeamRequest request) {
        long id = teamSeq.incrementAndGet();
        Team team = new Team(id, text(request.name(), "新的竞赛队伍"), request.leaderId(), request.categoryId(),
            text(request.school(), "未填写学校"), text(request.competition(), "待确定竞赛"), text(request.teacher(), "待邀请"),
            text(request.description(), "队伍简介待完善。"), text(request.requirements(), "欢迎有热情的同学加入。"),
            Math.max(request.maxMembers(), 2), text(request.status(), "招募中"), 0, now());
        teams.add(team);
        members.add(new TeamMember(memberSeq.incrementAndGet(), id, request.leaderId(), "队长", now()));
        return team;
    }

    public synchronized List<TeamMember> teamMembers(long teamId) {
        return members.stream().filter(member -> member.teamId() == teamId).toList();
    }

    public synchronized TeamApplication apply(long teamId, ApplicationRequest request) {
        TeamApplication application = new TeamApplication(applicationSeq.incrementAndGet(), teamId, request.userId(),
            text(request.reason(), "希望加入该队伍共同完成竞赛。"), "待审核", now(), "");
        applications.add(application);
        return application;
    }

    public synchronized TeamApplication review(long id, ReviewRequest request) {
        TeamApplication old = applications.stream()
            .filter(application -> application.id() == id)
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("Application not found"));
        String status = Objects.equals(request.status(), "已拒绝") ? "已拒绝" : "已通过";
        TeamApplication updated = new TeamApplication(old.id(), old.teamId(), old.userId(), old.reason(), status, old.submittedAt(), now());
        replace(applications, old, updated);
        if ("已通过".equals(status) && members.stream().noneMatch(member -> member.teamId() == old.teamId() && member.userId() == old.userId())) {
            members.add(new TeamMember(memberSeq.incrementAndGet(), old.teamId(), old.userId(), "成员", now()));
        }
        return updated;
    }

    public synchronized List<TeamApplication> applications() {
        return List.copyOf(applications);
    }

    public synchronized DashboardStats stats() {
        Map<Long, String> categoryNames = new LinkedHashMap<>();
        categories.forEach(category -> categoryNames.put(category.id(), category.name()));
        Map<String, Integer> categoryCounts = new LinkedHashMap<>();
        categories.forEach(category -> categoryCounts.put(category.name(), 0));
        teams.forEach(team -> {
            String name = categoryNames.getOrDefault(team.categoryId(), "其他");
            categoryCounts.put(name, categoryCounts.getOrDefault(name, 0) + 1);
        });
        int pending = (int) applications.stream().filter(application -> "待审核".equals(application.status())).count();
        return new DashboardStats(users.size(), teams.size(), posts.size(), applications.size(), pending, categoryCounts);
    }

    public synchronized List<Recommendation> recommendations(long userId) {
        UserProfile user = users.stream().filter(item -> item.id() == userId).findFirst().orElse(users.getFirst());
        return posts.stream()
            .map(post -> recommendationFor(user, post))
            .filter(recommendation -> recommendation.score() > 0)
            .sorted(Comparator.comparing(Recommendation::score).reversed())
            .limit(5)
            .toList();
    }

    public List<CompetitionCategory> categories() {
        return List.copyOf(categories);
    }

    public List<Announcement> announcements() {
        return List.copyOf(announcements);
    }

    public synchronized Announcement createAnnouncement(AnnouncementRequest request) {
        Announcement announcement = new Announcement(announcementSeq.incrementAndGet(),
            text(request.title(), "新的平台公告"), text(request.body(), "公告内容待完善。"), now());
        announcements.addFirst(announcement);
        return announcement;
    }

    public synchronized Announcement updateAnnouncement(long id, AnnouncementRequest request) {
        Announcement old = findAnnouncement(id);
        Announcement updated = new Announcement(old.id(), text(request.title(), old.title()), text(request.body(), old.body()), old.publishedAt());
        replace(announcements, old, updated);
        return updated;
    }

    public synchronized void deleteAnnouncement(long id) {
        announcements.remove(findAnnouncement(id));
    }

    public List<TeamMember> members() {
        return List.copyOf(members);
    }

    private Recommendation recommendationFor(UserProfile user, RecruitPost post) {
        Team team = teams.stream().filter(item -> item.id() == post.teamId()).findFirst().orElse(null);
        CompetitionCategory category = categories.stream().filter(item -> item.id() == post.categoryId()).findFirst().orElse(null);
        List<String> reasons = new ArrayList<>();
        int score = 0;
        if (category != null && user.interests().contains(category.name())) {
            score += 35;
            reasons.add("竞赛方向一致");
        }
        if (team != null && team.school().equals(user.school())) {
            score += 20;
            reasons.add("同校沟通便利");
        }
        String haystack = (post.title() + " " + post.body() + " " + (team == null ? "" : team.requirements())).toLowerCase(Locale.ROOT);
        for (String skill : user.skillTags()) {
            if (haystack.contains(skill.toLowerCase(Locale.ROOT))) {
                score += 12;
                reasons.add("匹配技能：" + skill);
            }
        }
        if (team != null && "招募中".equals(team.status())) {
            score += 10;
            reasons.add("队伍正在招募");
        }
        return new Recommendation(team == null ? 0 : team.id(), post.id(), Math.min(score, 99), reasons.stream().distinct().toList());
    }

    private boolean matchesPost(RecruitPost post, String keyword) {
        if (!StringUtils.hasText(keyword)) {
            return true;
        }
        String query = keyword.toLowerCase(Locale.ROOT);
        Team team = teams.stream().filter(item -> item.id() == post.teamId()).findFirst().orElse(null);
        UserProfile author = users.stream().filter(item -> item.id() == post.authorId()).findFirst().orElse(null);
        CompetitionCategory category = categories.stream().filter(item -> item.id() == post.categoryId()).findFirst().orElse(null);
        String combined = String.join(" ", post.title(), post.body(), String.join(" ", post.tags()),
            team == null ? "" : team.name(), team == null ? "" : team.school(), team == null ? "" : team.competition(),
            author == null ? "" : author.username(), author == null ? "" : author.name(), category == null ? "" : category.name());
        return combined.toLowerCase(Locale.ROOT).contains(query);
    }

    private boolean matchesTeam(Team team, String keyword) {
        if (!StringUtils.hasText(keyword)) {
            return true;
        }
        String query = keyword.toLowerCase(Locale.ROOT);
        UserProfile leader = users.stream().filter(item -> item.id() == team.leaderId()).findFirst().orElse(null);
        CompetitionCategory category = categories.stream().filter(item -> item.id() == team.categoryId()).findFirst().orElse(null);
        String combined = String.join(" ", team.name(), team.school(), team.competition(), team.teacher(),
            team.description(), team.requirements(), leader == null ? "" : leader.name(), category == null ? "" : category.name());
        return combined.toLowerCase(Locale.ROOT).contains(query);
    }

    private Comparator<RecruitPost> postComparator(String sort) {
        if ("hot".equals(sort)) {
            return Comparator.comparing(RecruitPost::views).reversed();
        }
        return Comparator.comparing(RecruitPost::createdAt).reversed();
    }

    private UserProfile findUser(long id) {
        return users.stream()
            .filter(user -> user.id() == id)
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private Announcement findAnnouncement(long id) {
        return announcements.stream()
            .filter(announcement -> announcement.id() == id)
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("Announcement not found"));
    }

    private List<UserProfile> safeUsers() {
        return users.stream().map(UserProfile::safe).toList();
    }

    private <T> void replace(List<T> list, T oldItem, T newItem) {
        int index = list.indexOf(oldItem);
        if (index >= 0) {
            list.set(index, newItem);
        }
    }

    private String text(String value, String fallback) {
        return StringUtils.hasText(value) ? value : fallback;
    }

    private List<String> listOrDefault(List<String> value, List<String> fallback) {
        return value == null || value.isEmpty() ? fallback : List.copyOf(value);
    }

    private String now() {
        return LocalDateTime.now().format(TIME_FORMAT);
    }

    private void seedDemoData() {
        categories.addAll(List.of(
            new CompetitionCategory(1, "数学建模", "适合建模、编程、论文写作协同的竞赛方向。", "#2563eb"),
            new CompetitionCategory(2, "程序设计", "算法、工程开发、软件创新相关竞赛。", "#16a34a"),
            new CompetitionCategory(3, "创新创业", "商业计划、产品设计、路演展示与市场分析。", "#f59e0b"),
            new CompetitionCategory(4, "电子设计", "硬件调试、嵌入式、传感器与工程实现。", "#dc2626"),
            new CompetitionCategory(5, "外语与文科", "外语、传播、调研、案例分析与文科竞赛。", "#7c3aed")
        ));

        users.addAll(List.of(
            new UserProfile(1, "linyu", "123456", "USER", "林雨", "东湖大学", "2023级", "信息管理与信息系统",
                "linyu@example.com", "做过校级数据分析项目，偏好结构清晰的团队协作。", "Python、Excel、SQL、论文排版、数据可视化",
                "想找数学建模队友，希望队友能稳定沟通，最好有人擅长建模或论文。", List.of("Python", "SQL", "论文"), List.of("数学建模", "创新创业"), "", "", true),
            new UserProfile(2, "chenhao", "123456", "USER", "陈浩", "东湖大学", "2022级", "软件工程",
                "chenhao@example.com", "算法和后端开发经验较多，能承担工程实现。", "Java、Spring Boot、算法、MySQL、React",
                "正在招募程序设计/软件创新方向队友，缺一位会前端展示的同学。", List.of("Java", "算法", "React"), List.of("程序设计"), "", "", true),
            new UserProfile(3, "tangxi", "123456", "USER", "唐溪", "南城理工大学", "2024级", "电子信息工程",
                "tangxi@example.com", "喜欢硬件和嵌入式，能做传感器调试。", "Arduino、STM32、PCB、C语言",
                "希望加入电子设计队伍，能承担硬件搭建和测试记录。", List.of("STM32", "硬件", "C语言"), List.of("电子设计"), "", "", true),
            new UserProfile(4, "zhaomin", "123456", "USER", "赵敏", "江北财经学院", "2023级", "工商管理",
                "zhaomin@example.com", "擅长商业模式分析和路演 PPT。", "商业计划书、市场调研、PPT、路演",
                "寻找创新创业项目队伍，最好产品方向明确。", List.of("市场调研", "PPT", "路演"), List.of("创新创业"), "", "", true),
            new UserProfile(5, "wangyue", "123456", "USER", "王悦", "东湖大学", "2024级", "英语",
                "wangyue@example.com", "英语表达和资料检索能力较好。", "英语写作、翻译、演讲、资料检索",
                "可加入外语类或创新创业路演队伍，负责英文材料。", List.of("英语写作", "演讲", "资料检索"), List.of("外语与文科", "创新创业"), "", "", true),
            new UserProfile(6, "admin", "admin123", "ADMIN", "系统管理员", "平台管理中心", "教师", "管理信息系统",
                "admin@example.com", "负责平台数据、帖子、用户与队伍维护。", "系统管理、数据统计、内容审核",
                "维护竞赛组队平台秩序。", List.of("管理", "统计", "审核"), List.of("数学建模", "程序设计", "创新创业"), "", "", true)
        ));

        teams.addAll(List.of(
            new Team(1, "东湖数模冲刺队", 1, 1, "东湖大学", "全国大学生数学建模竞赛", "周老师",
                "队伍已完成往年赛题训练，准备围绕优化模型和数据分析方向冲刺。", "缺一位擅长建模推导或论文写作的同学，能接受赛前集中训练。",
                3, "招募中", 186, "2026-06-12 10:20"),
            new Team(2, "云端软件工坊", 2, 2, "东湖大学", "中国大学生计算机设计大赛", "刘老师",
                "计划开发面向校园服务的数据管理类应用，已有后端和产品方案。", "招募前端同学，熟悉 React 或有界面设计经验优先。",
                4, "招募中", 223, "2026-06-15 15:40"),
            new Team(3, "智造传感小组", 3, 4, "南城理工大学", "全国大学生电子设计竞赛", "黄老师",
                "项目方向为低功耗环境监测终端，已有硬件方案草图。", "需要一名会嵌入式 C 或数据可视化的队友。",
                4, "招募中", 121, "2026-06-16 09:15"),
            new Team(4, "启航商业计划队", 4, 3, "江北财经学院", "互联网+大学生创新创业大赛", "孙老师",
                "围绕校园二手循环平台打磨商业计划和路演材料。", "欢迎会市场调研、财务测算、视觉设计的同学加入。",
                6, "招募中", 174, "2026-06-17 20:10"),
            new Team(5, "跨文化表达小队", 5, 5, "东湖大学", "全国大学生英语竞赛", "李老师",
                "准备英语演讲与案例分析方向，重视材料打磨和表达训练。", "希望找到擅长案例分析或视频剪辑的同学。",
                3, "已满员", 88, "2026-06-10 18:30"),
            new Team(6, "数据洞察数模队", 1, 1, "东湖大学", "全国大学生统计建模大赛", "郑老师",
                "围绕城市消费数据和公共服务评价建立分析模型，已有数据清洗方案。", "招募熟悉统计分析、Python 可视化或论文写作的同学。",
                3, "招募中", 142, "2026-06-18 16:20"),
            new Team(7, "算法攻坚训练队", 2, 2, "东湖大学", "ICPC 程序设计竞赛", "何老师",
                "队伍每周进行算法专题训练，重点准备图论、动态规划和模拟题。", "希望补充一位能稳定刷题、记录题解并参与赛后复盘的队友。",
                3, "招募中", 267, "2026-06-19 09:10"),
            new Team(8, "星火创业实践队", 4, 3, "江北财经学院", "挑战杯大学生创业计划竞赛", "马老师",
                "项目关注社区助老服务平台，已完成初步商业模式和访谈提纲。", "需要市场调研、财务测算、路演表达方向的队友共同完善材料。",
                6, "招募中", 198, "2026-06-20 08:45"),
            new Team(9, "智能车传感队", 3, 4, "南城理工大学", "全国大学生智能汽车竞赛", "邱老师",
                "准备智能车视觉识别与路径控制方向，已有基础传感器测试记录。", "招募会 C 语言、传感器调试或控制算法的同学。",
                5, "招募中", 156, "2026-06-20 13:25"),
            new Team(10, "英语演讲共创队", 5, 5, "东湖大学", "外研社国才杯英语演讲大赛", "沈老师",
                "团队准备围绕文化传播主题打磨演讲稿和问答材料。", "欢迎擅长资料检索、英文写作、视频剪辑的同学加入。",
                4, "招募中", 119, "2026-06-21 10:40"),
            new Team(11, "城市治理建模队", 1, 1, "东湖大学", "美国大学生数学建模竞赛", "周老师",
                "计划研究城市交通韧性评价，已整理近三年公开数据源。", "需要一位能做模型假设、英文摘要或图表表达的队友。",
                3, "招募中", 231, "2026-06-21 15:05"),
            new Team(12, "低代码校园服务队", 2, 2, "东湖大学", "中国软件杯大学生软件设计大赛", "刘老师",
                "项目方向为校园事务低代码配置平台，已有需求文档和数据库草图。", "招募前端交互、测试文档或产品原型方向队友。",
                5, "招募中", 306, "2026-06-22 09:35"),
            new Team(13, "绿色能源商业队", 4, 3, "江北财经学院", "全国大学生节能减排社会实践与科技竞赛", "孙老师",
                "围绕校园节能数据监测和低碳积分机制设计商业化方案。", "需要会调研问卷、成本测算或展示设计的同学。",
                5, "招募中", 164, "2026-06-22 14:15"),
            new Team(14, "物联网终端实验队", 3, 4, "南城理工大学", "全国大学生物联网设计竞赛", "黄老师",
                "准备做宿舍安全监测终端，已完成传感器选型和接口梳理。", "招募熟悉嵌入式开发、前端看板或测试记录的队友。",
                4, "招募中", 143, "2026-06-22 19:00"),
            new Team(15, "新媒体传播案例队", 5, 5, "东湖大学", "全国大学生广告艺术大赛", "李老师",
                "围绕地方文旅品牌做整合传播方案，已有选题和资料库。", "需要文案策划、视觉排版、短视频脚本方向的同学。",
                5, "招募中", 177, "2026-06-23 08:50"),
            new Team(16, "金融风控建模队", 1, 1, "东湖大学", "全国大学生金融科技创新竞赛", "郑老师",
                "计划构建小微企业信用评分模型，已有样例数据和指标体系。", "招募熟悉统计建模、机器学习或论文表达的同学。",
                3, "招募中", 209, "2026-06-23 11:30"),
            new Team(17, "开源工具开发队", 2, 2, "东湖大学", "蓝桥杯软件赛", "何老师",
                "准备开发一套面向课程作业管理的轻量工具，重视工程规范和展示效果。", "欢迎 Java、React、接口测试或部署经验的同学加入。",
                4, "招募中", 188, "2026-06-23 16:45"),
            new Team(18, "公益项目路演队", 4, 3, "江北财经学院", "中国国际大学生创新大赛", "马老师",
                "项目关注校园公益服务数字化，已有用户访谈和初版路演结构。", "招募会 PPT 设计、财务预测、问卷分析的同学。",
                6, "招募中", 132, "2026-06-24 09:05"),
            new Team(19, "PCB快速验证队", 3, 4, "南城理工大学", "电子设计竞赛校赛", "邱老师",
                "围绕便携式测量模块开展原型验证，已有电路方案和采购清单。", "需要会 PCB 绘制、焊接调试或实验报告整理的队友。",
                4, "招募中", 97, "2026-06-24 13:35"),
            new Team(20, "双语案例研究队", 5, 5, "东湖大学", "商务英语实践大赛", "沈老师",
                "准备分析跨境电商案例，已确定研究对象和展示框架。", "需要英文材料整理、案例分析、演示设计方向的队友。",
                4, "招募中", 113, "2026-06-24 18:20")
        ));

        members.addAll(List.of(
            new TeamMember(1, 1, 1, "队长", "2026-06-12 10:20"),
            new TeamMember(2, 1, 5, "成员", "2026-06-13 13:10"),
            new TeamMember(3, 2, 2, "队长", "2026-06-15 15:40"),
            new TeamMember(4, 2, 1, "成员", "2026-06-15 21:00"),
            new TeamMember(5, 3, 3, "队长", "2026-06-16 09:15"),
            new TeamMember(6, 4, 4, "队长", "2026-06-17 20:10"),
            new TeamMember(7, 4, 5, "成员", "2026-06-18 11:05"),
            new TeamMember(8, 5, 5, "队长", "2026-06-10 18:30"),
            new TeamMember(9, 5, 4, "成员", "2026-06-11 16:25"),
            new TeamMember(10, 6, 1, "队长", "2026-06-18 16:20"),
            new TeamMember(11, 6, 2, "成员", "2026-06-18 19:40"),
            new TeamMember(12, 7, 2, "队长", "2026-06-19 09:10"),
            new TeamMember(13, 7, 1, "成员", "2026-06-19 18:25"),
            new TeamMember(14, 8, 4, "队长", "2026-06-20 08:45"),
            new TeamMember(15, 8, 5, "成员", "2026-06-20 12:30"),
            new TeamMember(16, 9, 3, "队长", "2026-06-20 13:25"),
            new TeamMember(17, 9, 2, "成员", "2026-06-20 19:00"),
            new TeamMember(18, 10, 5, "队长", "2026-06-21 10:40"),
            new TeamMember(19, 11, 1, "队长", "2026-06-21 15:05"),
            new TeamMember(20, 12, 2, "队长", "2026-06-22 09:35"),
            new TeamMember(21, 12, 5, "成员", "2026-06-22 13:20"),
            new TeamMember(22, 13, 4, "队长", "2026-06-22 14:15"),
            new TeamMember(23, 14, 3, "队长", "2026-06-22 19:00"),
            new TeamMember(24, 14, 1, "成员", "2026-06-23 08:10"),
            new TeamMember(25, 15, 5, "队长", "2026-06-23 08:50"),
            new TeamMember(26, 15, 4, "成员", "2026-06-23 10:30"),
            new TeamMember(27, 16, 1, "队长", "2026-06-23 11:30"),
            new TeamMember(28, 17, 2, "队长", "2026-06-23 16:45"),
            new TeamMember(29, 17, 3, "成员", "2026-06-24 08:15"),
            new TeamMember(30, 18, 4, "队长", "2026-06-24 09:05"),
            new TeamMember(31, 19, 3, "队长", "2026-06-24 13:35"),
            new TeamMember(32, 20, 5, "队长", "2026-06-24 18:20")
        ));

        posts.addAll(List.of(
            new RecruitPost(1, "全国数模队伍缺一名建模/论文队友", "我们准备参加全国大学生数学建模竞赛，已有 Python 数据处理和论文框架经验。希望招募一位能做模型推导、优化算法或论文表达的同学，赛前每周训练两次。",
                1, 1, 1, 315, "正常", "2026-06-18 09:30", List.of("数学建模", "Python", "论文", "招募中")),
            new RecruitPost(2, "计算机设计大赛招 React 前端同学", "队伍正在做校园竞赛组队平台，后端 Spring Boot 已有基础方案。现在最缺一位能把页面做得清晰、好看、可答辩展示的前端队友。",
                2, 2, 2, 402, "正常", "2026-06-19 14:50", List.of("程序设计", "React", "Spring Boot", "前端")),
            new RecruitPost(3, "电子设计队招嵌入式或可视化方向队友", "我们的方向是环境监测终端，目前硬件选型基本完成。需要一位能做嵌入式 C、数据展示或测试文档的同学一起推进。",
                3, 3, 4, 176, "正常", "2026-06-20 11:15", List.of("电子设计", "STM32", "数据可视化")),
            new RecruitPost(4, "互联网+ 项目招市场调研和视觉设计同学", "项目方向是校园二手循环平台，已有商业模式草案。希望找到能做问卷分析、竞品调研、PPT 设计或路演表达的队友。",
                4, 4, 3, 238, "正常", "2026-06-21 19:25", List.of("创新创业", "市场调研", "PPT", "路演")),
            new RecruitPost(5, "英语竞赛案例分析小队招视频剪辑支持", "队伍已满员但仍希望找一位外部协作同学帮助视频剪辑和材料润色，适合想积累英语表达类竞赛经验的同学。",
                5, 5, 5, 91, "正常", "2026-06-16 17:45", List.of("外语", "视频剪辑", "材料润色")),
            new RecruitPost(6, "统计建模队招 Python 可视化队友", "我们准备参加统计建模大赛，方向是城市消费数据与公共服务评价。已有数据清洗方案，希望补充一位会 Python 可视化或统计分析的同学。",
                1, 6, 1, 142, "正常", "2026-06-18 16:40", List.of("统计建模", "Python", "可视化", "招募中")),
            new RecruitPost(7, "ICPC 训练队招算法复盘队友", "队伍每周做算法专题训练，准备 ICPC 程序设计竞赛。希望找到能稳定刷题、整理题解、一起复盘的队友。",
                2, 7, 2, 267, "正常", "2026-06-19 09:30", List.of("ICPC", "算法", "题解", "招募中")),
            new RecruitPost(8, "挑战杯创业队招财务测算和路演同学", "项目关注社区助老服务平台，已有访谈提纲和商业模式初稿。需要市场调研、财务测算、路演表达方向队友。",
                4, 8, 3, 198, "正常", "2026-06-20 09:00", List.of("挑战杯", "财务测算", "路演", "调研")),
            new RecruitPost(9, "智能车队招控制算法和传感器调试队友", "智能车传感队准备视觉识别与路径控制方向，目前已有基础传感器测试记录，缺会 C 语言或控制算法的同学。",
                3, 9, 4, 156, "正常", "2026-06-20 13:45", List.of("智能车", "C语言", "控制算法", "传感器")),
            new RecruitPost(10, "英语演讲队招资料检索和视频支持", "我们围绕文化传播主题准备英语演讲材料，需要能做英文资料检索、演讲稿润色或视频剪辑的同学加入。",
                5, 10, 5, 119, "正常", "2026-06-21 11:00", List.of("英语演讲", "资料检索", "视频剪辑", "招募中")),
            new RecruitPost(11, "美赛队伍招英文摘要和图表表达队友", "城市治理建模队计划研究交通韧性评价，已有公开数据源。希望补充一位能处理英文摘要、模型假设或图表表达的队友。",
                1, 11, 1, 231, "正常", "2026-06-21 15:30", List.of("美赛", "英文写作", "图表", "建模")),
            new RecruitPost(12, "软件杯项目招产品原型和测试文档同学", "低代码校园服务队已有需求文档和数据库草图，正在推进原型设计与接口联调，欢迎前端交互或测试文档方向同学加入。",
                2, 12, 2, 306, "正常", "2026-06-22 09:55", List.of("软件杯", "低代码", "产品原型", "测试")),
            new RecruitPost(13, "节能减排项目招问卷和展示设计队友", "绿色能源商业队围绕校园节能数据监测设计低碳积分机制，需要会问卷分析、成本测算或展示设计的队友。",
                4, 13, 3, 164, "正常", "2026-06-22 14:40", List.of("节能减排", "问卷", "成本测算", "展示设计")),
            new RecruitPost(14, "物联网设计队招嵌入式和前端看板队友", "我们准备做宿舍安全监测终端，已完成传感器选型和接口梳理，缺嵌入式开发、前端看板或测试记录方向队友。",
                3, 14, 4, 143, "正常", "2026-06-22 19:20", List.of("物联网", "嵌入式", "前端看板", "测试")),
            new RecruitPost(15, "广告艺术大赛招文案策划和短视频脚本同学", "新媒体传播案例队围绕地方文旅品牌做整合传播方案，需要文案策划、视觉排版、短视频脚本方向队友。",
                5, 15, 5, 177, "正常", "2026-06-23 09:10", List.of("广告艺术", "文案", "短视频", "视觉排版")),
            new RecruitPost(16, "金融科技建模队招机器学习队友", "金融风控建模队准备构建小微企业信用评分模型，已有样例数据和指标体系，欢迎会统计建模或机器学习的同学加入。",
                1, 16, 1, 209, "正常", "2026-06-23 11:55", List.of("金融科技", "机器学习", "风控", "建模")),
            new RecruitPost(17, "蓝桥杯项目招接口测试和部署同学", "开源工具开发队准备做课程作业管理工具，已有后端基础，希望补充 React、接口测试或部署经验的队友。",
                2, 17, 2, 188, "正常", "2026-06-23 17:05", List.of("蓝桥杯", "React", "接口测试", "部署")),
            new RecruitPost(18, "公益项目路演队招 PPT 和财务预测队友", "项目关注校园公益服务数字化，已有用户访谈和路演结构，缺 PPT 设计、财务预测、问卷分析方向同学。",
                4, 18, 3, 132, "正常", "2026-06-24 09:25", List.of("公益项目", "PPT", "财务预测", "问卷分析")),
            new RecruitPost(19, "电子校赛队招 PCB 绘制和焊接调试队友", "PCB快速验证队围绕便携式测量模块开展原型验证，已有电路方案和采购清单，欢迎会 PCB 或实验报告整理的同学加入。",
                3, 19, 4, 97, "正常", "2026-06-24 13:55", List.of("PCB", "焊接调试", "电子校赛", "实验报告")),
            new RecruitPost(20, "商务英语案例队招英文材料和演示设计同学", "双语案例研究队准备分析跨境电商案例，已确定研究对象和展示框架，需要英文材料整理、案例分析、演示设计方向队友。",
                5, 20, 5, 113, "正常", "2026-06-24 18:40", List.of("商务英语", "案例分析", "演示设计", "跨境电商"))
        ));

        applications.addAll(List.of(
            new TeamApplication(1, 1, 4, "我可以负责论文结构和结果解释，也能参与赛前训练。", "待审核", "2026-06-22 10:05", ""),
            new TeamApplication(2, 2, 5, "我能做页面文案、英文材料和部分交互测试，希望参与项目展示。", "待审核", "2026-06-22 15:20", ""),
            new TeamApplication(3, 4, 1, "我可以提供数据分析和用户调研问卷处理支持。", "已通过", "2026-06-19 08:40", "2026-06-19 11:30"),
            new TeamApplication(4, 3, 2, "我偏软件开发，可以帮忙做可视化看板。", "已拒绝", "2026-06-18 13:25", "2026-06-18 20:00")
        ));

        announcements.addAll(List.of(
            new Announcement(1, "平台试运行公告", "本平台用于课程设计演示，已开放招募帖浏览、搜索、申请与后台统计功能。", "2026-06-18 08:00"),
            new Announcement(2, "竞赛方向维护说明", "管理员可维护数学建模、程序设计、创新创业、电子设计、外语与文科等分类。", "2026-06-19 09:20")
        ));
    }
}
