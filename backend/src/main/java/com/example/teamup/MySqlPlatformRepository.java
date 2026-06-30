package com.example.teamup;

import com.example.teamup.Domain.Announcement;
import com.example.teamup.Domain.AnnouncementRequest;
import com.example.teamup.Domain.ApplicationRequest;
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

            return new BootstrapData(
                safeUsers(fullUsers),
                categories,
                teams,
                members,
                posts,
                applications,
                announcements,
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

    public List<RecruitPost> posts(String keyword, Long categoryId, String sort) {
        return withConnection(connection -> searchPosts(connection, keyword, categoryId, sort));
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

    public void removeTeamMember(long teamId, long userId) {
        withTransaction(connection -> {
            Team team = findTeam(connection, teamId)
                .orElseThrow(() -> new IllegalArgumentException("Team not found"));
            if (team.leaderId() == userId) {
                throw new IllegalArgumentException("队长不能直接退出队伍，请先转让队长或删除队伍");
            }
            int deleted = update(connection, "DELETE FROM team_members WHERE team_id = ? AND user_id = ?", teamId, userId);
            if (deleted == 0) {
                throw new IllegalArgumentException("Team member not found");
            }
            return null;
        });
    }

    public TeamApplication apply(long teamId, ApplicationRequest request) {
        return withTransaction(connection -> {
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
            return application;
        });
    }

    public TeamApplication review(long id, ReviewRequest request) {
        return withTransaction(connection -> {
            TeamApplication old = findApplication(connection, id);
            String status = Objects.equals(request.status(), "已拒绝") ? "已拒绝" : "已通过";
            TeamApplication updated = new TeamApplication(old.id(), old.teamId(), old.userId(), old.reason(), status, old.submittedAt(), now());
            update(connection, "UPDATE team_applications SET status = ?, reviewed_at = ? WHERE id = ?", updated.status(), updated.reviewedAt(), updated.id());
            if ("已通过".equals(status) && !exists(connection,
                "SELECT 1 FROM team_members WHERE team_id = ? AND user_id = ?", old.teamId(), old.userId())) {
                insertMember(connection, new TeamMember(nextId(connection, "team_members"), old.teamId(), old.userId(), "成员", now()));
            }
            return updated;
        });
    }

    public List<TeamApplication> applications() {
        return withConnection(this::allApplications);
    }

    public DashboardStats stats() {
        return withConnection(connection -> stats(allUsers(connection), allCategories(connection), allTeams(connection),
            allPosts(connection), allApplications(connection)));
    }

    public List<Recommendation> recommendations(long userId) {
        return withConnection(connection -> recommendations(allUsers(connection), allCategories(connection), allTeams(connection),
            allPosts(connection), userId));
    }

    public List<CompetitionCategory> categories() {
        return withConnection(this::allCategories);
    }

    public List<Announcement> announcements() {
        return withConnection(this::allAnnouncements);
    }

    public Announcement createAnnouncement(AnnouncementRequest request) {
        return withTransaction(connection -> {
            Announcement announcement = new Announcement(nextId(connection, "announcements"),
                text(request.title(), "新的平台公告"), text(request.body(), "公告内容待完善。"), now());
            insertAnnouncement(connection, announcement);
            return announcement;
        });
    }

    public Announcement updateAnnouncement(long id, AnnouncementRequest request) {
        return withTransaction(connection -> {
            Announcement old = findAnnouncement(connection, id);
            Announcement updated = new Announcement(old.id(), text(request.title(), old.title()), text(request.body(), old.body()), old.publishedAt());
            update(connection, "UPDATE announcements SET title = ?, body = ? WHERE id = ?", updated.title(), updated.body(), updated.id());
            return updated;
        });
    }

    public void deleteAnnouncement(long id) {
        withTransaction(connection -> {
            update(connection, "DELETE FROM announcements WHERE id = ?", id);
            return null;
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
        if ("hot".equals(sort)) {
            sql.append(" ORDER BY p.views DESC, p.id DESC");
        } else {
            sql.append(" ORDER BY p.created_at DESC, p.id DESC");
        }
        return query(connection, sql.toString(), this::mapPost, args.toArray());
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

    private void insertUser(Connection connection, UserProfile user) throws SQLException {
        update(connection, """
            INSERT INTO users (id, username, password, role, name, school, grade, major, contact, bio, skills,
                               recruit_note, skill_tags, interests, avatar, avatar_text, enabled)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, user.id(), user.username(), user.password(), user.role(), user.name(), user.school(), user.grade(),
            user.major(), user.contact(), user.bio(), user.skills(), user.recruitNote(), join(user.skillTags()),
            join(user.interests()), user.avatar(), user.avatarText(), user.enabled());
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
                "team_applications", "announcements" -> tableName;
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
