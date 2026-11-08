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

    public record CategoryRequest(String name, String description, String color) {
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

    public record Notification(
        long id,
        long userId,
        String type,
        String title,
        String body,
        boolean read,
        String createdAt,
        String readAt
    ) {
    }

    public record PageResult<T>(
        List<T> items,
        int page,
        int size,
        long total,
        int totalPages
    ) {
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

    public record AgentUser(
        long id,
        String name,
        String school,
        String grade,
        String major,
        String bio,
        String skills,
        String recruitNote,
        List<String> skillTags,
        List<String> interests
    ) {
    }

    public record AgentTeamMembership(
        long teamId,
        String teamName,
        String teamRole,
        String teamStatus,
        String joinedAt
    ) {
    }

    public record AgentApplicationState(
        long applicationId,
        long teamId,
        String teamName,
        String status,
        String submittedAt,
        String reviewedAt
    ) {
    }

    public record AgentRecruitmentOption(
        long teamId,
        long postId,
        String postTitle,
        String postBody,
        List<String> tags,
        String teamName,
        String category,
        String school,
        String competition,
        String teacher,
        String teamDescription,
        String requirements,
        String teamStatus,
        String postStatus,
        int currentMembers,
        int maxMembers,
        int remainingSeats,
        int recommendationScore,
        List<String> recommendationReasons,
        String applicationStatus,
        boolean canApply,
        String canApplyReason,
        String createdAt,
        int views
    ) {
    }

    public record AgentRecommendationContext(
        AgentUser user,
        List<AgentTeamMembership> memberships,
        List<AgentApplicationState> applications,
        List<AgentRecruitmentOption> recommendedRecruitments,
        List<AgentRecruitmentOption> openRecruitments,
        List<String> profileTips,
        String generatedAt,
        String agentInstruction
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
        List<Notification> notifications,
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

    public record RoleUpdateRequest(String role) {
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

    public record LeaderTransferRequest(long requesterId, long newLeaderId) {
    }
}
