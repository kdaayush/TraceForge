package com.example.TraceForge.repository;

import com.example.TraceForge.entity.AlertDelivery;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface AlertDeliveryRepository extends JpaRepository<AlertDelivery, UUID> {
}
