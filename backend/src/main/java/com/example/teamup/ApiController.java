package com.example.teamup;

import com.example.teamup.Domain.Announcement;
import com.example.teamup.Domain.AnnouncementRequest;
import com.example.teamup.Domain.ApplicationRequest;
import com.example.teamup.Domain.BootstrapData;
import com.example.teamup.Domain.CompetitionCategory;
import com.example.teamup.Domain.LoginRequest;
import com.example.teamup.Domain.PostRequest;
import com.example.teamup.Domain.ProfileRequest;
import com.example.teamup.Domain.RecruitPost;
import com.example.teamup.Domain.RegisterRequest;
import com.example.teamup.Domain.ReviewRequest;
import com.example.teamup.Domain.Team;
import com.example.teamup.Domain.TeamApplication;
import com.example.teamup.Domain.TeamMember;
import com.example.teamup.Domain.TeamRequest;
import com.example.teamup.Domain.UserProfile;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final PlatformService service;

    public ApiController(PlatformService service) {
        this.service = service;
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

    @GetMapping("/categories")
    public List<CompetitionCategory> categories() {
        return service.categories();
    }

    @GetMapping("/announcements")
    public List<Announcement> announcements() {
        return service.announcements();
    }

    @PostMapping("/announcements")
    public Announcement createAnnouncement(@RequestBody AnnouncementRequest request) {
        return service.createAnnouncement(request);
    }

    @PutMapping("/announcements/{id}")
    public Announcement updateAnnouncement(@PathVariable long id, @RequestBody AnnouncementRequest request) {
        return service.updateAnnouncement(id, request);
    }

    @DeleteMapping("/announcements/{id}")
    public ResponseEntity<Void> deleteAnnouncement(@PathVariable long id) {
        service.deleteAnnouncement(id);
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

    @GetMapping("/posts/{id}")
    public ResponseEntity<RecruitPost> post(@PathVariable long id) {
        return service.post(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/posts")
    public RecruitPost createPost(@RequestBody PostRequest request) {
        return service.createPost(request);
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

    @GetMapping("/teams/{id}/members")
    public List<TeamMember> teamMembers(@PathVariable long id) {
        return service.teamMembers(id);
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

    @GetMapping("/recommendations")
    public Object recommendations(@RequestParam(defaultValue = "1") long userId) {
        return service.recommendations(userId);
    }

    @GetMapping("/admin/stats")
    public Object stats() {
        return service.stats();
    }
}
