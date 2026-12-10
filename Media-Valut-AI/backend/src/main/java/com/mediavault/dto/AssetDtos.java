package com.mediavault.dto;
import java.time.*;
public class AssetDtos {
    public record AssetResponse(Long id, String title, String description, String mediaType, String originalFilename,
        String contentType, Long sizeBytes, String tags, String sha256, Integer versionNumber, String ownerName,
        Long ownerId, Instant createdAt) {}
    public record AssetDetail(AssetResponse asset, Object aiAnalysis, java.util.List<OwnershipDto> ownerships, java.util.List<LicenseDto> licenses, java.util.List<CopyrightDto> copyrights) {}
    public record OwnershipDto(Long id, Long assetId, String rightsHolderName, String rightsHolderEmail, Double ownershipPercent, String proofReference, Instant createdAt) {}
    public record OwnershipRequest(String rightsHolderName, String rightsHolderEmail, Double ownershipPercent, String proofReference) {}
    public record LicenseDto(Long id, Long assetId, String assetTitle, String licenseeName, String licenseType, String usageCategory,
        String territory, boolean commercialAllowed, LocalDate startDate, LocalDate endDate, Double royaltyRate, Double flatFee, String status, Instant createdAt) {}
    public record LicenseRequest(Long assetId, String licenseeName, String licenseType, String usageCategory, String territory,
        Boolean commercialAllowed, LocalDate startDate, LocalDate endDate, Double royaltyRate, Double flatFee) {}
    public record LicenseActionRequest(String action, LocalDate newEndDate) {}
    public record RoyaltyRequest(Long licenseId, Double grossRevenue, String periodLabel) {}
    public record RoyaltyDto(Long id, Long licenseId, String assetTitle, Double grossRevenue, Double royaltyRate, Double amountDue, String periodLabel, String status, Instant createdAt) {}
    public record UsageRequest(Long assetId, Long licenseId, String usedBy, String usageType, String territory, String notes) {}
    public record UsageDto(Long id, Long assetId, String assetTitle, Long licenseId, String usedBy, String usageType, String territory, String notes, boolean authorized, String authorizationNote, Instant createdAt) {}
    public record DashboardDto(long totalAssets, long activeLicenses, long expiringSoon, double totalRoyaltyDue,
        long usageEvents, long unauthorizedUsage, long openIncidents,
        java.util.List<AssetResponse> recentAssets, java.util.List<LicenseDto> recentLicenses, java.util.List<LicenseDto> alerts) {}
    public record CopyrightRequest(Long assetId, String rightsHolderName, String creatorName, String registrationNumber, String jurisdiction, LocalDate registrationDate, String documentationRef, String notes) {}
    public record CopyrightDto(Long id, Long assetId, String assetTitle, String rightsHolderName, String creatorName, String registrationNumber, String jurisdiction, LocalDate registrationDate, String documentationRef, String notes, String status, Instant createdAt) {}
    public record IncidentRequest(Long assetId, Long licenseId, Long usageId, String severity, String summary) {}
    public record IncidentResolveRequest(String status, String resolutionNotes) {}
    public record IncidentDto(Long id, Long assetId, String assetTitle, Long licenseId, Long usageId, String severity, String status, String summary, String resolutionNotes, String assignedTo, Instant createdAt, Instant resolvedAt) {}
    public record TemplateRequest(String name, String licenseType, String usageCategory, String territory, Boolean commercialAllowed, Integer defaultDurationDays, Double defaultRoyaltyRate, Double defaultFlatFee, String termsSummary) {}
    public record TemplateDto(Long id, String name, String licenseType, String usageCategory, String territory, boolean commercialAllowed, Integer defaultDurationDays, Double defaultRoyaltyRate, Double defaultFlatFee, String termsSummary, Instant createdAt) {}
    public record NotificationDto(Long id, String recipientEmail, String type, String message, String refType, Long refId, boolean readFlag, Instant createdAt) {}
    public record VerifyHashRequest(String sha256) {}
    public record VerifyHashResponse(Long assetId, String expectedSha256, String providedSha256, boolean match, String message) {}
}
