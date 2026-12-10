package com.mediavault.controller;
import com.mediavault.dto.AssetDtos.*;
import com.mediavault.model.MediaAsset;
import com.mediavault.model.Project;
import com.mediavault.service.*;
import jakarta.validation.Valid;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Path;
import java.util.*;

@RestController @RequestMapping("/api")
public class AssetController {
    private final AssetService assets; private final AuthService auth; private final AuditService audit; private final AiClient ai;
    public AssetController(AssetService assets, AuthService auth, AuditService audit, AiClient ai) { this.assets=assets; this.auth=auth; this.audit=audit; this.ai=ai; }

    @GetMapping("/dashboard") public DashboardDto dashboard() { return assets.dashboard(); }

    @GetMapping("/assets") public List<AssetResponse> list(@RequestParam(required=false) String q) { return assets.list(q); }
    @GetMapping("/assets/{id}") public AssetDetail get(@PathVariable Long id) { return assets.get(id); }

    @PostMapping(value="/assets", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public AssetResponse upload(@RequestParam("file") MultipartFile file,
                                @RequestParam String title,
                                @RequestParam(required=false) String description,
                                @RequestParam(required=false) String tags,
                                Authentication a) {
        return assets.upload(file, title, description, tags, auth.getByEmail(a.getName()));
    }

    @GetMapping("/assets/{id}/download")
    public ResponseEntity<FileSystemResource> download(@PathVariable Long id) {
        MediaAsset a = assets.getEntity(id);
        Path p = assets.getPath(a);
        FileSystemResource res = new FileSystemResource(p);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + a.getOriginalFilename().replace("\"","") + "\"")
                .contentType(MediaType.parseMediaType(a.getContentType()==null?"application/octet-stream":a.getContentType()))
                .body(res);
    }

    @PostMapping("/assets/{id}/ownership") public OwnershipDto addOwnership(@PathVariable Long id, @RequestBody OwnershipRequest r, Authentication a) { return assets.addOwnership(id, r, auth.getByEmail(a.getName())); }
    @PostMapping("/assets/{id}/verify-hash") public VerifyHashResponse verifyHash(@PathVariable Long id, @RequestBody VerifyHashRequest r) { return assets.verifyHash(id, r); }

    @GetMapping("/licenses") public List<LicenseDto> licenses() { return assets.listLicenses(); }
    @PostMapping("/licenses") public LicenseDto createLicense(@Valid @RequestBody LicenseRequest r, Authentication a) { return assets.createLicense(r, auth.getByEmail(a.getName())); }
    @PostMapping("/licenses/{id}/action") public LicenseDto licenseAction(@PathVariable Long id, @RequestBody LicenseActionRequest r, Authentication a) { return assets.actOnLicense(id, r, auth.getByEmail(a.getName())); }

    @GetMapping("/royalties") public List<RoyaltyDto> royalties() { return assets.listRoyalties(); }
    @PostMapping("/royalties") public RoyaltyDto createRoyalty(@RequestBody RoyaltyRequest r, Authentication a) { return assets.createRoyalty(r, auth.getByEmail(a.getName())); }
    @PostMapping("/royalties/{id}/pay") public RoyaltyDto payRoyalty(@PathVariable Long id, Authentication a) { return assets.markRoyaltyPaid(id, auth.getByEmail(a.getName())); }

    @GetMapping("/usage") public List<UsageDto> usage() { return assets.listUsage(); }
    @PostMapping("/usage") public UsageDto recordUsage(@RequestBody UsageRequest r, Authentication a) { return assets.recordUsage(r, auth.getByEmail(a.getName())); }

    @GetMapping("/copyrights") public List<CopyrightDto> copyrights() { return assets.listCopyrights(); }
    @PostMapping("/copyrights") public CopyrightDto addCopyright(@RequestBody CopyrightRequest r, Authentication a) { return assets.addCopyright(r, auth.getByEmail(a.getName())); }

    @GetMapping("/incidents") public List<IncidentDto> incidents() { return assets.listIncidents(); }
    @PostMapping("/incidents/{id}/resolve") public IncidentDto resolveIncident(@PathVariable Long id, @RequestBody IncidentResolveRequest r, Authentication a) { return assets.resolveIncident(id, r, auth.getByEmail(a.getName())); }

    @GetMapping("/templates") public List<TemplateDto> templates() { return assets.listTemplates(); }
    @PostMapping("/templates") public TemplateDto createTemplate(@RequestBody TemplateRequest r, Authentication a) { return assets.createTemplate(r, auth.getByEmail(a.getName())); }

    @GetMapping("/notifications") public List<NotificationDto> notifications() { return assets.listNotifications(); }
    @PostMapping("/notifications/{id}/read") public NotificationDto readNotification(@PathVariable Long id) { return assets.markNotificationRead(id); }

    @GetMapping("/projects") public List<Map<String,Object>> projects() {
        return assets.listProjects().stream().map(p -> {
            java.util.Map<String,Object> m = new java.util.LinkedHashMap<>();
            m.put("id", p.getId()); m.put("name", p.getName()); m.put("description", p.getDescription());
            m.put("ownerName", p.getOwner()==null?null:p.getOwner().getFullName());
            m.put("createdAt", p.getCreatedAt());
            return m;
        }).toList();
    }
    @PostMapping("/projects") public Map<String,Object> createProject(@RequestBody Map<String,String> body, Authentication a) {
        Project p = assets.createProject(body.getOrDefault("name","Untitled"), body.getOrDefault("description",""), auth.getByEmail(a.getName()));
        java.util.Map<String,Object> m = new java.util.LinkedHashMap<>();
        m.put("id", p.getId()); m.put("name", p.getName()); m.put("description", p.getDescription());
        m.put("ownerName", p.getOwner()==null?null:p.getOwner().getFullName()); m.put("createdAt", p.getCreatedAt());
        return m;
    }

    @GetMapping("/audit") public Object audit() { return audit.recent(); }
    @GetMapping("/ai/health") public Object aiHealth() { return ai.health(); }
}
