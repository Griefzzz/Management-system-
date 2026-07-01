package com.example.teamup;

import com.example.teamup.Domain.ApplicationRequest;
import com.example.teamup.Domain.Announcement;
import com.example.teamup.Domain.AnnouncementRequest;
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
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class PlatformService {
    private final MySqlPlatformRepository repository;

    public PlatformService(MySqlPlatformRepository repository) {
        this.repository = repository;
    }

    public BootstrapData bootstrap() {
        return repository.bootstrap();
    }

    public List<UserProfile> users() {
        return repository.users();
    }

    public Optional<UserProfile> login(LoginRequest request) {
        return repository.login(request);
    }

    public UserProfile register(RegisterRequest request) {
        return repository.register(request);
    }

    public UserProfile updateProfile(long id, ProfileRequest request) {
        return repository.updateProfile(id, request);
    }

    public UserProfile updateAvatar(long id, String avatarUrl) {
        return repository.updateAvatar(id, avatarUrl);
    }

    public UserProfile updateUserRole(long id, long operatorId, RoleUpdateRequest request) {
        return repository.updateUserRole(id, operatorId, request);
    }

    public List<RecruitPost> posts(String keyword, Long categoryId, String sort) {
        return repository.posts(keyword, categoryId, sort);
    }

    public PageResult<RecruitPost> pagedPosts(String keyword, Long categoryId, String sort, int page, int size) {
        return repository.pagedPosts(keyword, categoryId, sort, page, size);
    }

    public Optional<RecruitPost> post(long id) {
        return repository.post(id);
    }

    public RecruitPost createPost(PostRequest request) {
        return repository.createPost(request);
    }

    public RecruitPost updatePost(long id, PostRequest request) {
        return repository.updatePost(id, request);
    }

    public void deletePost(long id) {
        repository.deletePost(id);
    }

    public List<Team> teams(String keyword, Long categoryId) {
        return repository.teams(keyword, categoryId);
    }

    public Optional<Team> team(long id) {
        return repository.team(id);
    }

    public Team createTeam(TeamRequest request) {
        return repository.createTeam(request);
    }

    public Team updateTeam(long id, TeamRequest request) {
        return repository.updateTeam(id, request);
    }

    public void deleteTeam(long id, long leaderId) {
        repository.deleteTeam(id, leaderId);
    }

    public List<TeamMember> teamMembers(long teamId) {
        return repository.teamMembers(teamId);
    }

    public void removeTeamMember(long teamId, long userId, long requesterId) {
        repository.removeTeamMember(teamId, userId, requesterId);
    }

    public Team transferLeader(long teamId, LeaderTransferRequest request) {
        return repository.transferLeader(teamId, request);
    }

    public TeamApplication apply(long teamId, ApplicationRequest request) {
        return repository.apply(teamId, request);
    }

    public TeamApplication review(long id, ReviewRequest request) {
        return repository.review(id, request);
    }

    public void deleteApplication(long id, long userId) {
        repository.deleteApplication(id, userId);
    }

    public List<TeamApplication> applications() {
        return repository.applications();
    }

    public DashboardStats stats(long operatorId) {
        return repository.stats(operatorId);
    }

    public List<Recommendation> recommendations(long userId) {
        return repository.recommendations(userId);
    }

    public List<CompetitionCategory> categories() {
        return repository.categories();
    }

    public CompetitionCategory createCategory(long operatorId, CategoryRequest request) {
        return repository.createCategory(operatorId, request);
    }

    public CompetitionCategory updateCategory(long id, long operatorId, CategoryRequest request) {
        return repository.updateCategory(id, operatorId, request);
    }

    public void deleteCategory(long id, long operatorId) {
        repository.deleteCategory(id, operatorId);
    }

    public List<Announcement> announcements() {
        return repository.announcements();
    }

    public Announcement createAnnouncement(long operatorId, AnnouncementRequest request) {
        return repository.createAnnouncement(operatorId, request);
    }

    public Announcement updateAnnouncement(long id, long operatorId, AnnouncementRequest request) {
        return repository.updateAnnouncement(id, operatorId, request);
    }

    public void deleteAnnouncement(long id, long operatorId) {
        repository.deleteAnnouncement(id, operatorId);
    }

    public List<Notification> notifications(long userId) {
        return repository.notifications(userId);
    }

    public Notification markNotificationRead(long id) {
        return repository.markNotificationRead(id);
    }

    public List<Notification> markAllNotificationsRead(long userId) {
        return repository.markAllNotificationsRead(userId);
    }

    public void deleteNotification(long id, long userId) {
        repository.deleteNotification(id, userId);
    }

    public List<TeamMember> members() {
        return repository.members();
    }
}
