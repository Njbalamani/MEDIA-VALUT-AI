package com.mediavault.service;
import com.mediavault.dto.AssetDtos.*;
import com.mediavault.model.*;
import com.mediavault.repo.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;
import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.time.LocalDate;
import java.util.*;

@Service
public class AssetService {
    private final MediaAssetRepository assets; private final OwnershipRecordRepository ownerships; private final LicenseRepository licenses;
    private final RoyaltyStatementRepository royalties; private final UsageRecordRepository usages; private final AuditService audit; private final AiClient ai;
    private final CopyrightRecordRepository copyrights; private final ComplianceIncidentRepository incidents; private final LicenseTemplateRepository templates;
    private final NotificationRepository notifications; private final ProjectRepository projects;
    private final Path uploadDir;

    public AssetService(MediaAssetRepository assets, OwnershipRecordRepository ownerships, LicenseRepository licenses,
                        RoyaltyStatementRepository royalties, UsageRecordRepository usages, AuditService audit, AiClient ai,
                        CopyrightRecordRepository copyrights, ComplianceIncidentRepository incidents, LicenseTemplateRepository templates,
                        NotificationRepository notifications, ProjectRepository projects,
                        @Value("${app.storage.upload-dir}") String uploadDir) {
        this.assets=assets; this.ownerships=ownerships; this.licenses=licenses; this.royalties=royalties; this.usages=usages; this.audit=audit; this.ai=ai;
        this.copyrights=copyrights; this.incidents=incidents; this.templates=templates; this.notifications=notifications; this.projects=projects;
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
        try { Files.createDirectories(this.uploadDir); } catch (IOException e) { throw new RuntimeException(e); }
    }

    @Transactional
    public AssetResponse upload(MultipartFile file, String title, String description, String tags, User owner) {
        if (file.isEmpty()) throw new ResponseStatusException(BAD_REQUEST, "File is required");
        String original = Objects.requireNonNullElse(file.getOriginalFilename(), "upload.bin").replaceAll("[^a-zA-Z0-9._-]", "_");
        String mediaType = detectType(file.getContentType(), original);
        try {
            String storedName = System.currentTimeMillis() + "_" + original;
            Path target = uploadDir.resolve(storedName);
            byte[] bytes = file.getBytes();
            Files.write(target, bytes);
            String sha = sha256(bytes);
            MediaAsset a = MediaAsset.builder().title(title==null||title.isBlank()?original:title).description(description)
                    .mediaType(mediaType).originalFilename(original).storagePath(target.toString())
                    .contentType(file.getContentType()).sizeBytes(file.getSize()).tags(tags).sha256(sha).owner(owner).build();
            a = assets.save(a);
            audit.log(owner.getEmail(), "ASSET_UPLOAD", "Asset #" + a.getId() + " " + a.getTitle());
            return toDto(a);
        } catch (IOException e) { throw new ResponseStatusException(INTERNAL_SERVER_ERROR, "Failed to store file"); }
    }

    @Transactional(readOnly = true)
    public List<AssetResponse> list(String q) {
        return assets.findAllByOrderByCreatedAtDesc().stream().filter(a -> {
            if (q==null || q.isBlank()) return true;
            String s = (n(a.getTitle())+" "+n(a.getDescription())+" "+n(a.getTags())+" "+n(a.getOriginalFilename())+" "+n(a.getMediaType())).toLowerCase();
            return s.contains(q.toLowerCase());
        }).map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public AssetDetail get(Long id) {
        MediaAsset a = assets.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Asset not found"));
        Map<String,Object> analysis = ai.analyze(Path.of(a.getStoragePath()), a.getOriginalFilename(), a.getContentType());
        List<OwnershipDto> owns = ownerships.findByAssetId(id).stream().map(this::toDto).toList();
        List<LicenseDto> lic = licenses.findByAssetIdOrderByCreatedAtDesc(id).stream().map(this::toDto).toList();
        List<CopyrightDto> cps = copyrights.findByAssetIdOrderByCreatedAtDesc(id).stream().map(this::toDto).toList();
        return new AssetDetail(toDto(a), analysis, owns, lic, cps);
    }

    @Transactional(readOnly = true)
    public MediaAsset getEntity(Long id) { return assets.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Asset not found")); }
    public Path getPath(MediaAsset a) { return Path.of(a.getStoragePath()); }

    @Transactional
    public OwnershipDto addOwnership(Long assetId, OwnershipRequest r, User actor) {
        MediaAsset a = getEntity(assetId);
        OwnershipRecord o = OwnershipRecord.builder().asset(a).rightsHolderName(r.rightsHolderName()).rightsHolderEmail(r.rightsHolderEmail())
                .ownershipPercent(r.ownershipPercent()).proofReference(r.proofReference()).build();
        o = ownerships.save(o);
        audit.log(actor.getEmail(), "OWNERSHIP_ADD", "Asset #" + assetId + " owner " + r.rightsHolderName());
        return toDto(o);
    }

    @Transactional
    public LicenseDto createLicense(LicenseRequest r, User actor) {
        MediaAsset a = getEntity(r.assetId());
        if (r.startDate()!=null && r.endDate()!=null && r.endDate().isBefore(r.startDate())) throw new ResponseStatusException(BAD_REQUEST, "End date before start date");
        License l = License.builder().asset(a).licenseeName(r.licenseeName()).licenseType(nvl(r.licenseType(),"NON_EXCLUSIVE"))
                .usageCategory(nvl(r.usageCategory(),"COMMERCIAL")).territory(nvl(r.territory(),"GLOBAL"))
                .commercialAllowed(Boolean.TRUE.equals(r.commercialAllowed())).startDate(r.startDate()).endDate(r.endDate())
                .royaltyRate(r.royaltyRate()==null?10.0:r.royaltyRate()).flatFee(r.flatFee()==null?0.0:r.flatFee()).status("ACTIVE").build();
        applyExpiry(l); l = licenses.save(l);
        audit.log(actor.getEmail(), "LICENSE_CREATE", "License #" + l.getId() + " for asset #" + a.getId());
        notifyUser(actor.getEmail(), "LICENSE", "License #" + l.getId() + " created for " + a.getTitle(), "LICENSE", l.getId());
        return toDto(l);
    }

    @Transactional
    public List<LicenseDto> listLicenses() {
        List<License> all = licenses.findAllByOrderByCreatedAtDesc();
        for (License l : all) { String before = l.getStatus(); applyExpiry(l); if (!Objects.equals(before, l.getStatus())) { licenses.save(l); } }
        return all.stream().map(this::toDto).toList();
    }

    @Transactional
    public LicenseDto actOnLicense(Long id, LicenseActionRequest r, User actor) {
        License l = licenses.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "License not found"));
        String action = nvl(r.action(), "").toUpperCase();
        switch (action) {
            case "REVOKE" -> l.setStatus("REVOKED");
            case "RENEW" -> {
                if (r.newEndDate()==null) throw new ResponseStatusException(BAD_REQUEST, "newEndDate required for renewal");
                if (l.getEndDate()!=null && r.newEndDate().isBefore(l.getEndDate())) throw new ResponseStatusException(BAD_REQUEST, "Renewal date must be after current end date");
                l.setEndDate(r.newEndDate()); l.setStatus("ACTIVE");
            }
            default -> throw new ResponseStatusException(BAD_REQUEST, "Unsupported action");
        }
        applyExpiry(l); licenses.save(l);
        audit.log(actor.getEmail(), "LICENSE_" + action, "License #" + l.getId() + " action " + action);
        notifyUser(actor.getEmail(), "LICENSE", "License #" + l.getId() + " " + action.toLowerCase(), "LICENSE", l.getId());
        return toDto(l);
    }

    @Transactional
    public RoyaltyDto createRoyalty(RoyaltyRequest r, User actor) {
        License l = licenses.findById(r.licenseId()).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "License not found"));
        double gross = r.grossRevenue()==null?0.0:r.grossRevenue();
        double rate = l.getRoyaltyRate()==null?0.0:l.getRoyaltyRate();
        double amount = Math.round((gross * (rate/100.0)) * 100.0) / 100.0;
        RoyaltyStatement s = RoyaltyStatement.builder().license(l).grossRevenue(gross).royaltyRate(rate).amountDue(amount)
                .periodLabel(r.periodLabel()==null?"Current":r.periodLabel()).status("PENDING").build();
        s = royalties.save(s);
        audit.log(actor.getEmail(), "ROYALTY_CREATE", "Royalty #" + s.getId() + " amount " + amount);
        return toDto(s);
    }

    @Transactional(readOnly = true)
    public List<RoyaltyDto> listRoyalties() { return royalties.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList(); }

    @Transactional
    public RoyaltyDto markRoyaltyPaid(Long id, User actor) {
        RoyaltyStatement s = royalties.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Royalty statement not found"));
        s.setStatus("PAID"); royalties.save(s);
        audit.log(actor.getEmail(), "ROYALTY_PAID", "Royalty #" + id + " marked paid");
        notifyUser(actor.getEmail(), "ROYALTY", "Royalty #" + id + " marked paid", "ROYALTY", id);
        return toDto(s);
    }

    @Transactional
    public UsageDto recordUsage(UsageRequest r, User actor) {
        MediaAsset a = getEntity(r.assetId());
        License l = null;
        if (r.licenseId() != null) l = licenses.findById(r.licenseId()).orElse(null);
        if (l == null) { l = licenses.findByAssetIdOrderByCreatedAtDesc(a.getId()).stream().filter(this::isLicenseCurrentlyValid).findFirst().orElse(null); }
        boolean authorized = false; String note;
        if (l == null) { note = "No active license found for asset"; }
        else if (!isLicenseCurrentlyValid(l)) { note = "Matched license #" + l.getId() + " is not active/valid"; }
        else if (!territoryAllowed(l.getTerritory(), r.territory())) { note = "Territory not permitted by license #" + l.getId(); }
        else if ("COMMERCIAL".equalsIgnoreCase(r.usageType()) && !l.isCommercialAllowed()) { note = "Commercial use not permitted by license #" + l.getId(); }
        else { authorized = true; note = "Authorized by license #" + l.getId(); }
        UsageRecord u = UsageRecord.builder().asset(a).license(l).usedBy(r.usedBy()).usageType(nvl(r.usageType(),"VIEW"))
                .territory(nvl(r.territory(),"GLOBAL")).notes(r.notes()).authorized(authorized).authorizationNote(note).build();
        u = usages.save(u);
        audit.log(actor.getEmail(), "USAGE_RECORDED", "Usage #" + u.getId() + " asset #" + a.getId() + " authorized=" + authorized);
        if (!authorized) {
            ComplianceIncident inc = ComplianceIncident.builder().asset(a).license(l).usageRecord(u).severity("HIGH").status("OPEN")
                    .summary("Unauthorized/flagged usage: " + note).assignedTo(actor.getEmail()).build();
            incidents.save(inc);
            notifyUser(actor.getEmail(), "COMPLIANCE", "Compliance incident opened for asset " + a.getTitle() + ": " + note, "USAGE", u.getId());
            audit.log(actor.getEmail(), "INCIDENT_OPENED", "Incident auto-created for usage #" + u.getId());
        }
        return toDto(u);
    }

    @Transactional(readOnly = true)
    public List<UsageDto> listUsage() { return usages.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList(); }

    // Copyright / IP
    @Transactional
    public CopyrightDto addCopyright(CopyrightRequest r, User actor) {
        MediaAsset a = getEntity(r.assetId());
        CopyrightRecord c = CopyrightRecord.builder().asset(a).rightsHolderName(r.rightsHolderName()).creatorName(r.creatorName())
                .registrationNumber(r.registrationNumber()).jurisdiction(r.jurisdiction()).registrationDate(r.registrationDate())
                .documentationRef(r.documentationRef()).notes(r.notes()).status("RECORDED").build();
        c = copyrights.save(c);
        audit.log(actor.getEmail(), "COPYRIGHT_ADD", "Copyright record #" + c.getId() + " for asset #" + a.getId());
        return toDto(c);
    }
    @Transactional(readOnly = true)
    public List<CopyrightDto> listCopyrights() { return copyrights.findAll().stream().sorted((a,b)->b.getCreatedAt().compareTo(a.getCreatedAt())).map(this::toDto).toList(); }

    // Incidents
    @Transactional(readOnly = true)
    public List<IncidentDto> listIncidents() { return incidents.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList(); }
    @Transactional
    public IncidentDto resolveIncident(Long id, IncidentResolveRequest r, User actor) {
        ComplianceIncident i = incidents.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Incident not found"));
        i.setStatus(nvl(r.status(), "RESOLVED")); i.setResolutionNotes(r.resolutionNotes()); i.setResolvedAt(java.time.Instant.now());
        incidents.save(i);
        audit.log(actor.getEmail(), "INCIDENT_RESOLVED", "Incident #" + id + " -> " + i.getStatus());
        return toDto(i);
    }

    // Templates
    @Transactional
    public TemplateDto createTemplate(TemplateRequest r, User actor) {
        LicenseTemplate t = LicenseTemplate.builder().name(r.name()).licenseType(nvl(r.licenseType(),"NON_EXCLUSIVE")).usageCategory(nvl(r.usageCategory(),"COMMERCIAL"))
                .territory(nvl(r.territory(),"GLOBAL")).commercialAllowed(Boolean.TRUE.equals(r.commercialAllowed())).defaultDurationDays(r.defaultDurationDays())
                .defaultRoyaltyRate(r.defaultRoyaltyRate()).defaultFlatFee(r.defaultFlatFee()).termsSummary(r.termsSummary()).build();
        t = templates.save(t); audit.log(actor.getEmail(), "TEMPLATE_CREATE", "Template #" + t.getId());
        return toDto(t);
    }
    @Transactional(readOnly = true)
    public List<TemplateDto> listTemplates() { return templates.findAll().stream().sorted((a,b)->b.getCreatedAt().compareTo(a.getCreatedAt())).map(this::toDto).toList(); }

    // Notifications
    @Transactional(readOnly = true)
    public List<NotificationDto> listNotifications() { return notifications.findTop50ByOrderByCreatedAtDesc().stream().map(this::toDto).toList(); }
    @Transactional
    public NotificationDto markNotificationRead(Long id) { Notification n = notifications.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND)); n.setReadFlag(true); notifications.save(n); return toDto(n); }

    // Projects
    @Transactional
    public Project createProject(String name, String description, User owner) { Project p = Project.builder().name(name).description(description).owner(owner).build(); p = projects.save(p); audit.log(owner.getEmail(),"PROJECT_CREATE","Project #"+p.getId()); return p; }
    @Transactional(readOnly = true)
    public List<Project> listProjects() { return projects.findAllByOrderByCreatedAtDesc(); }

    // Forensics
    @Transactional(readOnly = true)
    public VerifyHashResponse verifyHash(Long assetId, VerifyHashRequest r) {
        MediaAsset a = getEntity(assetId);
        String provided = nvl(r.sha256(), "").trim().toLowerCase();
        boolean match = provided.equalsIgnoreCase(n(a.getSha256()));
        String msg = match ? "Exact SHA-256 match: file integrity matches stored record." : "No match: provided hash differs from stored SHA-256. This is an integrity signal, not legal proof of ownership.";
        return new VerifyHashResponse(a.getId(), a.getSha256(), provided, match, msg);
    }

    @Transactional
    public DashboardDto dashboard() {
        List<License> allLic = licenses.findAll();
        for (License l : allLic) { String before=l.getStatus(); applyExpiry(l); if (!Objects.equals(before,l.getStatus())) licenses.save(l); }
        long totalAssets = assets.count();
        long active = licenses.findAll().stream().filter(l -> "ACTIVE".equals(l.getStatus())).count();
        LocalDate soon = LocalDate.now().plusDays(30);
        List<License> expiringList = licenses.findAll().stream().filter(l -> l.getEndDate()!=null && !l.getEndDate().isBefore(LocalDate.now()) && !l.getEndDate().isAfter(soon) && "ACTIVE".equals(l.getStatus())).toList();
        long expiring = expiringList.size();
        double royaltyDue = royalties.findAll().stream().filter(r -> "PENDING".equals(r.getStatus())).mapToDouble(r -> r.getAmountDue()==null?0:r.getAmountDue()).sum();
        long usageEvents = usages.count();
        long unauthorized = usages.findAll().stream().filter(u -> !u.isAuthorized()).count();
        long openIncidents = incidents.countByStatus("OPEN");
        List<AssetResponse> recentAssets = assets.findAllByOrderByCreatedAtDesc().stream().limit(5).map(this::toDto).toList();
        List<LicenseDto> recentLic = licenses.findAllByOrderByCreatedAtDesc().stream().limit(5).map(this::toDto).toList();
        List<LicenseDto> alerts = expiringList.stream().limit(5).map(this::toDto).toList();
        return new DashboardDto(totalAssets, active, expiring, Math.round(royaltyDue*100.0)/100.0, usageEvents, unauthorized, openIncidents, recentAssets, recentLic, alerts);
    }

    private void notifyUser(String email, String type, String message, String refType, Long refId) {
        notifications.save(Notification.builder().recipientEmail(email).type(type).message(message).refType(refType).refId(refId).readFlag(false).build());
    }

    private boolean isLicenseCurrentlyValid(License l) {
        applyExpiry(l);
        if (!"ACTIVE".equals(l.getStatus())) return false;
        LocalDate today = LocalDate.now();
        if (l.getStartDate()!=null && today.isBefore(l.getStartDate())) return false;
        if (l.getEndDate()!=null && today.isAfter(l.getEndDate())) return false;
        return true;
    }
    private boolean territoryAllowed(String licenseTerritory, String usageTerritory) {
        String lt = nvl(licenseTerritory, "GLOBAL").trim().toUpperCase();
        String ut = nvl(usageTerritory, "GLOBAL").trim().toUpperCase();
        return lt.equals("GLOBAL") || lt.equals(ut);
    }
    private void applyExpiry(License l) { if (l.getEndDate()!=null && l.getEndDate().isBefore(LocalDate.now()) && !"REVOKED".equals(l.getStatus())) l.setStatus("EXPIRED"); }
    private String detectType(String contentType, String name) {
        String ct = contentType==null?"":contentType.toLowerCase(); String n = name.toLowerCase();
        if (ct.startsWith("image/") || n.matches(".*\\.(png|jpg|jpeg|gif|webp)$")) return "IMAGE";
        if (ct.startsWith("video/") || n.matches(".*\\.(mp4|mov|avi|mkv|webm)$")) return "VIDEO";
        if (ct.startsWith("audio/") || n.matches(".*\\.(mp3|wav|aac|flac|ogg)$")) return "AUDIO";
        return "DOCUMENT";
    }
    private String sha256(byte[] bytes) { try { MessageDigest md = MessageDigest.getInstance("SHA-256"); byte[] d=md.digest(bytes); StringBuilder sb=new StringBuilder(); for(byte b:d) sb.append(String.format("%02x", b)); return sb.toString(); } catch(Exception e){ return null; } }
    private String nvl(String v, String d){ return (v==null||v.isBlank())?d:v; }
    private String n(String v){ return v==null?"":v; }

    public AssetResponse toDto(MediaAsset a) { return new AssetResponse(a.getId(), a.getTitle(), a.getDescription(), a.getMediaType(), a.getOriginalFilename(), a.getContentType(), a.getSizeBytes(), a.getTags(), a.getSha256(), a.getVersionNumber(), a.getOwner()==null?null:a.getOwner().getFullName(), a.getOwner()==null?null:a.getOwner().getId(), a.getCreatedAt()); }
    public OwnershipDto toDto(OwnershipRecord o) { return new OwnershipDto(o.getId(), o.getAsset().getId(), o.getRightsHolderName(), o.getRightsHolderEmail(), o.getOwnershipPercent(), o.getProofReference(), o.getCreatedAt()); }
    public LicenseDto toDto(License l) { return new LicenseDto(l.getId(), l.getAsset().getId(), l.getAsset().getTitle(), l.getLicenseeName(), l.getLicenseType(), l.getUsageCategory(), l.getTerritory(), l.isCommercialAllowed(), l.getStartDate(), l.getEndDate(), l.getRoyaltyRate(), l.getFlatFee(), l.getStatus(), l.getCreatedAt()); }
    public RoyaltyDto toDto(RoyaltyStatement s) { return new RoyaltyDto(s.getId(), s.getLicense().getId(), s.getLicense().getAsset().getTitle(), s.getGrossRevenue(), s.getRoyaltyRate(), s.getAmountDue(), s.getPeriodLabel(), s.getStatus(), s.getCreatedAt()); }
    public UsageDto toDto(UsageRecord u) { return new UsageDto(u.getId(), u.getAsset().getId(), u.getAsset().getTitle(), u.getLicense()==null?null:u.getLicense().getId(), u.getUsedBy(), u.getUsageType(), u.getTerritory(), u.getNotes(), u.isAuthorized(), u.getAuthorizationNote(), u.getCreatedAt()); }
    public CopyrightDto toDto(CopyrightRecord c) { return new CopyrightDto(c.getId(), c.getAsset().getId(), c.getAsset().getTitle(), c.getRightsHolderName(), c.getCreatorName(), c.getRegistrationNumber(), c.getJurisdiction(), c.getRegistrationDate(), c.getDocumentationRef(), c.getNotes(), c.getStatus(), c.getCreatedAt()); }
    public IncidentDto toDto(ComplianceIncident i) { return new IncidentDto(i.getId(), i.getAsset()==null?null:i.getAsset().getId(), i.getAsset()==null?null:i.getAsset().getTitle(), i.getLicense()==null?null:i.getLicense().getId(), i.getUsageRecord()==null?null:i.getUsageRecord().getId(), i.getSeverity(), i.getStatus(), i.getSummary(), i.getResolutionNotes(), i.getAssignedTo(), i.getCreatedAt(), i.getResolvedAt()); }
    public TemplateDto toDto(LicenseTemplate t) { return new TemplateDto(t.getId(), t.getName(), t.getLicenseType(), t.getUsageCategory(), t.getTerritory(), t.isCommercialAllowed(), t.getDefaultDurationDays(), t.getDefaultRoyaltyRate(), t.getDefaultFlatFee(), t.getTermsSummary(), t.getCreatedAt()); }
    public NotificationDto toDto(Notification n) { return new NotificationDto(n.getId(), n.getRecipientEmail(), n.getType(), n.getMessage(), n.getRefType(), n.getRefId(), n.isReadFlag(), n.getCreatedAt()); }
}
