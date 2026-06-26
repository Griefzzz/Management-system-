package com.example.teamup;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;

@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)
public class CompetitionTeamupApplication {
    public static void main(String[] args) {
        SpringApplication.run(CompetitionTeamupApplication.class, args);
    }
}
