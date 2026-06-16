# Multi-stage build for Spring Boot backend
FROM maven:3.9.6-eclipse-temurin-21 AS backend-builder

WORKDIR /app
COPY pom.xml .
COPY .mvn .mvn
COPY src src

RUN mvn clean package -DskipTests

# Production image
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Copy built JAR from builder
COPY --from=backend-builder /app/target/smartsupport-*.jar app.jar

# Create non-root user
RUN addgroup -g 1001 -S appuser && adduser -u 1001 -S appuser -G appuser
USER appuser

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/api/ticket/health || exit 1

EXPOSE 8080

ENTRYPOINT ["java", "-Dserver.port=8080", "-jar", "app.jar"]
