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

    public List<RecruitPost> posts(String keyword, Long categoryId, String sort) {
        return repository.posts(keyword, categoryId, sort);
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

    public void removeTeamMember(long teamId, long userId) {
        repository.removeTeamMember(teamId, userId);
    }

    public TeamApplication apply(long teamId, ApplicationRequest request) {
        return repository.apply(teamId, request);
    }

    public TeamApplication review(long id, ReviewRequest request) {
        return repository.review(id, request);
    }

    public List<TeamApplication> applications() {
        return repository.applications();
    }

    public DashboardStats stats() {
        return repository.stats();
    }

    public List<Recommendation> recommendations(long userId) {
        return repository.recommendations(userId);
    }

    public List<CompetitionCategory> categories() {
        return repository.categories();
    }

    public List<Announcement> announcements() {
        return repository.announcements();
    }

    public Announcement createAnnouncement(AnnouncementRequest request) {
        return repository.createAnnouncement(request);
    }

    public Announcement updateAnnouncement(long id, AnnouncementRequest request) {
        return repository.updateAnnouncement(id, request);
    }

    public void deleteAnnouncement(long id) {
        repository.deleteAnnouncement(id);
    }

    public List<TeamMember> members() {
        return repository.members();
    }
}
