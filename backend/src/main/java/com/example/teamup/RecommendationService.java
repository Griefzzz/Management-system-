package com.example.teamup;

import com.example.teamup.Domain.CompetitionCategory;
import com.example.teamup.Domain.Recommendation;
import com.example.teamup.Domain.RecruitPost;
import com.example.teamup.Domain.Team;
import com.example.teamup.Domain.TeamApplication;
import com.example.teamup.Domain.TeamMember;
import com.example.teamup.Domain.UserProfile;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class RecommendationService {
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    public List<Recommendation> recommend(
        List<UserProfile> users,
        List<CompetitionCategory> categories,
        List<Team> teams,
        List<TeamMember> members,
        List<TeamApplication> applications,
        List<RecruitPost> posts,
        long userId
    ) {
        if (users.isEmpty()) {
            return List.of();
        }
        UserProfile user = users.stream()
            .filter(item -> item.id() == userId)
            .findFirst()
            .orElse(users.getFirst());
        Map<Long, Team> teamsById = toTeamMap(teams);
        Map<Long, CompetitionCategory> categoriesById = toCategoryMap(categories);

        return posts.stream()
            .map(post -> recommendationFor(user, post, teamsById.get(post.teamId()),
                categoriesById.get(post.categoryId()), members, applications))
            .filter(Objects::nonNull)
            .filter(recommendation -> recommendation.score() > 0)
            .sorted(Comparator.comparing(Recommendation::score).reversed())
            .limit(6)
            .toList();
    }

    private Recommendation recommendationFor(
        UserProfile user,
        RecruitPost post,
        Team team,
        CompetitionCategory category,
        List<TeamMember> members,
        List<TeamApplication> applications
    ) {
        if (team == null || category == null || !"招募中".equals(team.status())) {
            return null;
        }
        if (isTeamFull(team, members) || alreadyJoined(user.id(), team.id(), members)
            || hasPendingOrAcceptedApplication(user.id(), team.id(), applications)) {
            return null;
        }

        List<String> reasons = new ArrayList<>();
        int score = 0;
        String haystack = searchableText(post, team, category);

        if (containsNormalized(user.interests(), category.name())) {
            score += 32;
            reasons.add("竞赛方向一致");
        }
        for (String interest : user.interests()) {
            if (containsText(haystack, interest)) {
                score += 8;
                reasons.add("兴趣关键词匹配：" + interest);
            }
        }
        if (StringUtils.hasText(user.school()) && user.school().equals(team.school())) {
            score += 18;
            reasons.add("同校沟通便利");
        }
        if (StringUtils.hasText(user.major()) && containsText(haystack, user.major())) {
            score += 12;
            reasons.add("专业背景相关");
        }
        for (String skill : user.skillTags()) {
            if (containsText(haystack, skill)) {
                score += 11;
                reasons.add("匹配技能：" + skill);
            }
        }
        int remainingSeats = Math.max(0, team.maxMembers() - memberCount(team.id(), members));
        if (remainingSeats > 0) {
            score += Math.min(12, remainingSeats * 4);
            reasons.add("仍有队伍名额");
        }
        int recencyScore = recencyScore(post.createdAt());
        if (recencyScore > 0) {
            score += recencyScore;
            reasons.add(recencyScore >= 8 ? "近期发布" : "发布时间较新");
        }
        if (post.views() >= 30) {
            score += Math.min(8, post.views() / 15);
            reasons.add("浏览热度较高");
        }

        return new Recommendation(team.id(), post.id(), Math.min(score, 99), distinct(reasons));
    }

    private Map<Long, Team> toTeamMap(List<Team> teams) {
        Map<Long, Team> result = new LinkedHashMap<>();
        teams.forEach(team -> result.put(team.id(), team));
        return result;
    }

    private Map<Long, CompetitionCategory> toCategoryMap(List<CompetitionCategory> categories) {
        Map<Long, CompetitionCategory> result = new LinkedHashMap<>();
        categories.forEach(category -> result.put(category.id(), category));
        return result;
    }

    private String searchableText(RecruitPost post, Team team, CompetitionCategory category) {
        return String.join(" ",
            post.title(),
            post.body(),
            String.join(" ", post.tags()),
            team.name(),
            team.competition(),
            team.description(),
            team.requirements(),
            category.name()
        ).toLowerCase(Locale.ROOT);
    }

    private boolean alreadyJoined(long userId, long teamId, List<TeamMember> members) {
        return members.stream().anyMatch(member -> member.teamId() == teamId && member.userId() == userId);
    }

    private boolean hasPendingOrAcceptedApplication(long userId, long teamId, List<TeamApplication> applications) {
        return applications.stream().anyMatch(application -> application.teamId() == teamId
            && application.userId() == userId
            && ("待审核".equals(application.status()) || "已通过".equals(application.status())));
    }

    private boolean isTeamFull(Team team, List<TeamMember> members) {
        return memberCount(team.id(), members) >= team.maxMembers();
    }

    private int memberCount(long teamId, List<TeamMember> members) {
        return (int) members.stream().filter(member -> member.teamId() == teamId).count();
    }

    private int recencyScore(String createdAt) {
        try {
            long days = ChronoUnit.DAYS.between(LocalDateTime.parse(createdAt, TIME_FORMAT), LocalDateTime.now());
            if (days <= 7) {
                return 8;
            }
            if (days <= 30) {
                return 4;
            }
        } catch (RuntimeException ignored) {
            return 0;
        }
        return 0;
    }

    private boolean containsNormalized(List<String> values, String expected) {
        return values.stream().anyMatch(value -> value.trim().equalsIgnoreCase(expected));
    }

    private boolean containsText(String haystack, String needle) {
        return StringUtils.hasText(needle) && haystack.contains(needle.trim().toLowerCase(Locale.ROOT));
    }

    private List<String> distinct(List<String> values) {
        return values.stream().filter(StringUtils::hasText).distinct().limit(5).toList();
    }
}
