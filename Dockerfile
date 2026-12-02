# Stage 1: Build React Frontend (Vite)
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build

# Stage 2: Build Spring Boot Backend (Maven + Java 21)
FROM maven:3.9.11-eclipse-temurin-21 AS backend-builder
WORKDIR /app

COPY pom.xml ./
RUN mvn dependency:go-offline -B

COPY src ./src
COPY --from=frontend-builder /app/src/main/resources/static/app ./src/main/resources/static/app
RUN mvn clean package -DskipTests -B

# Stage 3: Minimal Production Runtime Image (AWS Ready)
FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

RUN addgroup -S app && adduser -S app -G app

COPY --from=backend-builder /app/target/*.jar app.jar
RUN chown app:app app.jar

USER app

ENV PORT=8080
ENV DEVTOOLS_RESTART=false

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/api/v1/health || exit 1

ENTRYPOINT ["sh", "-c", "exec java -XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -Djava.security.egd=file:/dev/./urandom -jar app.jar"]
