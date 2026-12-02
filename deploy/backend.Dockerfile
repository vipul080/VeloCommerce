# Runtime-only image: the jar is built on the developer machine by deploy.sh,
# so the server never compiles anything (small VMs don't have the memory for Maven).
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY build/app.jar app.jar

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "app.jar"]
