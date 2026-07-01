package com.example.teamup;

import com.example.teamup.Domain.Announcement;
import com.example.teamup.Domain.AnnouncementRequest;
import com.example.teamup.Domain.ApplicationRequest;
import com.example.teamup.Domain.BootstrapData;
import com.example.teamup.Domain.CategoryRequest;
import com.example.teamup.Domain.CompetitionCategory;
import com.example.teamup.Domain.DashboardStats;
import com.example.teamup.Domain.LeaderTransferRequest;
import com.example.teamup.Domain.LoginRequest;
import com.example.teamup.Domain.Notification;
import com.example.teamup.Domain.PageResult;
import com.example.teamup.Domain.PostRequest;
import com.example.teamup.Domain.ProfileRequest;
import com.example.teamup.Domain.Recommendation;
import com.example.teamup.Domain.RecruitPost;
import com.example.teamup.Domain.RegisterRequest;
import com.example.teamup.Domain.ReviewRequest;
import com.example.teamup.Domain.RoleUpdateRequest;
import com.example.teamup.Domain.Team;
import com.example.teamup.Domain.TeamApplication;
import com.example.teamup.Domain.TeamMember;
import com.example.teamup.Domain.TeamRequest;
import com.example.teamup.Domain.UserProfile;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

@Repository
public class MySqlPlatformRepository {
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private static final String ROLE_USER = "USER";
    private static final String ROLE_ADMIN = "ADMIN";
    private static final String ROLE_SUPER_ADMIN = "SUPER_ADMIN";

    private final String url;
    private final String username;
    private final String password;

    public MySqlPlatformRepository(
        @Value("${spring.datasource.url}") String url,
        @Value("${spring.datasource.username}") String username,
        @Value("${spring.datasource.password}") String password
    ) {
        this.url = url;
        this.username = username;
        this.password = password;
    }

    public BootstrapData bootstrap() {
        return withConnection(connection -> {
            List<UserProfile> fullUsers = allUsers(connection);
            List<CompetitionCategory> categories = allCategories(connection);
            List<Team> teams = allTeams(connection);
            List<TeamMember> members = allMembers(connection);
            List<RecruitPost> posts = allPosts(connection);
            List<TeamApplication> applications = allApplications(connection);
            List<Announcement> announcements = allAnnouncements(connection);
            List<Notification> notifications = allNotifications(connection);

            return new BootstrapData(
                safeUsers(fullUsers),
                categories,
                teams,
                members,
                posts,
                applications,
                announcements,
                notifications,
                stats(fullUsers, categories, teams, posts, applications),
                recommendations(fullUsers, categories, teams, posts, 1L)
            );
        });
    }

    public List<UserProfile> users() {
        return withConnection(connection -> safeUsers(allUsers(connection)));
    }

    public Optional<UserProfile> login(LoginRequest request) {
        if (request == null) {
            return Optional.empty();
        }
        return withConnection(connection -> allUsers(connection).stream()
            .filter(UserProfile::enabled)
            .filter(user -> user.username().equals(request.username()))
            .filter(user -> user.password().equals(request.password()))
            .findFirst()
            .map(UserProfile::safe));
    }

    public UserProfile register(RegisterRequest request) {
        return withTransaction(connection -> {
            String userName = text(request.username(), "");
            if (!StringUtils.hasText(userName)) {
                throw new IllegalArgumentException("用户名不能为空");
            }
            if (exists(connection, "SELECT 1 FROM users WHERE username = ?", userName)) {
                throw new IllegalArgumentException("用户名已存在");
            }

            long id = nextId(connection, "users");
            UserProfile user = new UserProfile(
                id,
                userName,
                text(request.password(), "123456"),
                "USER",
                text(request.name(), "新同学"),
                text(request.school(), "未填写学校"),
                text(request.grade(), "2024级"),
                "信息管理与信息系统",
                "",
                "正在完善个人资料。",
                "待补充技能标签。",
                "希望找到目标一致、沟通积极的竞赛伙伴。",
                List.of("沟通协作"),
                List.of("创新创业"),
                "",
                "",
                true
            );
            insertUser(connection, user);
            return user.safe();
        });
    }

    public UserProfile updateProfile(long id, ProfileRequest request) {
        return withTransaction(connection -> {
            UserProfile old = findUser(connection, id);
            UserProfile updated = new UserProfile(
                old.id(),
                old.username(),
                old.password(),
                old.role(),
                text(request.name(), old.name()),
                text(request.school(), old.school()),
                text(request.grade(), old.grade()),
                text(request.major(), old.major()),
                text(request.contact(), old.contact()),
                text(request.bio(), old.bio()),
                text(request.skills(), old.skills()),
                text(request.recruitNote(), old.recruitNote()),
                listOrDefault(request.skillTags(), old.skillTags()),
                listOrDefault(request.interests(), old.interests()),
                text(request.avatar(), old.avatar()),
                text(request.avatarText(), old.avatarText()),
                old.enabled()
            );
            update(connection, """
                UPDATE users
                SET name = ?, school = ?, grade = ?, major = ?, contact = ?, bio = ?, skills = ?,
                    recruit_note = ?, skill_tags = ?, interests = ?, avatar = ?, avatar_text = ?
                WHERE id = ?
                """, updated.name(), updated.school(), updated.grade(), updated.major(), updated.contact(),
                updated.bio(), updated.skills(), updated.recruitNote(), join(updated.skillTags()),
                join(updated.interests()), updated.avatar(), updated.avatarText(), updated.id());
            return updated.safe();
        });
    }

    public UserProfile updateAvatar(long id, String avatarUrl) {
        return withTransaction(connection -> {
            UserProfile old = findUser(connection, id);
            String avatar = text(avatarUrl, old.avatar());
            update(connection, "UPDATE users SET avatar = ? WHERE id = ?", avatar, id);
            return new UserProfile(old.id(), old.username(), old.password(), old.role(), old.name(), old.school(),
                old.grade(), old.major(), old.contact(), old.bio(), old.skills(), old.recruitNote(), old.skillTags(),
                old.interests(), avatar, old.avatarText(), old.enabled()).safe();
        });
    }

    public UserProfile updateUserRole(long id, long operatorId, RoleUpdateRequest request) {
        return withTransaction(connection -> {
            requireSuperAdmin(connection, operatorId);
            UserProfile target = findUser(connection, id);
            if (ROLE_SUPER_ADMIN.equals(target.role())) {
                throw new IllegalArgumentException("超级管理员身份只能在数据库中维护");
            }
            String role = normalizeAssignableRole(request.role());
            update(connection, "UPDATE users SET role = ? WHERE id = ?", role, id);
            return new UserProfile(target.id(), target.username(), target.password(), role, target.name(), target.school(),
                target.grade(), target.major(), target.contact(), target.bio(), target.skills(), target.recruitNote(),
                target.skillTags(), target.interests(), target.avatar(), target.avatarText(), target.enabled()).safe();
        });
    }

    public List<RecruitPost> posts(String keyword, Long categoryId, String sort) {
        return withConnection(connection -> searchPosts(connection, keyword, categoryId, sort));
    }

    public PageResult<RecruitPost> pagedPosts(String keyword, Long categoryId, String sort, int page, int size) {
        return withConnection(connection -> searchPostsPage(connection, keyword, categoryId, sort, page, size));
    }

    public Optional<RecruitPost> post(long id) {
        return withTransaction(connection -> {
            Optional<RecruitPost> found = findPost(connection, id);
            if (found.isEmpty()) {
                return Optional.empty();
            }
            update(connection, "UPDATE recruit_posts SET views = views + 1 WHERE id = ?", id);
            RecruitPost post = found.get();
            return Optional.of(new RecruitPost(post.id(), post.title(), post.body(), post.authorId(), post.teamId(),
                post.categoryId(), post.views() + 1, post.status(), post.createdAt(), post.tags()));
        });
    }

    public RecruitPost createPost(PostRequest request) {
        return withTransaction(connection -> {
            long id = nextId(connection, "recruit_posts");
            RecruitPost post = new RecruitPost(
                id,
                text(request.title(), "新的竞赛招募令"),
                text(request.body(), "欢迎加入我们的队伍。"),
                request.authorId(),
                request.teamId(),
                request.categoryId(),
                0,
                "正常",
                now(),
                listOrDefault(request.tags(), List.of("招募中"))
            );
            insertPost(connection, post);
            return post;
        });
    }

    public RecruitPost updatePost(long id, PostRequest request) {
        return withTransaction(connection -> {
            RecruitPost old = findPost(connection, id)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));
            RecruitPost updated = new RecruitPost(
                old.id(),
                text(request.title(), old.title()),
                text(request.body(), old.body()),
                old.authorId(),
                request.teamId() > 0 ? request.teamId() : old.teamId(),
                request.categoryId() > 0 ? request.categoryId() : old.categoryId(),
                old.views(),
                old.status(),
                old.createdAt(),
                listOrDefault(request.tags(), old.tags())
            );
            update(connection, """
                UPDATE recruit_posts
                SET title = ?, body = ?, team_id = ?, category_id = ?, tags = ?
                WHERE id = ?
                """, updated.title(), updated.body(), updated.teamId(), updated.categoryId(), join(updated.tags()), updated.id());
            return updated;
        });
    }

    public void deletePost(long id) {
        withTransaction(connection -> {
            int deleted = update(connection, "DELETE FROM recruit_posts WHERE id = ?", id);
            if (deleted == 0) {
                throw new IllegalArgumentException("Post not found");
            }
            return null;
        });
    }

    public List<Team> teams(String keyword, Long categoryId) {
        return withConnection(connection -> searchTeams(connection, keyword, categoryId));
    }

    public Optional<Team> team(long id) {
        return withConnection(connection -> findTeam(connection, id));
    }

    public Team createTeam(TeamRequest request) {
        return withTransaction(connection -> {
            long id = nextId(connection, "teams");
            Team team = new Team(
                id,
                text(request.name(), "新的竞赛队伍"),
                request.leaderId(),
                request.categoryId(),
                text(request.school(), "未填写学校"),
                text(request.competition(), "待确定竞赛"),
                text(request.teacher(), "待邀请"),
                text(request.description(), "队伍简介待完善。"),
                text(request.requirements(), "欢迎有热情的同学加入。"),
                Math.max(request.maxMembers(), 2),
                text(request.status(), "招募中"),
                0,
                now()
            );
            insertTeam(connection, team);
            TeamMember leader = new TeamMember(nextId(connection, "team_members"), id, request.leaderId(), "队长", now());
            insertMember(connection, leader);
            return team;
        });
    }

    public Team updateTeam(long id, TeamRequest request) {
        return withTransaction(connection -> {
            Team old = findTeam(connection, id)
                .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            if (request.leaderId() != old.leaderId()) {
                throw new IllegalArgumentException("仅队长可以修改队伍资料");
            }
            Team updated = new Team(
                old.id(),
                text(request.name(), old.name()),
                old.leaderId(),
                request.categoryId() > 0 ? request.categoryId() : old.categoryId(),
                text(request.school(), old.school()),
                text(request.competition(), old.competition()),
                text(request.teacher(), old.teacher()),
                text(request.description(), old.description()),
                text(request.requirements(), old.requirements()),
                Math.max(request.maxMembers(), 2),
                text(request.status(), old.status()),
                old.views(),
                old.createdAt()
            );
            update(connection, """
                UPDATE teams
                SET name = ?, category_id = ?, school = ?, competition = ?, teacher = ?,
                    description = ?, requirements = ?, max_members = ?, status = ?
                WHERE id = ?
                """, updated.name(), updated.categoryId(), updated.school(), updated.competition(), updated.teacher(),
                updated.description(), updated.requirements(), updated.maxMembers(), updated.status(), updated.id());
            return updated;
        });
    }

    public void deleteTeam(long id, long leaderId) {
        withTransaction(connection -> {
            Team team = findTeam(connection, id)
                .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            if (team.leaderId() != leaderId) {
                throw new IllegalArgumentException("仅队长可以解散队伍");
            }
            for (TeamMember member : allMembers(connection)) {
                if (member.teamId() == id && member.userId() != leaderId) {
                    insertNotification(connection, member.userId(), "TEAM_DISSOLVED", "队伍已解散",
                        "「" + team.name() + "」已由队长解散");
                }
            }
            update(connection, "DELETE FROM team_applications WHERE team_id = ?", id);
            update(connection, "DELETE FROM team_members WHERE team_id = ?", id);
            update(connection, "DELETE FROM recruit_posts WHERE team_id = ?", id);
            update(connection, "DELETE FROM teams WHERE id = ?", id);
            return null;
        });
    }

    public List<TeamMember> teamMembers(long teamId) {
        return withConnection(connection -> allMembers(connection).stream()
            .filter(member -> member.teamId() == teamId)
            .toList());
    }

    public void removeTeamMember(long teamId, long userId, long requesterId) {
        withTransaction(connection -> {
            Team team = findTeam(connection, teamId)
                .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            if (team.leaderId() == userId) {
                throw new IllegalArgumentException("队长不能直接退出队伍，请先转让队长或删除队伍");
            }
            if (requesterId != userId && requesterId != team.leaderId()) {
                throw new IllegalArgumentException("仅本人或队长可以移除队伍成员");
            }
            int deleted = update(connection, "DELETE FROM team_members WHERE team_id = ? AND user_id = ?", teamId, userId);
            if (deleted == 0) {
                throw new IllegalArgumentException("Team member not found");
            }
            if (requesterId == team.leaderId() && requesterId != userId) {
                insertNotification(connection, userId, "TEAM_MEMBER_REMOVED", "队伍成员状态变更",
                    "你已被移出「" + team.name() + "」");
            }
            return null;
        });
    }

    public Team transferLeader(long teamId, LeaderTransferRequest request) {
        return withTransaction(connection -> {
            Team old = findTeam(connection, teamId)
                .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            if (request.requesterId() != old.leaderId()) {
                throw new IllegalArgumentException("仅当前队长可以转让队长");
            }
            if (request.newLeaderId() == old.leaderId()) {
                throw new IllegalArgumentException("该成员已经是队长");
            }
            if (!exists(connection, "SELECT 1 FROM team_members WHERE team_id = ? AND user_id = ?", teamId, request.newLeaderId())) {
                throw new IllegalArgumentException("新队长必须是当前队伍成员");
            }
            update(connection, "UPDATE teams SET leader_id = ? WHERE id = ?", request.newLeaderId(), teamId);
            update(connection, "UPDATE team_members SET team_role = ? WHERE team_id = ? AND user_id = ?", "成员", teamId, old.leaderId());
            update(connection, "UPDATE team_members SET team_role = ? WHERE team_id = ? AND user_id = ?", "队长", teamId, request.newLeaderId());
            UserProfile newLeader = findUser(connection, request.newLeaderId());
            insertNotification(connection, request.newLeaderId(), "TEAM_LEADER_TRANSFERRED", "你已成为队长",
                "你已成为「" + old.name() + "」的新队长");
            insertNotification(connection, old.leaderId(), "TEAM_LEADER_TRANSFERRED", "队长已转让",
                "你已将「" + old.name() + "」的队长转让给 " + newLeader.name());
            return new Team(old.id(), old.name(), request.newLeaderId(), old.categoryId(), old.school(), old.competition(),
                old.teacher(), old.description(), old.requirements(), old.maxMembers(), old.status(), old.views(), old.createdAt());
        });
    }

    public TeamApplication apply(long teamId, ApplicationRequest request) {
        return withTransaction(connection -> {
            Team team = findTeam(connection, teamId)
                .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            UserProfile applicant = findUser(connection, request.userId());
            TeamApplication application = new TeamApplication(
                nextId(connection, "team_applications"),
                teamId,
                request.userId(),
                text(request.reason(), "希望加入该队伍共同完成竞赛。"),
                "待审核",
                now(),
                ""
            );
            insertApplication(connection, application);
            insertNotification(connection, team.leaderId(), "APPLICATION_SUBMITTED", "新的入队申请",
                applicant.name() + " 申请加入「" + team.name() + "」");
            return application;
        });
    }

    public TeamApplication review(long id, ReviewRequest request) {
        return withTransaction(connection -> {
            TeamApplication old = findApplication(connection, id);
            Team team = findTeam(connection, old.teamId())
                .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            String status = Objects.equals(request.status(), "已拒绝") ? "已拒绝" : "已通过";
            TeamApplication updated = new TeamApplication(old.id(), old.teamId(), old.userId(), old.reason(), status, old.submittedAt(), now());
            update(connection, "UPDATE team_applications SET status = ?, reviewed_at = ? WHERE id = ?", updated.status(), updated.reviewedAt(), updated.id());
            if ("已通过".equals(status) && !exists(connection,
                "SELECT 1 FROM team_members WHERE team_id = ? AND user_id = ?", old.teamId(), old.userId())) {
                insertMember(connection, new TeamMember(nextId(connection, "team_members"), old.teamId(), old.userId(), "成员", now()));
            }
            insertNotification(connection, old.userId(), "APPLICATION_REVIEWED", "入队申请已" + status.substring(1),
                "你加入「" + team.name() + "」的申请已" + status.substring(1));
            return updated;
        });
    }

    public void deleteApplication(long id, long userId) {
        withTransaction(connection -> {
            TeamApplication application = findApplication(connection, id);
            if (application.userId() != userId) {
                throw new SecurityException("只能删除自己的入队申请记录");
            }
            if ("待审核".equals(application.status())) {
                Team team = findTeam(connection, application.teamId())
                    .orElseThrow(() -> new IllegalArgumentException("Team not found"));
                UserProfile applicant = findUser(connection, userId);
                insertNotification(connection, team.leaderId(), "APPLICATION_WITHDRAWN", "入队申请已撤销",
                    applicant.name() + " 撤销了加入「" + team.name() + "」的申请");
            }
            update(connection, "DELETE FROM team_applications WHERE id = ?", id);
            return null;
        });
    }

    public List<TeamApplication> applications() {
        return withConnection(this::allApplications);
    }

    public DashboardStats stats(long operatorId) {
        return withConnection(connection -> {
            requireAdmin(connection, operatorId);
            return stats(allUsers(connection), allCategories(connection), allTeams(connection),
                allPosts(connection), allApplications(connection));
        });
    }

    public List<Recommendation> recommendations(long userId) {
        return withConnection(connection -> recommendations(allUsers(connection), allCategories(connection), allTeams(connection),
            allPosts(connection), userId));
    }

    public List<CompetitionCategory> categories() {
        return withConnection(this::allCategories);
    }

    public CompetitionCategory createCategory(long operatorId, CategoryRequest request) {
        return withTransaction(connection -> {
            requireAdmin(connection, operatorId);
            String name = text(request.name(), "");
            if (!StringUtils.hasText(name)) {
                throw new IllegalArgumentException("分类名称不能为空");
            }
            if (exists(connection, "SELECT 1 FROM competition_categories WHERE name = ?", name)) {
                throw new IllegalArgumentException("分类名称已存在");
            }
            CompetitionCategory category = new CompetitionCategory(nextId(connection, "competition_categories"),
                name, text(request.description(), "竞赛方向说明待完善。"), text(request.color(), "#64748b"));
            insertCategory(connection, category);
            return category;
        });
    }

    public CompetitionCategory updateCategory(long id, long operatorId, CategoryRequest request) {
        return withTransaction(connection -> {
            requireAdmin(connection, operatorId);
            CompetitionCategory old = findCategory(connection, id);
            String name = text(request.name(), old.name());
            if (exists(connection, "SELECT 1 FROM competition_categories WHERE name = ? AND id <> ?", name, id)) {
                throw new IllegalArgumentException("分类名称已存在");
            }
            CompetitionCategory updated = new CompetitionCategory(old.id(), name,
                text(request.description(), old.description()), text(request.color(), old.color()));
            update(connection, "UPDATE competition_categories SET name = ?, description = ?, color = ? WHERE id = ?",
                updated.name(), updated.description(), updated.color(), updated.id());
            return updated;
        });
    }

    public void deleteCategory(long id, long operatorId) {
        withTransaction(connection -> {
            requireAdmin(connection, operatorId);
            if (exists(connection, "SELECT 1 FROM teams WHERE category_id = ?", id)
                || exists(connection, "SELECT 1 FROM recruit_posts WHERE category_id = ?", id)) {
                throw new IllegalArgumentException("该分类已被队伍或招募令使用，不能删除");
            }
            int deleted = update(connection, "DELETE FROM competition_categories WHERE id = ?", id);
            if (deleted == 0) {
                throw new IllegalArgumentException("Category not found");
            }
            return null;
        });
    }

    public List<Announcement> announcements() {
        return withConnection(this::allAnnouncements);
    }

    public Announcement createAnnouncement(long operatorId, AnnouncementRequest request) {
        return withTransaction(connection -> {
            requireAdmin(connection, operatorId);
            Announcement announcement = new Announcement(nextId(connection, "announcements"),
                text(request.title(), "新的平台公告"), text(request.body(), "公告内容待完善。"), now());
            insertAnnouncement(connection, announcement);
            return announcement;
        });
    }

    public Announcement updateAnnouncement(long id, long operatorId, AnnouncementRequest request) {
        return withTransaction(connection -> {
            requireAdmin(connection, operatorId);
            Announcement old = findAnnouncement(connection, id);
            Announcement updated = new Announcement(old.id(), text(request.title(), old.title()), text(request.body(), old.body()), old.publishedAt());
            update(connection, "UPDATE announcements SET title = ?, body = ? WHERE id = ?", updated.title(), updated.body(), updated.id());
            return updated;
        });
    }

    public void deleteAnnouncement(long id, long operatorId) {
        withTransaction(connection -> {
            requireAdmin(connection, operatorId);
            update(connection, "DELETE FROM announcements WHERE id = ?", id);
            return null;
        });
    }

    public List<Notification> notifications(long userId) {
        return withConnection(connection -> userNotifications(connection, userId));
    }

    public Notification markNotificationRead(long id) {
        return withTransaction(connection -> {
            Notification old = findNotification(connection, id);
            if (!old.read()) {
                update(connection, "UPDATE notifications SET read_at = ? WHERE id = ?", now(), id);
            }
            return findNotification(connection, id);
        });
    }

    public List<Notification> markAllNotificationsRead(long userId) {
        return withTransaction(connection -> {
            update(connection, "UPDATE notifications SET read_at = ? WHERE user_id = ? AND (read_at IS NULL OR read_at = '')", now(), userId);
            return userNotifications(connection, userId);
        });
    }

    public List<TeamMember> members() {
        return withConnection(this::allMembers);
    }

    private List<UserProfile> allUsers(Connection connection) throws SQLException {
        return query(connection, """
            SELECT id, username, password, role, name, school, grade, major, contact, bio, skills,
                   recruit_note, skill_tags, interests, avatar, avatar_text, enabled
            FROM users
            ORDER BY id
            """, this::mapUser);
    }

    private List<CompetitionCategory> allCategories(Connection connection) throws SQLException {
        return query(connection, """
            SELECT id, name, description, color
            FROM competition_categories
            ORDER BY id
            """, resultSet -> new CompetitionCategory(
            resultSet.getLong("id"),
            value(resultSet, "name"),
            value(resultSet, "description"),
            value(resultSet, "color")
        ));
    }

    private List<Team> allTeams(Connection connection) throws SQLException {
        return query(connection, """
            SELECT id, name, leader_id, category_id, school, competition, teacher, description,
                   requirements, max_members, status, views, created_at
            FROM teams
            ORDER BY id
            """, this::mapTeam);
    }

    private List<Team> searchTeams(Connection connection, String keyword, Long categoryId) throws SQLException {
        StringBuilder sql = new StringBuilder("""
            SELECT DISTINCT t.id, t.name, t.leader_id, t.category_id, t.school, t.competition, t.teacher,
                   t.description, t.requirements, t.max_members, t.status, t.views, t.created_at
            FROM teams t
            LEFT JOIN users leader ON leader.id = t.leader_id
            LEFT JOIN competition_categories c ON c.id = t.category_id
            WHERE 1 = 1
            """);
        List<Object> args = new ArrayList<>();
        if (categoryId != null) {
            sql.append(" AND t.category_id = ?");
            args.add(categoryId);
        }
        if (StringUtils.hasText(keyword)) {
            String like = like(keyword);
            sql.append("""
                 AND (
                    LOWER(t.name) LIKE ?
                    OR LOWER(t.school) LIKE ?
                    OR LOWER(t.competition) LIKE ?
                    OR LOWER(COALESCE(t.teacher, '')) LIKE ?
                    OR LOWER(COALESCE(t.description, '')) LIKE ?
                    OR LOWER(COALESCE(t.requirements, '')) LIKE ?
                    OR LOWER(COALESCE(leader.name, '')) LIKE ?
                    OR LOWER(COALESCE(leader.username, '')) LIKE ?
                    OR LOWER(COALESCE(c.name, '')) LIKE ?
                )
                """);
            addRepeated(args, like, 9);
        }
        sql.append(" ORDER BY t.id DESC");
        return query(connection, sql.toString(), this::mapTeam, args.toArray());
    }

    private List<TeamMember> allMembers(Connection connection) throws SQLException {
        return query(connection, """
            SELECT id, team_id, user_id, team_role, joined_at
            FROM team_members
            ORDER BY id
            """, resultSet -> new TeamMember(
            resultSet.getLong("id"),
            resultSet.getLong("team_id"),
            resultSet.getLong("user_id"),
            value(resultSet, "team_role"),
            value(resultSet, "joined_at")
        ));
    }

    private List<RecruitPost> allPosts(Connection connection) throws SQLException {
        return query(connection, """
            SELECT id, title, body, author_id, team_id, category_id, views, status, created_at, tags
            FROM recruit_posts
            ORDER BY id
            """, this::mapPost);
    }

    private List<RecruitPost> searchPosts(Connection connection, String keyword, Long categoryId, String sort) throws SQLException {
        StringBuilder sql = new StringBuilder("""
            SELECT DISTINCT p.id, p.title, p.body, p.author_id, p.team_id, p.category_id,
                   p.views, p.status, p.created_at, p.tags
            FROM recruit_posts p
            LEFT JOIN teams t ON t.id = p.team_id
            LEFT JOIN users author ON author.id = p.author_id
            LEFT JOIN users leader ON leader.id = t.leader_id
            LEFT JOIN competition_categories c ON c.id = p.category_id
            WHERE 1 = 1
            """);
        List<Object> args = new ArrayList<>();
        appendPostFilters(sql, args, keyword, categoryId);
        if ("hot".equals(sort)) {
            sql.append(" ORDER BY p.views DESC, p.id DESC");
        } else {
            sql.append(" ORDER BY p.created_at DESC, p.id DESC");
        }
        return query(connection, sql.toString(), this::mapPost, args.toArray());
    }

    private PageResult<RecruitPost> searchPostsPage(Connection connection, String keyword, Long categoryId, String sort, int page, int size) throws SQLException {
        int safeSize = Math.max(1, Math.min(size, 50));
        int safePage = Math.max(1, page);
        StringBuilder countSql = new StringBuilder("""
            SELECT COUNT(DISTINCT p.id)
            FROM recruit_posts p
            LEFT JOIN teams t ON t.id = p.team_id
            LEFT JOIN users author ON author.id = p.author_id
            LEFT JOIN users leader ON leader.id = t.leader_id
            LEFT JOIN competition_categories c ON c.id = p.category_id
            WHERE 1 = 1
            """);
        List<Object> countArgs = new ArrayList<>();
        appendPostFilters(countSql, countArgs, keyword, categoryId);
        long total = queryLong(connection, countSql.toString(), countArgs.toArray());
        int totalPages = (int) Math.max(1, Math.ceil(total / (double) safeSize));
        safePage = Math.min(safePage, totalPages);

        StringBuilder pageSql = new StringBuilder("""
            SELECT DISTINCT p.id, p.title, p.body, p.author_id, p.team_id, p.category_id,
                   p.views, p.status, p.created_at, p.tags
            FROM recruit_posts p
            LEFT JOIN teams t ON t.id = p.team_id
            LEFT JOIN users author ON author.id = p.author_id
            LEFT JOIN users leader ON leader.id = t.leader_id
            LEFT JOIN competition_categories c ON c.id = p.category_id
            WHERE 1 = 1
            """);
        List<Object> pageArgs = new ArrayList<>();
        appendPostFilters(pageSql, pageArgs, keyword, categoryId);
        if ("hot".equals(sort)) {
            pageSql.append(" ORDER BY p.views DESC, p.id DESC");
        } else {
            pageSql.append(" ORDER BY p.created_at DESC, p.id DESC");
        }
        pageSql.append(" LIMIT ? OFFSET ?");
        pageArgs.add(safeSize);
        pageArgs.add((safePage - 1) * safeSize);
        return new PageResult<>(query(connection, pageSql.toString(), this::mapPost, pageArgs.toArray()),
            safePage, safeSize, total, totalPages);
    }

    private void appendPostFilters(StringBuilder sql, List<Object> args, String keyword, Long categoryId) {
        if (categoryId != null) {
            sql.append(" AND p.category_id = ?");
            args.add(categoryId);
        }
        if (StringUtils.hasText(keyword)) {
            String like = like(keyword);
            sql.append("""
                 AND (
                    LOWER(p.title) LIKE ?
                    OR LOWER(p.body) LIKE ?
                    OR LOWER(COALESCE(p.tags, '')) LIKE ?
                    OR LOWER(COALESCE(t.name, '')) LIKE ?
                    OR LOWER(COALESCE(t.school, '')) LIKE ?
                    OR LOWER(COALESCE(t.competition, '')) LIKE ?
                    OR LOWER(COALESCE(t.teacher, '')) LIKE ?
                    OR LOWER(COALESCE(t.description, '')) LIKE ?
                    OR LOWER(COALESCE(t.requirements, '')) LIKE ?
                    OR LOWER(COALESCE(author.name, '')) LIKE ?
                    OR LOWER(COALESCE(author.username, '')) LIKE ?
                    OR LOWER(COALESCE(leader.name, '')) LIKE ?
                    OR LOWER(COALESCE(leader.username, '')) LIKE ?
                    OR LOWER(COALESCE(c.name, '')) LIKE ?
                )
                """);
            addRepeated(args, like, 14);
        }
    }

    private List<TeamApplication> allApplications(Connection connection) throws SQLException {
        return query(connection, """
            SELECT id, team_id, user_id, reason, status, submitted_at, reviewed_at
            FROM team_applications
            ORDER BY id
            """, this::mapApplication);
    }

    private List<Announcement> allAnnouncements(Connection connection) throws SQLException {
        return query(connection, """
            SELECT id, title, body, published_at
            FROM announcements
            ORDER BY id DESC
            """, resultSet -> new Announcement(
            resultSet.getLong("id"),
            value(resultSet, "title"),
            value(resultSet, "body"),
            value(resultSet, "published_at")
        ));
    }

    private List<Notification> allNotifications(Connection connection) throws SQLException {
        return query(connection, """
            SELECT id, user_id, type, title, body, read_at, created_at
            FROM notifications
            ORDER BY id DESC
            """, this::mapNotification);
    }

    private List<Notification> userNotifications(Connection connection, long userId) throws SQLException {
        return query(connection, """
            SELECT id, user_id, type, title, body, read_at, created_at
            FROM notifications
            WHERE user_id = ?
            ORDER BY id DESC
            """, this::mapNotification, userId);
    }

    private UserProfile findUser(Connection connection, long id) throws SQLException {
        return query(connection, """
            SELECT id, username, password, role, name, school, grade, major, contact, bio, skills,
                   recruit_note, skill_tags, interests, avatar, avatar_text, enabled
            FROM users
            WHERE id = ?
            """, this::mapUser, id).stream()
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private Optional<Team> findTeam(Connection connection, long id) throws SQLException {
        return query(connection, """
            SELECT id, name, leader_id, category_id, school, competition, teacher, description,
                   requirements, max_members, status, views, created_at
            FROM teams
            WHERE id = ?
            """, this::mapTeam, id).stream().findFirst();
    }

    private Optional<RecruitPost> findPost(Connection connection, long id) throws SQLException {
        return query(connection, """
            SELECT id, title, body, author_id, team_id, category_id, views, status, created_at, tags
            FROM recruit_posts
            WHERE id = ?
            """, this::mapPost, id).stream().findFirst();
    }

    private TeamApplication findApplication(Connection connection, long id) throws SQLException {
        return query(connection, """
            SELECT id, team_id, user_id, reason, status, submitted_at, reviewed_at
            FROM team_applications
            WHERE id = ?
            """, this::mapApplication, id).stream()
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("Application not found"));
    }

    private Announcement findAnnouncement(Connection connection, long id) throws SQLException {
        return query(connection, """
            SELECT id, title, body, published_at
            FROM announcements
            WHERE id = ?
            """, resultSet -> new Announcement(
            resultSet.getLong("id"),
            value(resultSet, "title"),
            value(resultSet, "body"),
            value(resultSet, "published_at")
        ), id).stream()
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("Announcement not found"));
    }

    private CompetitionCategory findCategory(Connection connection, long id) throws SQLException {
        return query(connection, """
            SELECT id, name, description, color
            FROM competition_categories
            WHERE id = ?
            """, resultSet -> new CompetitionCategory(
            resultSet.getLong("id"),
            value(resultSet, "name"),
            value(resultSet, "description"),
            value(resultSet, "color")
        ), id).stream()
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("Category not found"));
    }

    private Notification findNotification(Connection connection, long id) throws SQLException {
        return query(connection, """
            SELECT id, user_id, type, title, body, read_at, created_at
            FROM notifications
            WHERE id = ?
            """, this::mapNotification, id).stream()
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("Notification not found"));
    }

    private UserProfile mapUser(ResultSet resultSet) throws SQLException {
        return new UserProfile(
            resultSet.getLong("id"),
            value(resultSet, "username"),
            value(resultSet, "password"),
            value(resultSet, "role"),
            value(resultSet, "name"),
            value(resultSet, "school"),
            value(resultSet, "grade"),
            value(resultSet, "major"),
            value(resultSet, "contact"),
            value(resultSet, "bio"),
            value(resultSet, "skills"),
            value(resultSet, "recruit_note"),
            splitList(value(resultSet, "skill_tags")),
            splitList(value(resultSet, "interests")),
            value(resultSet, "avatar"),
            value(resultSet, "avatar_text"),
            resultSet.getBoolean("enabled")
        );
    }

    private Team mapTeam(ResultSet resultSet) throws SQLException {
        return new Team(
            resultSet.getLong("id"),
            value(resultSet, "name"),
            resultSet.getLong("leader_id"),
            resultSet.getLong("category_id"),
            value(resultSet, "school"),
            value(resultSet, "competition"),
            value(resultSet, "teacher"),
            value(resultSet, "description"),
            value(resultSet, "requirements"),
            resultSet.getInt("max_members"),
            value(resultSet, "status"),
            resultSet.getInt("views"),
            value(resultSet, "created_at")
        );
    }

    private RecruitPost mapPost(ResultSet resultSet) throws SQLException {
        return new RecruitPost(
            resultSet.getLong("id"),
            value(resultSet, "title"),
            value(resultSet, "body"),
            resultSet.getLong("author_id"),
            resultSet.getLong("team_id"),
            resultSet.getLong("category_id"),
            resultSet.getInt("views"),
            value(resultSet, "status"),
            value(resultSet, "created_at"),
            splitList(value(resultSet, "tags"))
        );
    }

    private TeamApplication mapApplication(ResultSet resultSet) throws SQLException {
        return new TeamApplication(
            resultSet.getLong("id"),
            resultSet.getLong("team_id"),
            resultSet.getLong("user_id"),
            value(resultSet, "reason"),
            value(resultSet, "status"),
            value(resultSet, "submitted_at"),
            value(resultSet, "reviewed_at")
        );
    }

    private Notification mapNotification(ResultSet resultSet) throws SQLException {
        String readAt = value(resultSet, "read_at");
        return new Notification(
            resultSet.getLong("id"),
            resultSet.getLong("user_id"),
            value(resultSet, "type"),
            value(resultSet, "title"),
            value(resultSet, "body"),
            StringUtils.hasText(readAt),
            value(resultSet, "created_at"),
            readAt
        );
    }

    private void insertUser(Connection connection, UserProfile user) throws SQLException {
        update(connection, """
            INSERT INTO users (id, username, password, role, name, school, grade, major, contact, bio, skills,
                               recruit_note, skill_tags, interests, avatar, avatar_text, enabled)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, user.id(), user.username(), user.password(), user.role(), user.name(), user.school(), user.grade(),
            user.major(), user.contact(), user.bio(), user.skills(), user.recruitNote(), join(user.skillTags()),
            join(user.interests()), user.avatar(), user.avatarText(), user.enabled());
    }

    private void insertCategory(Connection connection, CompetitionCategory category) throws SQLException {
        update(connection, "INSERT INTO competition_categories (id, name, description, color) VALUES (?, ?, ?, ?)",
            category.id(), category.name(), category.description(), category.color());
    }

    private void insertTeam(Connection connection, Team team) throws SQLException {
        update(connection, """
            INSERT INTO teams (id, name, leader_id, category_id, school, competition, teacher, description,
                               requirements, max_members, status, views, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, team.id(), team.name(), team.leaderId(), team.categoryId(), team.school(), team.competition(),
            team.teacher(), team.description(), team.requirements(), team.maxMembers(), team.status(), team.views(),
            team.createdAt());
    }

    private void insertMember(Connection connection, TeamMember member) throws SQLException {
        update(connection, "INSERT INTO team_members (id, team_id, user_id, team_role, joined_at) VALUES (?, ?, ?, ?, ?)",
            member.id(), member.teamId(), member.userId(), member.teamRole(), member.joinedAt());
    }

    private void insertPost(Connection connection, RecruitPost post) throws SQLException {
        update(connection, """
            INSERT INTO recruit_posts (id, title, body, author_id, team_id, category_id, views, status, created_at, tags)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, post.id(), post.title(), post.body(), post.authorId(), post.teamId(), post.categoryId(), post.views(),
            post.status(), post.createdAt(), join(post.tags()));
    }

    private void insertApplication(Connection connection, TeamApplication application) throws SQLException {
        update(connection, """
            INSERT INTO team_applications (id, team_id, user_id, reason, status, submitted_at, reviewed_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """, application.id(), application.teamId(), application.userId(), application.reason(),
            application.status(), application.submittedAt(), application.reviewedAt());
    }

    private void insertAnnouncement(Connection connection, Announcement announcement) throws SQLException {
        update(connection, "INSERT INTO announcements (id, title, body, published_at) VALUES (?, ?, ?, ?)",
            announcement.id(), announcement.title(), announcement.body(), announcement.publishedAt());
    }

    private void insertNotification(Connection connection, long userId, String type, String title, String body) throws SQLException {
        update(connection, """
            INSERT INTO notifications (id, user_id, type, title, body, read_at, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """, nextId(connection, "notifications"), userId, type, title, body, "", now());
    }

    private DashboardStats stats(
        List<UserProfile> users,
        List<CompetitionCategory> categories,
        List<Team> teams,
        List<RecruitPost> posts,
        List<TeamApplication> applications
    ) {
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

    private List<Recommendation> recommendations(
        List<UserProfile> users,
        List<CompetitionCategory> categories,
        List<Team> teams,
        List<RecruitPost> posts,
        long userId
    ) {
        if (users.isEmpty()) {
            return List.of();
        }
        UserProfile user = users.stream().filter(item -> item.id() == userId).findFirst().orElse(users.getFirst());
        return posts.stream()
            .map(post -> recommendationFor(user, post, teams, categories))
            .filter(recommendation -> recommendation.score() > 0)
            .sorted(Comparator.comparing(Recommendation::score).reversed())
            .limit(5)
            .toList();
    }

    private Recommendation recommendationFor(UserProfile user, RecruitPost post, List<Team> teams, List<CompetitionCategory> categories) {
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

    private List<UserProfile> safeUsers(List<UserProfile> users) {
        return users.stream().map(UserProfile::safe).toList();
    }

    private UserProfile requireAdmin(Connection connection, long operatorId) throws SQLException {
        UserProfile operator = findUser(connection, operatorId);
        if (!isAdminRole(operator.role())) {
            throw new SecurityException("需要管理员权限");
        }
        return operator;
    }

    private UserProfile requireSuperAdmin(Connection connection, long operatorId) throws SQLException {
        UserProfile operator = findUser(connection, operatorId);
        if (!ROLE_SUPER_ADMIN.equals(operator.role())) {
            throw new SecurityException("需要超级管理员权限");
        }
        return operator;
    }

    private boolean isAdminRole(String role) {
        return ROLE_ADMIN.equals(role) || ROLE_SUPER_ADMIN.equals(role);
    }

    private String normalizeAssignableRole(String role) {
        String normalized = text(role, ROLE_USER).trim().toUpperCase(Locale.ROOT);
        if (ROLE_USER.equals(normalized) || ROLE_ADMIN.equals(normalized)) {
            return normalized;
        }
        throw new IllegalArgumentException("只能发放或取消普通管理员权限");
    }

    private <T> List<T> query(Connection connection, String sql, RowMapper<T> mapper, Object... args) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            bind(statement, args);
            try (ResultSet resultSet = statement.executeQuery()) {
                List<T> items = new ArrayList<>();
                while (resultSet.next()) {
                    items.add(mapper.map(resultSet));
                }
                return items;
            }
        }
    }

    private long queryLong(Connection connection, String sql, Object... args) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            bind(statement, args);
            try (ResultSet resultSet = statement.executeQuery()) {
                resultSet.next();
                return resultSet.getLong(1);
            }
        }
    }

    private int update(Connection connection, String sql, Object... args) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            bind(statement, args);
            return statement.executeUpdate();
        }
    }

    private boolean exists(Connection connection, String sql, Object... args) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            bind(statement, args);
            try (ResultSet resultSet = statement.executeQuery()) {
                return resultSet.next();
            }
        }
    }

    private long nextId(Connection connection, String tableName) throws SQLException {
        String table = knownTable(tableName);
        try (Statement statement = connection.createStatement();
             ResultSet resultSet = statement.executeQuery("SELECT COALESCE(MAX(id), 0) + 1 FROM " + table)) {
            resultSet.next();
            return resultSet.getLong(1);
        }
    }

    private String knownTable(String tableName) {
        return switch (tableName) {
            case "users", "competition_categories", "teams", "team_members", "recruit_posts",
                "team_applications", "announcements", "notifications" -> tableName;
            default -> throw new IllegalArgumentException("Unknown table: " + tableName);
        };
    }

    private void bind(PreparedStatement statement, Object... args) throws SQLException {
        for (int i = 0; i < args.length; i++) {
            statement.setObject(i + 1, args[i]);
        }
    }

    private String like(String keyword) {
        return "%" + keyword.trim().toLowerCase(Locale.ROOT) + "%";
    }

    private void addRepeated(List<Object> args, Object value, int count) {
        for (int i = 0; i < count; i++) {
            args.add(value);
        }
    }

    private Connection connection() throws SQLException {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException exception) {
            throw new IllegalStateException("MySQL driver not found", exception);
        }
        return DriverManager.getConnection(url, username, password);
    }

    private <T> T withConnection(SqlCallback<T> callback) {
        try (Connection connection = connection()) {
            return callback.run(connection);
        } catch (SQLException exception) {
            throw new IllegalStateException("MySQL operation failed", exception);
        }
    }

    private <T> T withTransaction(SqlCallback<T> callback) {
        try (Connection connection = connection()) {
            connection.setAutoCommit(false);
            try {
                T result = callback.run(connection);
                connection.commit();
                return result;
            } catch (SQLException | RuntimeException exception) {
                connection.rollback();
                throw exception;
            }
        } catch (SQLException exception) {
            throw new IllegalStateException("MySQL transaction failed", exception);
        }
    }

    private String value(ResultSet resultSet, String column) throws SQLException {
        return Optional.ofNullable(resultSet.getString(column)).orElse("");
    }

    private String text(String value, String fallback) {
        return StringUtils.hasText(value) ? value : fallback;
    }

    private List<String> listOrDefault(List<String> value, List<String> fallback) {
        return value == null || value.isEmpty() ? fallback : List.copyOf(value);
    }

    private List<String> splitList(String value) {
        if (!StringUtils.hasText(value)) {
            return List.of();
        }
        return List.of(value.split("[,，、;；]")).stream()
            .map(String::trim)
            .filter(StringUtils::hasText)
            .toList();
    }

    private String join(List<String> values) {
        return String.join(",", values == null ? List.of() : values);
    }

    private String now() {
        return LocalDateTime.now().format(TIME_FORMAT);
    }

    @FunctionalInterface
    private interface RowMapper<T> {
        T map(ResultSet resultSet) throws SQLException;
    }

    @FunctionalInterface
    private interface SqlCallback<T> {
        T run(Connection connection) throws SQLException;
    }
}
