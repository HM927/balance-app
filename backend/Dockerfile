FROM eclipse-temurin:21-jdk AS build
WORKDIR /build

COPY . .
RUN chmod +x gradlew
RUN ./gradlew --no-daemon bootJar

FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=build /build/build/libs/*.jar /app/app.jar

ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60.0"

USER 10001:10001

ENTRYPOINT ["java", "-jar", "/app/app.jar"]