package com.example.teamup;

import java.util.List;
import java.util.Map;

public final class Domain {
    private Domain() {
    }

    public record UserProfile(
        long id,
        String username,
        String password,
        String role,
        String name,
        String school,
        String grade,
        String major,
        String contact,
        String bio,
        String skills,
        String recruitNote,
        List<String> skillTags,
        List<String> interests,
        String avatar,
        String avatarText,
        boolean enabled
    ) {
        public UserProfile safe() {
            return new UserProfile(id, username, "", role, name, school, grade, major, contact, bio, skills,
                recruitNote, skillTags, interests, avatar, avatarText, enabled);
        }
    }

    public record CompetitionCategory(
        long id,
        String name,
        String description,
        String color
    ) {
    }

    public record Team(
        long id,
        String name,
        long leaderId,
        long categoryId,
        String school,
        String competition,
        String teacher,
        String description,
        String requirements,
        int maxMembers,
        String status,
        int views,
        String createdAt
    ) {
    }

    public record TeamMember(
        long id,
        long teamId,
        long userId,
        String teamRole,
        String joinedAt
    ) {
    }

    public record RecruitPost(
        long id,
        String title,
        String body,
        long authorId,
        long teamId,
        long categoryId,
        int views,
        String status,
        String createdAt,
        List<String> tags
    ) {
    }

    public record TeamApplication(
        long id,
        long teamId,
        long userId,
        String reason,
        String status,
        String submittedAt,
        String reviewedAt
    ) {
    }

    public record Announcement(
        long id,
        String title,
        String body,
        String publishedAt
    ) {
    }

    public record AnnouncementRequest(String title, String body) {
    }

    public record DashboardStats(
        int userCount,
        int teamCount,
        int postCount,
        int applicationCount,
        int pendingApplicationCount,
        Map<String, Integer> categoryTeamCounts
    ) {
    }

    public record Recommendation(
        long teamId,
        long postId,
        int score,
        List<String> reasons
    ) {
    }

    public record BootstrapData(
        List<UserProfile> users,
        List<CompetitionCategory> categories,
        List<Team> teams,
        List<TeamMember> members,
        List<RecruitPost> posts,
        List<TeamApplication> applications,
        List<Announcement> announcements,
        DashboardStats stats,
        List<Recommendation> recommendations
    ) {
    }

    public record LoginRequest(String username, String password) {
    }

    public record RegisterRequest(String username, String password, String name, String school, String grade) {
    }

    public record ProfileRequest(
        String name,
        String school,
        String grade,
        String major,
        String contact,
        String bio,
        String skills,
        String recruitNote,
        List<String> skillTags,
        List<String> interests,
        String avatar,
        String avatarText
    ) {
    }

    public record TeamRequest(
        String name,
        long leaderId,
        long categoryId,
        String school,
        String competition,
        String teacher,
        String description,
        String requirements,
        int maxMembers,
        String status
    ) {
    }

    public record PostRequest(
        String title,
        String body,
        long authorId,
        long teamId,
        long categoryId,
        List<String> tags
    ) {
    }

    public record ApplicationRequest(long userId, String reason) {
    }

    public record ReviewRequest(String status) {
    }
}
