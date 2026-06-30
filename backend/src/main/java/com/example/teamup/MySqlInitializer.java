package com.example.teamup;

import com.example.teamup.Domain.BootstrapData;
import com.example.teamup.Domain.RecruitPost;
import com.example.teamup.Domain.Team;
import com.example.teamup.Domain.TeamApplication;
import com.example.teamup.Domain.TeamMember;
import com.example.teamup.Domain.UserProfile;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class MySqlInitializer {
    private final PlatformService platformService;
    private final String storage;
    private final String url;
    private final String username;
    private final String password;

    public MySqlInitializer(
        PlatformService platformService,
        @Value("${app.storage}") String storage,
        @Value("${spring.datasource.url}") String url,
        @Value("${spring.datasource.username}") String username,
        @Value("${spring.datasource.password}") String password
    ) {
        this.platformService = platformService;
        this.storage = storage;
        this.url = url;
        this.username = username;
        this.password = password;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void initializeWhenEnabled() throws Exception {
        if (!"mysql".equalsIgnoreCase(storage)) {
            return;
        }
        Class.forName("com.mysql.cj.jdbc.Driver");
        try (Connection connection = DriverManager.getConnection(url, username, password)) {
            createTables(connection);
            if (tableCount(connection, "users") == 0) {
                insertDemoData(connection, platformService.databaseBootstrap());
            }
        }
    }

    private void createTables(Connection connection) throws Exception {
        try (Statement statement = connection.createStatement()) {
            statement.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    id BIGINT PRIMARY KEY,
                    username VARCHAR(60) NOT NULL UNIQUE,
                    password VARCHAR(120) NOT NULL,
                    role VARCHAR(20) NOT NULL,
                    name VARCHAR(60) NOT NULL,
                    school VARCHAR(120) NOT NULL,
                    grade VARCHAR(40) NOT NULL,
                    major VARCHAR(120) NOT NULL,
                    contact VARCHAR(160),
                    bio TEXT,
                    skills TEXT,
                    recruit_note TEXT,
                    skill_tags VARCHAR(500),
                    interests VARCHAR(500),
                    avatar VARCHAR(500),
                    avatar_text VARCHAR(20),
                    enabled TINYINT(1) NOT NULL DEFAULT 1
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """);
            statement.execute("""
                CREATE TABLE IF NOT EXISTS competition_categories (
                    id BIGINT PRIMARY KEY,
                    name VARCHAR(80) NOT NULL,
                    description TEXT,
                    color VARCHAR(20)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """);
            statement.execute("""
                CREATE TABLE IF NOT EXISTS teams (
                    id BIGINT PRIMARY KEY,
                    name VARCHAR(120) NOT NULL,
                    leader_id BIGINT NOT NULL,
                    category_id BIGINT NOT NULL,
                    school VARCHAR(120) NOT NULL,
                    competition VARCHAR(160) NOT NULL,
                    teacher VARCHAR(80),
                    description TEXT,
                    requirements TEXT,
                    max_members INT NOT NULL,
                    status VARCHAR(30) NOT NULL,
                    views INT NOT NULL DEFAULT 0,
                    created_at VARCHAR(30),
                    INDEX idx_team_category (category_id),
                    INDEX idx_team_leader (leader_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """);
            statement.execute("""
                CREATE TABLE IF NOT EXISTS team_members (
                    id BIGINT PRIMARY KEY,
                    team_id BIGINT NOT NULL,
                    user_id BIGINT NOT NULL,
                    team_role VARCHAR(40) NOT NULL,
                    joined_at VARCHAR(30),
                    INDEX idx_member_team (team_id),
                    INDEX idx_member_user (user_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """);
            statement.execute("""
                CREATE TABLE IF NOT EXISTS recruit_posts (
                    id BIGINT PRIMARY KEY,
                    title VARCHAR(180) NOT NULL,
                    body TEXT NOT NULL,
                    author_id BIGINT NOT NULL,
                    team_id BIGINT NOT NULL,
                    category_id BIGINT NOT NULL,
                    views INT NOT NULL DEFAULT 0,
                    status VARCHAR(30) NOT NULL,
                    created_at VARCHAR(30),
                    tags VARCHAR(500),
                    FULLTEXT KEY ft_post_content (title, body)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """);
            statement.execute("""
                CREATE TABLE IF NOT EXISTS team_applications (
                    id BIGINT PRIMARY KEY,
                    team_id BIGINT NOT NULL,
                    user_id BIGINT NOT NULL,
                    reason TEXT,
                    status VARCHAR(30) NOT NULL,
                    submitted_at VARCHAR(30),
                    reviewed_at VARCHAR(30),
                    INDEX idx_application_team (team_id),
                    INDEX idx_application_status (status)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """);
            statement.execute("""
                CREATE TABLE IF NOT EXISTS announcements (
                    id BIGINT PRIMARY KEY,
                    title VARCHAR(160) NOT NULL,
                    body TEXT,
                    published_at VARCHAR(30)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """);
        }
    }

    private int tableCount(Connection connection, String tableName) throws Exception {
        try (PreparedStatement statement = connection.prepareStatement("SELECT COUNT(*) FROM " + tableName);
             ResultSet resultSet = statement.executeQuery()) {
            resultSet.next();
            return resultSet.getInt(1);
        }
    }

    private void insertDemoData(Connection connection, BootstrapData data) throws Exception {
        for (UserProfile user : data.users()) {
            update(connection, """
                INSERT INTO users (id, username, password, role, name, school, grade, major, contact, bio, skills, recruit_note, skill_tags, interests, avatar, avatar_text, enabled)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, user.id(), user.username(), user.password(), user.role(), user.name(), user.school(), user.grade(),
                user.major(), user.contact(), user.bio(), user.skills(), user.recruitNote(), join(user.skillTags()), join(user.interests()),
                user.avatar(), user.avatarText(), user.enabled());
        }
        for (var category : data.categories()) {
            update(connection, "INSERT INTO competition_categories (id, name, description, color) VALUES (?, ?, ?, ?)",
                category.id(), category.name(), category.description(), category.color());
        }
        for (Team team : data.teams()) {
            update(connection, """
                INSERT INTO teams (id, name, leader_id, category_id, school, competition, teacher, description, requirements, max_members, status, views, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, team.id(), team.name(), team.leaderId(), team.categoryId(), team.school(), team.competition(), team.teacher(),
                team.description(), team.requirements(), team.maxMembers(), team.status(), team.views(), team.createdAt());
        }
        for (TeamMember member : data.members()) {
            update(connection, "INSERT INTO team_members (id, team_id, user_id, team_role, joined_at) VALUES (?, ?, ?, ?, ?)",
                member.id(), member.teamId(), member.userId(), member.teamRole(), member.joinedAt());
        }
        for (RecruitPost post : data.posts()) {
            update(connection, """
                INSERT INTO recruit_posts (id, title, body, author_id, team_id, category_id, views, status, created_at, tags)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, post.id(), post.title(), post.body(), post.authorId(), post.teamId(), post.categoryId(),
                post.views(), post.status(), post.createdAt(), join(post.tags()));
        }
        for (TeamApplication application : data.applications()) {
            update(connection, """
                INSERT INTO team_applications (id, team_id, user_id, reason, status, submitted_at, reviewed_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, application.id(), application.teamId(), application.userId(), application.reason(),
                application.status(), application.submittedAt(), application.reviewedAt());
        }
        for (var announcement : data.announcements()) {
            update(connection, "INSERT INTO announcements (id, title, body, published_at) VALUES (?, ?, ?, ?)",
                announcement.id(), announcement.title(), announcement.body(), announcement.publishedAt());
        }
    }

    private void update(Connection connection, String sql, Object... args) throws Exception {
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            for (int i = 0; i < args.length; i++) {
                statement.setObject(i + 1, args[i]);
            }
            statement.executeUpdate();
        }
    }

    private String join(List<String> values) {
        return String.join(",", values);
    }
}
