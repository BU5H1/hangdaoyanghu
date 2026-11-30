package com.jsshyh.maintenance;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 琼州海峡航道养护（演示 Demo）启动类
 */
@SpringBootApplication
@MapperScan("com.jsshyh.maintenance.module.**.mapper")
public class MaintenanceApplication {

    public static void main(String[] args) {
        SpringApplication.run(MaintenanceApplication.class, args);
    }
}
