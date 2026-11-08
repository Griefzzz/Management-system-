package com.example.teamup;

import com.example.teamup.Domain.Announcement;
import com.example.teamup.Domain.AnnouncementRequest;
import com.example.teamup.Domain.ApplicationRequest;
import com.example.teamup.Domain.AgentRecommendationContext;
import com.example.teamup.Domain.BootstrapData;
import com.example.teamup.Domain.CategoryRequest;
import com.example.teamup.Domain.CompetitionCategory;
import com.example.teamup.Domain.LeaderTransferRequest;
import com.example.teamup.Domain.LoginRequest;
import com.example.teamup.Domain.Notification;
import com.example.teamup.Domain.PageResult;
import com.example.teamup.Domain.PostRequest;
import com.example.teamup.Domain.ProfileRequest;
import com.example.teamup.Domain.RecruitPost;
import com.example.teamup.Domain.RegisterRequest;
import com.example.teamup.Domain.ReviewRequest;
import com.example.teamup.Domain.RoleUpdateRequest;
import com.example.teamup.Domain.Team;
import com.example.teamup.Domain.TeamApplication;
import com.example.teamup.Domain.TeamMember;
import com.example.teamup.Domain.TeamRequest;
import com.example.teamup.Domain.UserProfile;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
public class ApiController {
    private static final long MAX_AVATAR_SIZE = 3 * 1024 * 1024;

    private final PlatformService service;
    private final Path avatarDirectory;

    public ApiController(PlatformService service, @Value("${app.upload-dir:uploads}") String uploadDir) {
        this.service = service;
        this.avatarDirectory = Path.of(uploadDir, "avatars").toAbsolutePath().normalize();
    }

    @GetMapping("/bootstrap")
    public BootstrapData bootstrap() {
        return service.bootstrap();
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        return service.login(request)
            .<ResponseEntity<?>>map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "用户名或密码错误")));
    }

    @PostMapping("/auth/register")
    public UserProfile register(@RequestBody RegisterRequest request) {
        return service.register(request);
    }

    @GetMapping("/users")
    public List<UserProfile> users() {
        return service.users();
    }

    @PutMapping("/users/{id}")
    public UserProfile updateProfile(@PathVariable long id, @RequestBody ProfileRequest request) {
        return service.updateProfile(id, request);
    }

    @PatchMapping("/users/{id}/role")
    public UserProfile updateUserRole(
        @PathVariable long id,
        @RequestParam long operatorId,
        @RequestBody RoleUpdateRequest request
    ) {
        return service.updateUserRole(id, operatorId, request);
    }

    @PostMapping("/users/{id}/avatar")
    public UserProfile uploadAvatar(@PathVariable long id, @RequestParam("file") MultipartFile file) throws Exception {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("头像文件不能为空");
        }
        if (file.getSize() > MAX_AVATAR_SIZE) {
            throw new IllegalArgumentException("头像文件不能超过 3MB");
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType();
        if (!contentType.startsWith("image/")) {
            throw new IllegalArgumentException("只能上传图片文件");
        }
        String oldAvatar = service.users().stream()
            .filter(user -> user.id() == id)
            .map(UserProfile::avatar)
            .findFirst()
            .orElse("");
        Files.createDirectories(avatarDirectory);
        String fileName = "user-" + id + "-" + System.currentTimeMillis() + ".png";
        Path target = avatarDirectory.resolve(fileName).normalize();
        if (!target.startsWith(avatarDirectory)) {
            throw new IllegalArgumentException("头像保存路径无效");
        }
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        String avatarUrl = "/uploads/avatars/" + fileName;
        UserProfile updated = service.updateAvatar(id, avatarUrl);
        deleteLocalAvatar(oldAvatar);
        return updated;
    }

    private void deleteLocalAvatar(String avatarUrl) {
        if (avatarUrl == null || avatarUrl.isBlank()) {
            return;
        }
        String path = avatarUrl;
        try {
            path = URI.create(avatarUrl).getPath();
        } catch (IllegalArgumentException ignored) {
            path = avatarUrl;
        }
        String prefix = "/uploads/avatars/";
        int index = path.indexOf(prefix);
        if (index < 0) {
            return;
        }
        String fileName = path.substring(index + prefix.length());
        if (fileName.isBlank() || fileName.contains("/") || fileName.contains("\\")) {
            return;
        }
        Path oldFile = avatarDirectory.resolve(fileName).normalize();
        if (!oldFile.startsWith(avatarDirectory)) {
            return;
        }
        try {
            Files.deleteIfExists(oldFile);
        } catch (Exception ignored) {
            // Avatar cleanup must not make a successful upload fail.
        }
    }

    @org.springframework.web.bind.annotation.ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> badRequest(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
    }

    @org.springframework.web.bind.annotation.ExceptionHandler(SecurityException.class)
    public ResponseEntity<Map<String, String>> forbidden(SecurityException exception) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", exception.getMessage()));
    }

    @GetMapping("/categories")
    public List<CompetitionCategory> categories() {
        return service.categories();
    }

    @PostMapping("/categories")
    public CompetitionCategory createCategory(@RequestParam long operatorId, @RequestBody CategoryRequest request) {
        return service.createCategory(operatorId, request);
    }

    @PutMapping("/categories/{id}")
    public CompetitionCategory updateCategory(@PathVariable long id, @RequestParam long operatorId, @RequestBody CategoryRequest request) {
        return service.updateCategory(id, operatorId, request);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable long id, @RequestParam long operatorId) {
        service.deleteCategory(id, operatorId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/announcements")
    public List<Announcement> announcements() {
        return service.announcements();
    }

    @PostMapping("/announcements")
    public Announcement createAnnouncement(@RequestParam long operatorId, @RequestBody AnnouncementRequest request) {
        return service.createAnnouncement(operatorId, request);
    }

    @PutMapping("/announcements/{id}")
    public Announcement updateAnnouncement(@PathVariable long id, @RequestParam long operatorId, @RequestBody AnnouncementRequest request) {
        return service.updateAnnouncement(id, operatorId, request);
    }

    @DeleteMapping("/announcements/{id}")
    public ResponseEntity<Void> deleteAnnouncement(@PathVariable long id, @RequestParam long operatorId) {
        service.deleteAnnouncement(id, operatorId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/posts")
    public List<RecruitPost> posts(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) Long categoryId,
        @RequestParam(defaultValue = "new") String sort
    ) {
        return service.posts(keyword, categoryId, sort);
    }

    @GetMapping("/posts/page")
    public PageResult<RecruitPost> pagedPosts(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) Long categoryId,
        @RequestParam(defaultValue = "new") String sort,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "8") int size
    ) {
        return service.pagedPosts(keyword, categoryId, sort, page, size);
    }

    @GetMapping("/posts/{id}")
    public ResponseEntity<RecruitPost> post(@PathVariable long id) {
        return service.post(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/posts")
    public RecruitPost createPost(@RequestBody PostRequest request) {
        return service.createPost(request);
    }

    @PutMapping("/posts/{id}")
    public RecruitPost updatePost(@PathVariable long id, @RequestBody PostRequest request) {
        return service.updatePost(id, request);
    }

    @DeleteMapping("/posts/{id}")
    public ResponseEntity<Void> deletePost(@PathVariable long id) {
        service.deletePost(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/teams")
    public List<Team> teams(@RequestParam(required = false) String keyword, @RequestParam(required = false) Long categoryId) {
        return service.teams(keyword, categoryId);
    }

    @GetMapping("/teams/{id}")
    public ResponseEntity<Team> team(@PathVariable long id) {
        return service.team(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/teams")
    public Team createTeam(@RequestBody TeamRequest request) {
        return service.createTeam(request);
    }

    @PutMapping("/teams/{id}")
    public Team updateTeam(@PathVariable long id, @RequestBody TeamRequest request) {
        return service.updateTeam(id, request);
    }

    @DeleteMapping("/teams/{id}")
    public ResponseEntity<Void> deleteTeam(@PathVariable long id, @RequestParam long leaderId) {
        service.deleteTeam(id, leaderId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/teams/{id}/members")
    public List<TeamMember> teamMembers(@PathVariable long id) {
        return service.teamMembers(id);
    }

    @DeleteMapping("/teams/{id}/members/{userId}")
    public ResponseEntity<Void> removeTeamMember(@PathVariable long id, @PathVariable long userId, @RequestParam long requesterId) {
        service.removeTeamMember(id, userId, requesterId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/teams/{id}/leader")
    public Team transferLeader(@PathVariable long id, @RequestBody LeaderTransferRequest request) {
        return service.transferLeader(id, request);
    }

    @PostMapping("/teams/{id}/applications")
    public TeamApplication apply(@PathVariable long id, @RequestBody ApplicationRequest request) {
        return service.apply(id, request);
    }

    @GetMapping("/applications")
    public List<TeamApplication> applications() {
        return service.applications();
    }

    @PatchMapping("/applications/{id}/review")
    public TeamApplication review(@PathVariable long id, @RequestBody ReviewRequest request) {
        return service.review(id, request);
    }

    @DeleteMapping("/applications/{id}")
    public ResponseEntity<Void> deleteApplication(@PathVariable long id, @RequestParam long userId) {
        service.deleteApplication(id, userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/recommendations")
    public Object recommendations(@RequestParam(defaultValue = "1") long userId) {
        return service.recommendations(userId);
    }

    @GetMapping("/agent/recommendation-context")
    public AgentRecommendationContext agentRecommendationContext(@RequestParam long userId) {
        return service.agentRecommendationContext(userId);
    }

    @GetMapping("/notifications")
    public List<Notification> notifications(@RequestParam long userId) {
        return service.notifications(userId);
    }

    @PatchMapping("/notifications/{id}/read")
    public Notification markNotificationRead(@PathVariable long id) {
        return service.markNotificationRead(id);
    }

    @PatchMapping("/notifications/read-all")
    public List<Notification> markAllNotificationsRead(@RequestParam long userId) {
        return service.markAllNotificationsRead(userId);
    }

    @DeleteMapping("/notifications/{id}")
    public ResponseEntity<Void> deleteNotification(@PathVariable long id, @RequestParam long userId) {
        service.deleteNotification(id, userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/admin/stats")
    public Object stats(@RequestParam long operatorId) {
        return service.stats(operatorId);
    }
}
