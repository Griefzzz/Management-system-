package com.example.teamup;

import java.sql.Connection;
import java.sql.DriverManager;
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
        }
    }

    private void migrateTables(Connection connection) throws Exception {
        ensureColumn(connection, "users", "avatar", "ALTER TABLE users ADD COLUMN avatar VARCHAR(500)");
        ensureColumn(connection, "users", "avatar_text", "ALTER TABLE users ADD COLUMN avatar_text VARCHAR(20)");
    }

    private void ensureColumn(Connection connection, String tableName, String columnName, String alterSql) throws Exception {
        if (columnExists(connection, tableName, columnName)) {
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
}
