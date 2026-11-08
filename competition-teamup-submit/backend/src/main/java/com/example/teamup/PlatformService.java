package com.example.teamup;

import com.example.teamup.Domain.ApplicationRequest;
import com.example.teamup.Domain.AgentApplicationState;
import com.example.teamup.Domain.AgentRecommendationContext;
import com.example.teamup.Domain.AgentRecruitmentOption;
import com.example.teamup.Domain.AgentTeamMembership;
import com.example.teamup.Domain.AgentUser;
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
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class PlatformService {
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private static final int AGENT_OPEN_RECRUITMENT_LIMIT = 20;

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

    public AgentRecommendationContext agentRecommendationContext(long userId) {
        List<UserProfile> users = users();
        UserProfile user = users.stream()
            .filter(item -> item.id() == userId)
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("用户不存在"));
        List<CompetitionCategory> categories = categories();
        List<Team> teams = teams(null, null);
        List<TeamMember> members = members();
        List<TeamApplication> applications = applications();
        List<RecruitPost> posts = posts(null, null, "new");
        List<Recommendation> recommendations = recommendations(user.id());

        Map<Long, Team> teamsById = teamMap(teams);
        Map<Long, CompetitionCategory> categoriesById = categoryMap(categories);
        Map<Long, Recommendation> recommendationsByPostId = recommendationMap(recommendations);
        Map<Long, TeamApplication> userApplicationsByTeam = latestApplicationsByTeam(applications, user.id());

        List<AgentRecruitmentOption> recommendedRecruitments = recommendations.stream()
            .map(recommendation -> {
                RecruitPost post = posts.stream()
                    .filter(item -> item.id() == recommendation.postId())
                    .findFirst()
                    .orElse(null);
                if (post == null) {
                    return null;
                }
                return agentRecruitmentOption(post, teamsById.get(post.teamId()), categoriesById.get(post.categoryId()),
                    members, userApplicationsByTeam, recommendation, user.id());
            })
            .filter(option -> option != null)
            .toList();

        List<AgentRecruitmentOption> openRecruitments = posts.stream()
            .map(post -> agentRecruitmentOption(post, teamsById.get(post.teamId()), categoriesById.get(post.categoryId()),
                members, userApplicationsByTeam, recommendationsByPostId.get(post.id()), user.id()))
            .filter(option -> option != null)
            .filter(AgentRecruitmentOption::canApply)
            .sorted(Comparator
                .comparing(AgentRecruitmentOption::recommendationScore).reversed()
                .thenComparing(AgentRecruitmentOption::createdAt, Comparator.reverseOrder())
                .thenComparing(AgentRecruitmentOption::postId, Comparator.reverseOrder()))
            .limit(AGENT_OPEN_RECRUITMENT_LIMIT)
            .toList();

        return new AgentRecommendationContext(
            agentUser(user),
            membershipsFor(user.id(), teamsById, members),
            applicationsFor(user.id(), teamsById, applications),
            recommendedRecruitments,
            openRecruitments,
            profileTips(user),
            LocalDateTime.now().format(TIME_FORMAT),
            "请只根据本接口返回的 user、memberships、applications、recommendedRecruitments 和 openRecruitments 回答。"
                + "优先推荐 canApply=true 的招募令，说明匹配原因和报名注意点；如果没有可报名队伍，引导用户完善 profileTips 中提到的资料。"
        );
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

    private AgentUser agentUser(UserProfile user) {
        return new AgentUser(user.id(), user.name(), user.school(), user.grade(), user.major(), user.bio(),
            user.skills(), user.recruitNote(), user.skillTags(), user.interests());
    }

    private List<AgentTeamMembership> membershipsFor(long userId, Map<Long, Team> teamsById, List<TeamMember> members) {
        return members.stream()
            .filter(member -> member.userId() == userId)
            .map(member -> {
                Team team = teamsById.get(member.teamId());
                return new AgentTeamMembership(member.teamId(), team == null ? "未知队伍" : team.name(),
                    member.teamRole(), team == null ? "未知" : team.status(), member.joinedAt());
            })
            .toList();
    }

    private List<AgentApplicationState> applicationsFor(long userId, Map<Long, Team> teamsById, List<TeamApplication> applications) {
        return applications.stream()
            .filter(application -> application.userId() == userId)
            .sorted(Comparator.comparing(TeamApplication::id).reversed())
            .map(application -> {
                Team team = teamsById.get(application.teamId());
                return new AgentApplicationState(application.id(), application.teamId(),
                    team == null ? "未知队伍" : team.name(), application.status(), application.submittedAt(),
                    application.reviewedAt());
            })
            .toList();
    }

    private AgentRecruitmentOption agentRecruitmentOption(
        RecruitPost post,
        Team team,
        CompetitionCategory category,
        List<TeamMember> members,
        Map<Long, TeamApplication> userApplicationsByTeam,
        Recommendation recommendation,
        long userId
    ) {
        if (team == null || category == null || !"正常".equals(post.status())) {
            return null;
        }
        int currentMembers = memberCount(team.id(), members);
        int remainingSeats = Math.max(0, team.maxMembers() - currentMembers);
        TeamApplication application = userApplicationsByTeam.get(team.id());
        boolean joined = members.stream().anyMatch(member -> member.teamId() == team.id() && member.userId() == userId);
        String applicationStatus = application == null ? "未申请" : application.status();
        String canApplyReason = canApplyReason(team, remainingSeats, joined, applicationStatus);
        boolean canApply = "可报名".equals(canApplyReason);

        return new AgentRecruitmentOption(
            team.id(),
            post.id(),
            post.title(),
            post.body(),
            post.tags(),
            team.name(),
            category.name(),
            team.school(),
            team.competition(),
            team.teacher(),
            team.description(),
            team.requirements(),
            team.status(),
            post.status(),
            currentMembers,
            team.maxMembers(),
            remainingSeats,
            recommendation == null ? 0 : recommendation.score(),
            recommendation == null ? List.of() : recommendation.reasons(),
            applicationStatus,
            canApply,
            canApplyReason,
            post.createdAt(),
            post.views()
        );
    }

    private String canApplyReason(Team team, int remainingSeats, boolean joined, String applicationStatus) {
        if (joined) {
            return "你已加入该队伍";
        }
        if ("待审核".equals(applicationStatus)) {
            return "申请待审核";
        }
        if ("已通过".equals(applicationStatus)) {
            return "申请已通过";
        }
        if (!"招募中".equals(team.status())) {
            return "队伍状态为" + team.status();
        }
        if (remainingSeats <= 0) {
            return "队伍已满员";
        }
        return "可报名";
    }

    private Map<Long, Team> teamMap(List<Team> teams) {
        Map<Long, Team> result = new LinkedHashMap<>();
        teams.forEach(team -> result.put(team.id(), team));
        return result;
    }

    private Map<Long, CompetitionCategory> categoryMap(List<CompetitionCategory> categories) {
        Map<Long, CompetitionCategory> result = new LinkedHashMap<>();
        categories.forEach(category -> result.put(category.id(), category));
        return result;
    }

    private Map<Long, Recommendation> recommendationMap(List<Recommendation> recommendations) {
        Map<Long, Recommendation> result = new LinkedHashMap<>();
        recommendations.forEach(recommendation -> result.put(recommendation.postId(), recommendation));
        return result;
    }

    private Map<Long, TeamApplication> latestApplicationsByTeam(List<TeamApplication> applications, long userId) {
        Map<Long, TeamApplication> result = new LinkedHashMap<>();
        applications.stream()
            .filter(application -> application.userId() == userId)
            .forEach(application -> result.put(application.teamId(), application));
        return result;
    }

    private List<String> profileTips(UserProfile user) {
        List<String> tips = new ArrayList<>();
        if (!hasText(user.major())) {
            tips.add("补充专业方向");
        }
        if (!hasText(user.skills())) {
            tips.add("补充能力说明");
        }
        if (user.skillTags().isEmpty()) {
            tips.add("添加技能标签");
        }
        if (user.interests().isEmpty()) {
            tips.add("选择感兴趣的竞赛方向");
        }
        if (!hasText(user.bio())) {
            tips.add("补充个人简介");
        }
        return tips;
    }

    private int memberCount(long teamId, List<TeamMember> members) {
        return (int) members.stream().filter(member -> member.teamId() == teamId).count();
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
