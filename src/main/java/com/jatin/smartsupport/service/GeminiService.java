package com.jatin.smartsupport.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final WebClient webClient = WebClient.create();

    public String getAIResponse(String issue) {

        String requestBody = """
        {
          "contents": [{
            "parts":[{"text":"Analyze this customer issue and give category, priority and response: %s"}]
          }]
        }
        """.formatted(issue);

        try {

            String response = webClient.post()
                    .uri("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            return response;

        } catch (Exception e) {

            String lowerIssue = issue.toLowerCase();

            if (lowerIssue.contains("payment")) {
                return """
                        Category: Payment Issue
                        Priority: High
                        Response: We are checking your payment issue. Refund will be processed soon.
                        """;
            }

            else if (lowerIssue.contains("delivery")) {
                return """
                        Category: Delivery Issue
                        Priority: Medium
                        Response: Delivery team has been notified. Your order will arrive soon.
                        """;
            }

            else if (lowerIssue.contains("login")) {
                return """
                        Category: Account Issue
                        Priority: Medium
                        Response: Please reset your password and try again.
                        """;
            }

            else {

                return """
                        Category: General Support
                        Priority: Low
                        Response: Our support team will contact you soon.
                        """;
            }
        }
    }
}