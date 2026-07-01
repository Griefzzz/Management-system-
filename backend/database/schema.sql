-- Database schema for the competition team-up system.
-- Safe for first-time initialization. It creates the database and missing tables.

CREATE DATABASE IF NOT EXISTS `competition_teamup`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `competition_teamup`;
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `users` (
  `id` BIGINT NOT NULL,
  `username` VARCHAR(60) NOT NULL,
  `password` VARCHAR(120) NOT NULL,
  `role` VARCHAR(20) NOT NULL,
  `name` VARCHAR(60) NOT NULL,
  `school` VARCHAR(120) NOT NULL,
  `grade` VARCHAR(40) NOT NULL,
  `major` VARCHAR(120) NOT NULL,
  `contact` VARCHAR(160),
  `bio` TEXT,
  `skills` TEXT,
  `recruit_note` TEXT,
  `skill_tags` VARCHAR(500),
  `interests` VARCHAR(500),
  `avatar` VARCHAR(500),
  `avatar_text` VARCHAR(20),
  `enabled` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `competition_categories` (
  `id` BIGINT NOT NULL,
  `name` VARCHAR(80) NOT NULL,
  `description` TEXT,
  `color` VARCHAR(20),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `teams` (
  `id` BIGINT NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `leader_id` BIGINT NOT NULL,
  `category_id` BIGINT NOT NULL,
  `school` VARCHAR(120) NOT NULL,
  `competition` VARCHAR(160) NOT NULL,
  `teacher` VARCHAR(80),
  `description` TEXT,
  `requirements` TEXT,
  `max_members` INT NOT NULL,
  `status` VARCHAR(30) NOT NULL,
  `views` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(30),
  PRIMARY KEY (`id`),
  KEY `idx_team_category` (`category_id`),
  KEY `idx_team_leader` (`leader_id`),
  KEY `idx_team_status` (`status`),
  CONSTRAINT `fk_teams_leader`
    FOREIGN KEY (`leader_id`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_teams_category`
    FOREIGN KEY (`category_id`) REFERENCES `competition_categories` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `team_members` (
  `id` BIGINT NOT NULL,
  `team_id` BIGINT NOT NULL,
  `user_id` BIGINT NOT NULL,
  `team_role` VARCHAR(40) NOT NULL,
  `joined_at` VARCHAR(30),
  PRIMARY KEY (`id`),
  KEY `idx_member_team` (`team_id`),
  KEY `idx_member_user` (`user_id`),
  KEY `idx_member_team_user` (`team_id`, `user_id`),
  CONSTRAINT `fk_team_members_team`
    FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_team_members_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `recruit_posts` (
  `id` BIGINT NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `body` TEXT NOT NULL,
  `author_id` BIGINT NOT NULL,
  `team_id` BIGINT NOT NULL,
  `category_id` BIGINT NOT NULL,
  `views` INT NOT NULL DEFAULT 0,
  `status` VARCHAR(30) NOT NULL,
  `created_at` VARCHAR(30),
  `tags` VARCHAR(500),
  PRIMARY KEY (`id`),
  KEY `idx_post_author` (`author_id`),
  KEY `idx_post_team` (`team_id`),
  KEY `idx_post_category` (`category_id`),
  KEY `idx_post_created` (`created_at`),
  FULLTEXT KEY `ft_post_content` (`title`, `body`),
  CONSTRAINT `fk_recruit_posts_author`
    FOREIGN KEY (`author_id`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_recruit_posts_team`
    FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_recruit_posts_category`
    FOREIGN KEY (`category_id`) REFERENCES `competition_categories` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `team_applications` (
  `id` BIGINT NOT NULL,
  `team_id` BIGINT NOT NULL,
  `user_id` BIGINT NOT NULL,
  `reason` TEXT,
  `status` VARCHAR(30) NOT NULL,
  `submitted_at` VARCHAR(30),
  `reviewed_at` VARCHAR(30),
  PRIMARY KEY (`id`),
  KEY `idx_application_team` (`team_id`),
  KEY `idx_application_status` (`status`),
  KEY `idx_application_user` (`user_id`),
  KEY `idx_application_user_team_status` (`user_id`, `team_id`, `status`),
  CONSTRAINT `fk_team_applications_team`
    FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_team_applications_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `announcements` (
  `id` BIGINT NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `body` TEXT,
  `published_at` VARCHAR(30),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` BIGINT NOT NULL,
  `user_id` BIGINT NOT NULL,
  `type` VARCHAR(50) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `body` TEXT,
  `read_at` VARCHAR(30),
  `created_at` VARCHAR(30),
  PRIMARY KEY (`id`),
  KEY `idx_notification_user` (`user_id`),
  KEY `idx_notification_created` (`created_at`),
  KEY `idx_notification_user_read` (`user_id`, `read_at`),
  CONSTRAINT `fk_notifications_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
