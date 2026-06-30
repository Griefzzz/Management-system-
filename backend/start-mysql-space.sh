#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

JAR_FILE="target/competition-teamup-0.0.1-SNAPSHOT.jar"
DEFAULT_MYSQL_URL="jdbc:mysql://127.0.0.1:3306/competition_teamup?createDatabaseIfNotExist=true&useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true"

export SERVER_PORT="${SERVER_PORT:-8081}"
export MYSQL_URL="${MYSQL_URL:-$DEFAULT_MYSQL_URL}"
export MYSQL_USERNAME="${MYSQL_USERNAME:-root}"
export MYSQL_PASSWORD="${MYSQL_PASSWORD:-}"

if [ -f "$JAR_FILE" ]; then
  java -jar "$JAR_FILE"
else
  mvn -Dmaven.repo.local=../.m2 spring-boot:run
fi
