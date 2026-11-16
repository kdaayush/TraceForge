package com.example.TraceForge.monitor;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface AlertDeliveryRepository extends JpaRepository<AlertDelivery, UUID> {
}