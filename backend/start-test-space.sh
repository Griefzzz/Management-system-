#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

JAR_FILE="target/competition-teamup-0.0.1-SNAPSHOT.jar"

if [ -f "$JAR_FILE" ]; then
  APP_STORAGE=memory SERVER_PORT=8081 java -jar "$JAR_FILE"
else
  APP_STORAGE=memory SERVER_PORT=8081 mvn -Dmaven.repo.local=../.m2 spring-boot:run
fi
