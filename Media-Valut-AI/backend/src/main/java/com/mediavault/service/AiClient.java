package com.mediavault.service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestTemplate;
import java.nio.file.Path;
import java.util.Map;

@Service
public class AiClient {
    private final RestTemplate rest = new RestTemplate();
    @Value("${app.ai.base-url}") private String baseUrl;

    public Map<String, Object> analyze(Path filePath, String filename, String contentType) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            LinkedMultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", new FileSystemResource(filePath));
            body.add("filename", filename);
            body.add("contentType", contentType == null ? "application/octet-stream" : contentType);
            HttpEntity<LinkedMultiValueMap<String, Object>> req = new HttpEntity<>(body, headers);
            ResponseEntity<Map> resp = rest.postForEntity(baseUrl + "/analyze", req, Map.class);
            return resp.getBody();
        } catch (Exception e) {
            return Map.of("status", "unavailable", "message", "AI service unavailable: " + e.getClass().getSimpleName(),
                    "disclaimer", "AI analysis is a heuristic signal only, not legal proof of infringement or ownership.");
        }
    }

    public Map<String, Object> health() {
        try { return rest.getForObject(baseUrl + "/health", Map.class); }
        catch (Exception e) { return Map.of("status", "down", "error", e.getClass().getSimpleName()); }
    }
}
