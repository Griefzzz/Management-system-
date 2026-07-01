package com.example.teamup;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class MySqlInitializer {
    private final String url;
    private final String username;
    private final String password;

    public MySqlInitializer(
        @Value("${spring.datasource.url}") String url,
        @Value("${spring.datasource.username}") String username,
        @Value("${spring.datasource.password}") String password
    ) {
        this.url = url;
        this.username = username;
        this.password = password;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void initialize() throws Exception {
        Class.forName("com.mysql.cj.jdbc.Driver");
        try (Connection connection = DriverManager.getConnection(url, username, password)) {
            createTables(connection);
            migrateTables(connection);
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
            statement.execute("""
                CREATE TABLE IF NOT EXISTS notifications (
                    id BIGINT PRIMARY KEY,
                    user_id BIGINT NOT NULL,
                    type VARCHAR(50) NOT NULL,
                    title VARCHAR(160) NOT NULL,
                    body TEXT,
                    read_at VARCHAR(30),
                    created_at VARCHAR(30),
                    INDEX idx_notification_user (user_id),
                    INDEX idx_notification_created (created_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """);
        }
    }

    private void migrateTables(Connection connection) throws Exception {
        ensureColumn(connection, "users", "avatar", "ALTER TABLE users ADD COLUMN avatar VARCHAR(500)");
        ensureColumn(connection, "users", "avatar_text", "ALTER TABLE users ADD COLUMN avatar_text VARCHAR(20)");
        ensureIndex(connection, "recruit_posts", "idx_post_author", "ALTER TABLE recruit_posts ADD INDEX idx_post_author (author_id)");
        ensureIndex(connection, "recruit_posts", "idx_post_team", "ALTER TABLE recruit_posts ADD INDEX idx_post_team (team_id)");
        ensureIndex(connection, "recruit_posts", "idx_post_category", "ALTER TABLE recruit_posts ADD INDEX idx_post_category (category_id)");
        ensureIndex(connection, "recruit_posts", "idx_post_created", "ALTER TABLE recruit_posts ADD INDEX idx_post_created (created_at)");
        ensureIndex(connection, "teams", "idx_team_status", "ALTER TABLE teams ADD INDEX idx_team_status (status)");
        ensureIndex(connection, "team_members", "idx_member_team_user", "ALTER TABLE team_members ADD INDEX idx_member_team_user (team_id, user_id)");
        ensureIndex(connection, "team_applications", "idx_application_user", "ALTER TABLE team_applications ADD INDEX idx_application_user (user_id)");
        ensureIndex(connection, "team_applications", "idx_application_user_team_status", "ALTER TABLE team_applications ADD INDEX idx_application_user_team_status (user_id, team_id, status)");
        ensureIndex(connection, "notifications", "idx_notification_user_read", "ALTER TABLE notifications ADD INDEX idx_notification_user_read (user_id, read_at)");
        ensureForeignKeys(connection);
    }

    private void ensureForeignKeys(Connection connection) throws Exception {
        ensureForeignKey(connection, "teams", "fk_teams_leader",
            "ALTER TABLE teams ADD CONSTRAINT fk_teams_leader FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE");
        ensureForeignKey(connection, "teams", "fk_teams_category",
            "ALTER TABLE teams ADD CONSTRAINT fk_teams_category FOREIGN KEY (category_id) REFERENCES competition_categories(id) ON DELETE RESTRICT ON UPDATE CASCADE");
        ensureForeignKey(connection, "team_members", "fk_team_members_team",
            "ALTER TABLE team_members ADD CONSTRAINT fk_team_members_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE ON UPDATE CASCADE");
        ensureForeignKey(connection, "team_members", "fk_team_members_user",
            "ALTER TABLE team_members ADD CONSTRAINT fk_team_members_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE");
        ensureForeignKey(connection, "recruit_posts", "fk_recruit_posts_author",
            "ALTER TABLE recruit_posts ADD CONSTRAINT fk_recruit_posts_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE");
        ensureForeignKey(connection, "recruit_posts", "fk_recruit_posts_team",
            "ALTER TABLE recruit_posts ADD CONSTRAINT fk_recruit_posts_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE ON UPDATE CASCADE");
        ensureForeignKey(connection, "recruit_posts", "fk_recruit_posts_category",
            "ALTER TABLE recruit_posts ADD CONSTRAINT fk_recruit_posts_category FOREIGN KEY (category_id) REFERENCES competition_categories(id) ON DELETE RESTRICT ON UPDATE CASCADE");
        ensureForeignKey(connection, "team_applications", "fk_team_applications_team",
            "ALTER TABLE team_applications ADD CONSTRAINT fk_team_applications_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE ON UPDATE CASCADE");
        ensureForeignKey(connection, "team_applications", "fk_team_applications_user",
            "ALTER TABLE team_applications ADD CONSTRAINT fk_team_applications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE");
        ensureForeignKey(connection, "notifications", "fk_notifications_user",
            "ALTER TABLE notifications ADD CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE");
    }

    private void ensureColumn(Connection connection, String tableName, String columnName, String alterSql) throws Exception {
        if (columnExists(connection, tableName, columnName)) {
            return;
        }
        try (Statement statement = connection.createStatement()) {
            statement.execute(alterSql);
        }
    }

    private void ensureIndex(Connection connection, String tableName, String indexName, String alterSql) throws Exception {
        if (indexExists(connection, tableName, indexName)) {
            return;
        }
        try (Statement statement = connection.createStatement()) {
            statement.execute(alterSql);
        }
    }

    private void ensureForeignKey(Connection connection, String tableName, String constraintName, String alterSql) throws Exception {
        if (foreignKeyExists(connection, tableName, constraintName)) {
            return;
        }
        try (Statement statement = connection.createStatement()) {
            statement.execute(alterSql);
        }
    }

    private boolean columnExists(Connection connection, String tableName, String columnName) throws Exception {
        try (ResultSet resultSet = connection.getMetaData().getColumns(connection.getCatalog(), null, tableName, columnName)) {
            return resultSet.next();
        }
    }

    private boolean indexExists(Connection connection, String tableName, String indexName) throws Exception {
        try (ResultSet resultSet = connection.getMetaData().getIndexInfo(connection.getCatalog(), null, tableName, false, false)) {
            while (resultSet.next()) {
                if (indexName.equalsIgnoreCase(resultSet.getString("INDEX_NAME"))) {
                    return true;
                }
            }
            return false;
        }
    }

    private boolean foreignKeyExists(Connection connection, String tableName, String constraintName) throws Exception {
        try (PreparedStatement statement = connection.prepareStatement("""
            SELECT 1
            FROM information_schema.TABLE_CONSTRAINTS
            WHERE CONSTRAINT_SCHEMA = DATABASE()
              AND TABLE_NAME = ?
              AND CONSTRAINT_NAME = ?
              AND CONSTRAINT_TYPE = 'FOREIGN KEY'
            """)) {
            statement.setString(1, tableName);
            statement.setString(2, constraintName);
            try (ResultSet resultSet = statement.executeQuery()) {
                return resultSet.next();
            }
        }
    }
}
