# Сборка
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
# Кэшируем зависимости отдельно, чтобы не качать их при каждой сборке
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q package -DskipTests

# Запуск
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/wishlisthub-1.0-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
