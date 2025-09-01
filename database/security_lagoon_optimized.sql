-- Security Lagoon Database - Optimized Version
-- Optimized for frontend requirements and better performance
-- Date: August 14, 2025

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `security_lagoon`
--

-- --------------------------------------------------------

--
-- Table structure for table `users` (Core authentication table)
--

CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address1` varchar(255) DEFAULT NULL,
  `address2` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `zip_code` varchar(20) DEFAULT NULL,
  `role` enum('admin','manager','security','user') DEFAULT 'user',
  `access_level` enum('admin','manager','security','user') DEFAULT 'user',
  `is_active` tinyint(1) DEFAULT '1',
  `profile_image` varchar(255) DEFAULT 'assets/user.png',
  `last_login` timestamp NULL DEFAULT NULL,
  `login_count` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_email` (`email`),
  KEY `idx_username` (`username`),
  KEY `idx_role` (`role`),
  KEY `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `security_team` (Enhanced for frontend display)
--

CREATE TABLE `security_team` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `badge_number` varchar(20) NOT NULL,
  `position` varchar(100) NOT NULL,
  `department` varchar(100) NOT NULL,
  `shift_type` enum('day','night','evening','rotating') DEFAULT 'day',
  `rank` varchar(50) DEFAULT NULL,
  `experience_years` int DEFAULT '0',
  `certifications` json DEFAULT NULL,
  `emergency_contact` varchar(100) DEFAULT NULL,
  `emergency_phone` varchar(20) DEFAULT NULL,
  `status` enum('on_duty','off_duty','on_patrol','emergency','sick_leave','vacation') DEFAULT 'off_duty',
  `last_status_change` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `current_location` varchar(255) DEFAULT NULL,
  `current_task` varchar(255) DEFAULT NULL,
  `hire_date` date DEFAULT NULL,
  `profile_image` varchar(255) DEFAULT 'assets/user.png',
  `security_clearance` enum('basic','standard','high','classified') DEFAULT 'basic',
  `daily_hours` decimal(4,2) DEFAULT '8.00',
  `overtime_hours` decimal(4,2) DEFAULT '0.00',
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `badge_number` (`badge_number`),
  KEY `user_id` (`user_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_badge` (`badge_number`),
  KEY `idx_status` (`status`),
  KEY `idx_department` (`department`),
  KEY `idx_shift` (`shift_type`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cctv_cameras` (Optimized for CCTV page)
--

CREATE TABLE `cctv_cameras` (
  `id` int NOT NULL AUTO_INCREMENT,
  `camera_name` varchar(100) NOT NULL,
  `location` varchar(255) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `rtmp_url` varchar(500) DEFAULT NULL,
  `stream_url` varchar(500) DEFAULT NULL,
  `status` enum('online','offline','maintenance','error') DEFAULT 'offline',
  `recording_status` enum('recording','stopped','error','paused') DEFAULT 'stopped',
  `resolution` varchar(20) DEFAULT '1080p',
  `fps` int DEFAULT '30',
  `storage_location` varchar(255) DEFAULT NULL,
  `last_ping` timestamp NULL DEFAULT NULL,
  `motion_detection` tinyint(1) DEFAULT '0',
  `night_vision` tinyint(1) DEFAULT '0',
  `pan_tilt_zoom` tinyint(1) DEFAULT '0',
  `audio_recording` tinyint(1) DEFAULT '0',
  `analytics_enabled` tinyint(1) DEFAULT '0',
  `storage_days` int DEFAULT '30',
  `bandwidth_usage` decimal(10,2) DEFAULT '0.00',
  `uptime_percentage` decimal(5,2) DEFAULT '0.00',
  `last_maintenance` date DEFAULT NULL,
  `installation_date` date DEFAULT NULL,
  `warranty_expiry` date DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_location` (`location`),
  KEY `idx_status` (`status`),
  KEY `idx_recording_status` (`recording_status`),
  FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `access_control_points` (Enhanced for access control page)
--

CREATE TABLE `access_control_points` (
  `id` int NOT NULL AUTO_INCREMENT,
  `door_name` varchar(100) NOT NULL,
  `location` varchar(255) NOT NULL,
  `access_level_required` enum('public','employee','security','admin','restricted') DEFAULT 'employee',
  `status` enum('locked','unlocked','offline','maintenance','error') DEFAULT 'locked',
  `description` text,
  `last_status_change` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `last_access_attempt` timestamp NULL DEFAULT NULL,
  `daily_access_count` int DEFAULT '0',
  `failed_attempts_today` int DEFAULT '0',
  `card_reader_type` varchar(50) DEFAULT 'rfid',
  `backup_power` tinyint(1) DEFAULT '0',
  `emergency_override` tinyint(1) DEFAULT '0',
  `maintenance_schedule` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_location` (`location`),
  KEY `idx_status` (`status`),
  KEY `idx_access_level` (`access_level_required`),
  FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `access_logs` (Enhanced for tracking)
--

CREATE TABLE `access_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `access_point_id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `security_member_id` int DEFAULT NULL,
  `card_number` varchar(50) DEFAULT NULL,
  `employee_id` varchar(50) DEFAULT NULL,
  `access_granted` tinyint(1) NOT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `access_time` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `ip_address` varchar(45) DEFAULT NULL,
  `device_info` varchar(255) DEFAULT NULL,
  `photo_captured` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_access_point` (`access_point_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_security_member` (`security_member_id`),
  KEY `idx_access_time` (`access_time`),
  KEY `idx_granted` (`access_granted`),
  FOREIGN KEY (`access_point_id`) REFERENCES `access_control_points` (`id`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  FOREIGN KEY (`security_member_id`) REFERENCES `security_team` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `patrol_routes` (Enhanced for patrol management)
--

CREATE TABLE `patrol_routes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `route_name` varchar(100) NOT NULL,
  `description` text,
  `checkpoints` json NOT NULL,
  `estimated_duration` int DEFAULT NULL,
  `difficulty_level` enum('easy','medium','hard','extreme') DEFAULT 'medium',
  `priority_level` enum('low','medium','high','critical') DEFAULT 'medium',
  `weather_dependent` tinyint(1) DEFAULT '0',
  `equipment_required` json DEFAULT NULL,
  `safety_notes` text,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_route_name` (`route_name`),
  KEY `idx_difficulty` (`difficulty_level`),
  KEY `idx_priority` (`priority_level`),
  FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `patrol_schedules` (Enhanced for dashboard display)
--

CREATE TABLE `patrol_schedules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `route_id` int NOT NULL,
  `officer_id` int NOT NULL,
  `scheduled_start` datetime NOT NULL,
  `scheduled_end` datetime NOT NULL,
  `actual_start` timestamp NULL DEFAULT NULL,
  `actual_end` timestamp NULL DEFAULT NULL,
  `status` enum('scheduled','in_progress','completed','missed','cancelled','delayed') DEFAULT 'scheduled',
  `priority` enum('low','medium','high','emergency') DEFAULT 'medium',
  `weather_conditions` varchar(100) DEFAULT NULL,
  `completion_percentage` decimal(5,2) DEFAULT '0.00',
  `checkpoints_completed` int DEFAULT '0',
  `total_checkpoints` int DEFAULT '0',
  `issues_found` int DEFAULT '0',
  `notes` text,
  `supervisor_notes` text,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `route_id` (`route_id`),
  KEY `officer_id` (`officer_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_officer_date` (`officer_id`,`scheduled_start`),
  KEY `idx_status` (`status`),
  KEY `idx_scheduled_start` (`scheduled_start`),
  FOREIGN KEY (`route_id`) REFERENCES `patrol_routes` (`id`),
  FOREIGN KEY (`officer_id`) REFERENCES `security_team` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `patrol_logs` (Enhanced tracking)
--

CREATE TABLE `patrol_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `schedule_id` int NOT NULL,
  `checkpoint_name` varchar(100) NOT NULL,
  `checkpoint_order` int DEFAULT '1',
  `status` enum('normal','issue_found','emergency','skipped') DEFAULT 'normal',
  `notes` text,
  `location_lat` decimal(10,8) DEFAULT NULL,
  `location_lng` decimal(11,8) DEFAULT NULL,
  `photo_evidence` varchar(255) DEFAULT NULL,
  `qr_code_scanned` varchar(100) DEFAULT NULL,
  `time_spent_minutes` int DEFAULT NULL,
  `logged_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `schedule_id` (`schedule_id`),
  KEY `logged_by` (`logged_by`),
  KEY `idx_checkpoint` (`checkpoint_name`),
  KEY `idx_status` (`status`),
  FOREIGN KEY (`schedule_id`) REFERENCES `patrol_schedules` (`id`),
  FOREIGN KEY (`logged_by`) REFERENCES `security_team` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `emergency_protocols` (Enhanced for emergency system)
--

CREATE TABLE `emergency_protocols` (
  `id` int NOT NULL AUTO_INCREMENT,
  `protocol_name` varchar(100) NOT NULL,
  `emergency_type` enum('fire','medical','security','natural_disaster','evacuation','lockdown','bomb_threat','chemical_spill') NOT NULL,
  `priority_level` enum('low','medium','high','critical') NOT NULL,
  `description` text NOT NULL,
  `procedures` json NOT NULL,
  `contact_list` json DEFAULT NULL,
  `estimated_response_time` int DEFAULT NULL,
  `required_personnel` int DEFAULT '1',
  `equipment_needed` json DEFAULT NULL,
  `evacuation_routes` json DEFAULT NULL,
  `external_contacts` json DEFAULT NULL,
  `legal_requirements` text,
  `last_drill_date` date DEFAULT NULL,
  `next_drill_date` date DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_emergency_type` (`emergency_type`),
  KEY `idx_priority` (`priority_level`),
  FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `emergency_alerts` (Enhanced for tracking)
--

CREATE TABLE `emergency_alerts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `protocol_id` int DEFAULT NULL,
  `alert_type` enum('fire','medical','security','natural_disaster','evacuation','lockdown','bomb_threat','chemical_spill') NOT NULL,
  `severity` enum('low','medium','high','critical') NOT NULL,
  `status` enum('active','acknowledged','in_progress','resolved','cancelled') DEFAULT 'active',
  `location` varchar(255) DEFAULT NULL,
  `building` varchar(100) DEFAULT NULL,
  `floor` varchar(20) DEFAULT NULL,
  `room_number` varchar(50) DEFAULT NULL,
  `description` text,
  `people_affected` int DEFAULT '0',
  `evacuation_status` enum('not_required','in_progress','completed','partial') DEFAULT 'not_required',
  `triggered_by` int DEFAULT NULL,
  `acknowledged_by` int DEFAULT NULL,
  `resolved_by` int DEFAULT NULL,
  `assigned_responders` json DEFAULT NULL,
  `response_actions` json DEFAULT NULL,
  `triggered_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `acknowledged_at` timestamp NULL DEFAULT NULL,
  `resolved_at` timestamp NULL DEFAULT NULL,
  `estimated_resolution` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `protocol_id` (`protocol_id`),
  KEY `triggered_by` (`triggered_by`),
  KEY `acknowledged_by` (`acknowledged_by`),
  KEY `resolved_by` (`resolved_by`),
  KEY `idx_status` (`status`),
  KEY `idx_triggered_time` (`triggered_at`),
  KEY `idx_severity` (`severity`),
  FOREIGN KEY (`protocol_id`) REFERENCES `emergency_protocols` (`id`),
  FOREIGN KEY (`triggered_by`) REFERENCES `users` (`id`),
  FOREIGN KEY (`acknowledged_by`) REFERENCES `users` (`id`),
  FOREIGN KEY (`resolved_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `incident_reports` (Enhanced for tracking and reporting)
--

CREATE TABLE `incident_reports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `incident_number` varchar(50) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `incident_type` enum('security_breach','theft','vandalism','accident','medical','fire','suspicious_activity','equipment_failure','other') NOT NULL,
  `severity` enum('low','medium','high','critical') NOT NULL,
  `status` enum('open','in_progress','under_review','resolved','closed') DEFAULT 'open',
  `location` varchar(255) NOT NULL,
  `building` varchar(100) DEFAULT NULL,
  `floor` varchar(20) DEFAULT NULL,
  `room_number` varchar(50) DEFAULT NULL,
  `incident_date` datetime NOT NULL,
  `reported_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `people_involved` json DEFAULT NULL,
  `witnesses` json DEFAULT NULL,
  `property_damage` text,
  `estimated_cost` decimal(10,2) DEFAULT '0.00',
  `evidence_photos` json DEFAULT NULL,
  `evidence_videos` json DEFAULT NULL,
  `police_notified` tinyint(1) DEFAULT '0',
  `police_report_number` varchar(100) DEFAULT NULL,
  `insurance_claim` tinyint(1) DEFAULT '0',
  `insurance_claim_number` varchar(100) DEFAULT NULL,
  `reported_by` int NOT NULL,
  `assigned_to` int DEFAULT NULL,
  `reviewed_by` int DEFAULT NULL,
  `resolution_notes` text,
  `follow_up_required` tinyint(1) DEFAULT '0',
  `follow_up_date` date DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `incident_number` (`incident_number`),
  KEY `reported_by` (`reported_by`),
  KEY `assigned_to` (`assigned_to`),
  KEY `reviewed_by` (`reviewed_by`),
  KEY `idx_incident_type` (`incident_type`),
  KEY `idx_severity` (`severity`),
  KEY `idx_status` (`status`),
  KEY `idx_incident_date` (`incident_date`),
  FOREIGN KEY (`reported_by`) REFERENCES `users` (`id`),
  FOREIGN KEY (`assigned_to`) REFERENCES `security_team` (`id`),
  FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cctv_recordings` (Enhanced for storage management)
--

CREATE TABLE `cctv_recordings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `camera_id` int NOT NULL,
  `file_path` varchar(500) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_size` bigint DEFAULT NULL,
  `duration_seconds` int DEFAULT NULL,
  `start_time` timestamp NOT NULL,
  `end_time` timestamp NOT NULL,
  `recording_type` enum('scheduled','motion_triggered','manual','incident','emergency') DEFAULT 'scheduled',
  `quality` enum('low','medium','high','ultra') DEFAULT 'medium',
  `compression_format` varchar(20) DEFAULT 'h264',
  `thumbnail_path` varchar(255) DEFAULT NULL,
  `is_archived` tinyint(1) DEFAULT '0',
  `archived_location` varchar(255) DEFAULT NULL,
  `retention_until` date DEFAULT NULL,
  `viewed_count` int DEFAULT '0',
  `last_viewed` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `camera_id` (`camera_id`),
  KEY `idx_camera_time` (`camera_id`,`start_time`),
  KEY `idx_recording_type` (`recording_type`),
  KEY `idx_archived` (`is_archived`),
  FOREIGN KEY (`camera_id`) REFERENCES `cctv_cameras` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dashboard_stats` (Enhanced for dashboard display)
--

CREATE TABLE `dashboard_stats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `stat_type` varchar(50) NOT NULL,
  `category` varchar(50) NOT NULL,
  `title` varchar(100) NOT NULL,
  `value` varchar(50) NOT NULL,
  `previous_value` varchar(50) DEFAULT NULL,
  `subtitle` varchar(100) DEFAULT NULL,
  `progress` decimal(5,2) DEFAULT NULL,
  `increase_percentage` varchar(10) DEFAULT NULL,
  `trend` enum('up','down','stable') DEFAULT 'stable',
  `icon_name` varchar(50) DEFAULT NULL,
  `color` varchar(20) DEFAULT NULL,
  `date_recorded` date NOT NULL,
  `hour_recorded` int DEFAULT NULL,
  `is_current` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_stat_type` (`stat_type`),
  KEY `idx_category` (`category`),
  KEY `idx_date` (`date_recorded`),
  KEY `idx_current` (`is_current`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications` (Enhanced for user experience)
--

CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `type` enum('info','success','warning','error','emergency') DEFAULT 'info',
  `category` enum('system','security','patrol','emergency','maintenance','user') DEFAULT 'system',
  `priority` enum('low','medium','high','urgent') DEFAULT 'medium',
  `action_required` tinyint(1) DEFAULT '0',
  `action_url` varchar(255) DEFAULT NULL,
  `action_label` varchar(50) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `read_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_user_read` (`user_id`,`is_read`),
  KEY `idx_type` (`type`),
  KEY `idx_priority` (`priority`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs` (Enhanced for comprehensive tracking)
--

CREATE TABLE `activity_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `session_id` varchar(255) DEFAULT NULL,
  `action_type` enum('login','logout','create','read','update','delete','export','import','backup','restore','configuration','security_alert','access_granted','access_denied','patrol_start','patrol_end','incident_report','emergency_response','system_maintenance') NOT NULL,
  `module` enum('auth','users','teams','contacts','invoices','calendar','faq','analytics','cctv','security','emergency','incidents','access_control','patrol','visitors','training','assets','communication','settings','dashboard') NOT NULL,
  `entity_type` varchar(100) DEFAULT NULL,
  `entity_id` int DEFAULT NULL,
  `action_description` text NOT NULL,
  `old_values` json DEFAULT NULL,
  `new_values` json DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text,
  `request_url` varchar(500) DEFAULT NULL,
  `request_method` enum('GET','POST','PUT','DELETE','PATCH') DEFAULT NULL,
  `response_status` int DEFAULT NULL,
  `execution_time_ms` int DEFAULT '0',
  `severity` enum('info','warning','error','critical') DEFAULT 'info',
  `tags` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_user_action` (`user_id`,`action_type`),
  KEY `idx_module_entity` (`module`,`entity_type`,`entity_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_action_type` (`action_type`),
  KEY `idx_severity` (`severity`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `system_settings` (Enhanced configuration management)
--

CREATE TABLE `system_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text NOT NULL,
  `setting_type` enum('string','number','boolean','json','array') DEFAULT 'string',
  `description` text,
  `category` varchar(50) DEFAULT 'general',
  `is_public` tinyint(1) DEFAULT '0',
  `requires_restart` tinyint(1) DEFAULT '0',
  `validation_rule` varchar(255) DEFAULT NULL,
  `default_value` text,
  `updated_by` int DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `setting_key` (`setting_key`),
  KEY `updated_by` (`updated_by`),
  KEY `idx_category` (`category`),
  KEY `idx_public` (`is_public`),
  FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Insert sample data
--

-- Insert default users
INSERT INTO `users` (`id`, `username`, `email`, `password_hash`, `first_name`, `last_name`, `phone`, `role`, `access_level`, `login_count`) VALUES
(1, 'admin', 'admin@security.com', '$2a$10$cH6FnetMwcZbPkcvcvkw1OoRqfEL5oLtkiKwp7aHM7yo9X1Hsqo2.', 'System', 'Administrator', '+62812-0000-0001', 'admin', 'admin', 15),
(2, 'agri', 'agriawan.wiranto@security.com', '$2a$10$1/JjeaV5NmuJjd4lO6LeGORcxZMw8UfMb0Dup/xLLdUomUdVcKbxe', 'Agriawan', 'Wiranto', '+62812-3456-7890', 'admin', 'admin', 25),
(3, 'security_manager', 'manager@security.com', '$2a$10$cH6FnetMwcZbPkcvcvkw1OoRqfEL5oLtkiKwp7aHM7yo9X1Hsqo2.', 'Security', 'Manager', '+62813-0000-0003', 'manager', 'manager', 8),
(4, 'operator', 'operator@security.com', '$2a$10$cH6FnetMwcZbPkcvcvkw1OoRqfEL5oLtkiKwp7aHM7yo9X1Hsqo2.', 'Security', 'Operator', '+62814-0000-0004', 'security', 'security', 12);

-- Insert security team members with comprehensive data
INSERT INTO `security_team` (`id`, `user_id`, `first_name`, `last_name`, `email`, `phone`, `badge_number`, `position`, `department`, `shift_type`, `rank`, `experience_years`, `emergency_contact`, `emergency_phone`, `status`, `current_location`, `hire_date`, `security_clearance`, `daily_hours`) VALUES
(1, 2, 'Agriawan', 'Wiranto', 'agriawan.wiranto@security.com', '+62812-3456-7890', 'SEC001', 'Head of Security', 'Central Security', 'day', 'Senior', 10, 'Emergency Contact 1', '+62812-9999-0001', 'on_duty', 'Security Command Center', '2020-01-15', 'classified', 8.00),
(2, 3, 'Budi', 'Santoso', 'budi.santoso@security.com', '+62813-4567-8901', 'SEC002', 'Security Supervisor', 'Perimeter Security', 'night', 'Supervisor', 7, 'Emergency Contact 2', '+62813-9999-0002', 'on_duty', 'North Building Patrol', '2021-03-20', 'high', 8.00),
(3, NULL, 'Sari', 'Dewi', 'sari.dewi@security.com', '+62814-5678-9012', 'SEC003', 'Security Officer', 'Building Security', 'day', 'Officer', 3, 'Emergency Contact 3', '+62814-9999-0003', 'off_duty', NULL, '2022-06-10', 'standard', 8.00),
(4, 4, 'Ahmad', 'Rahman', 'ahmad.rahman@security.com', '+62815-6789-0123', 'SEC004', 'Security Analyst', 'CCTV Monitoring', 'day', 'Analyst', 5, 'Emergency Contact 4', '+62815-9999-0004', 'on_duty', 'CCTV Control Room', '2021-09-05', 'high', 8.00),
(5, NULL, 'Maya', 'Putri', 'maya.putri@security.com', '+62816-7890-1234', 'SEC005', 'Security Officer', 'Mobile Patrol', 'evening', 'Officer', 4, 'Emergency Contact 5', '+62816-9999-0005', 'on_patrol', 'Building A Perimeter', '2022-02-28', 'standard', 8.00),
(6, NULL, 'Rudi', 'Hartono', 'rudi.hartono@security.com', '+62817-8901-2345', 'SEC006', 'Security Officer', 'Access Control', 'night', 'Officer', 2, 'Emergency Contact 6', '+62817-9999-0006', 'on_duty', 'Main Gate', '2023-01-10', 'basic', 8.00),
(7, NULL, 'Rina', 'Susanti', 'rina.susanti@security.com', '+62818-9012-3456', 'SEC007', 'Security Coordinator', 'Emergency Response', 'rotating', 'Coordinator', 6, 'Emergency Contact 7', '+62818-9999-0007', 'on_duty', 'Emergency Command Center', '2021-11-15', 'high', 8.00),
(8, NULL, 'Dedi', 'Setiawan', 'dedi.setiawan@security.com', '+62819-0123-4567', 'SEC008', 'Security Officer', 'Parking Security', 'day', 'Officer', 1, 'Emergency Contact 8', '+62819-9999-0008', 'off_duty', NULL, '2023-08-01', 'basic', 8.00);

-- Insert CCTV cameras with realistic data
INSERT INTO `cctv_cameras` (`id`, `camera_name`, `location`, `ip_address`, `status`, `recording_status`, `resolution`, `motion_detection`, `night_vision`, `pan_tilt_zoom`, `audio_recording`, `analytics_enabled`, `storage_days`, `uptime_percentage`, `last_maintenance`, `installation_date`, `created_by`) VALUES
(1, 'Main Entrance Camera 1', 'Building A - Main Entrance', '192.168.1.101', 'online', 'recording', '4K', 1, 1, 1, 1, 1, 30, 99.2, '2025-08-01', '2024-01-15', 1),
(2, 'Main Entrance Camera 2', 'Building A - Main Entrance', '192.168.1.102', 'online', 'recording', '4K', 1, 1, 0, 1, 1, 30, 98.8, '2025-08-01', '2024-01-15', 1),
(3, 'Lobby Camera 1', 'Building A - Main Lobby', '192.168.1.103', 'online', 'recording', '1080p', 1, 0, 0, 0, 1, 30, 99.5, '2025-07-28', '2024-02-01', 1),
(4, 'Lobby Camera 2', 'Building A - Reception Area', '192.168.1.104', 'online', 'recording', '1080p', 1, 0, 0, 0, 1, 30, 99.1, '2025-07-28', '2024-02-01', 1),
(5, 'Parking Lot North', 'Parking Area - North Section', '192.168.1.105', 'online', 'recording', '1080p', 1, 1, 0, 0, 1, 15, 97.8, '2025-07-25', '2024-01-20', 1),
(6, 'Parking Lot South', 'Parking Area - South Section', '192.168.1.106', 'online', 'recording', '1080p', 1, 1, 0, 0, 1, 15, 98.2, '2025-07-25', '2024-01-20', 1),
(7, 'Emergency Exit East', 'Building A - East Emergency Exit', '192.168.1.107', 'offline', 'stopped', '720p', 1, 1, 0, 0, 0, 30, 0.0, '2025-06-15', '2024-03-01', 1),
(8, 'Perimeter East', 'Building Perimeter - East Side', '192.168.1.108', 'online', 'recording', '1080p', 1, 1, 1, 0, 1, 30, 99.0, '2025-08-05', '2024-02-15', 1),
(9, 'Perimeter West', 'Building Perimeter - West Side', '192.168.1.109', 'online', 'recording', '1080p', 1, 1, 1, 0, 1, 30, 98.9, '2025-08-05', '2024-02-15', 1),
(10, 'Server Room', 'Building A - Server Room', '192.168.1.110', 'online', 'recording', '1080p', 1, 0, 0, 0, 1, 90, 99.8, '2025-08-10', '2024-01-10', 1);

-- Insert access control points
INSERT INTO `access_control_points` (`id`, `door_name`, `location`, `access_level_required`, `status`, `description`, `daily_access_count`, `failed_attempts_today`, `card_reader_type`, `backup_power`, `emergency_override`, `created_by`) VALUES
(1, 'Main Entrance', 'Building A - Ground Floor', 'employee', 'locked', 'Main building entrance with card reader and facial recognition', 145, 2, 'rfid_facial', 1, 1, 1),
(2, 'Emergency Exit North', 'Building A - North Side', 'employee', 'locked', 'Emergency exit with alarm system and push bar', 8, 0, 'emergency_push', 1, 1, 1),
(3, 'Server Room', 'Building A - Basement Level 1', 'admin', 'locked', 'High security server room with biometric access', 12, 1, 'biometric', 1, 0, 1),
(4, 'Parking Gate Main', 'Parking Lot A - Main Entrance', 'employee', 'unlocked', 'Vehicle access gate with barrier and card reader', 89, 3, 'rfid_vehicle', 1, 1, 1),
(5, 'Security Office', 'Building A - 1st Floor', 'security', 'unlocked', 'Security department office and monitoring center', 28, 0, 'rfid', 1, 1, 1),
(6, 'Executive Floor', 'Building A - 10th Floor', 'admin', 'locked', 'Executive offices with enhanced security', 15, 0, 'rfid_facial', 1, 0, 1),
(7, 'Storage Area', 'Building A - Basement Level 2', 'security', 'locked', 'Equipment and supply storage area', 6, 0, 'rfid', 1, 1, 1),
(8, 'Conference Room VIP', 'Building A - 5th Floor', 'manager', 'locked', 'VIP conference room for sensitive meetings', 8, 0, 'rfid', 0, 0, 1);

-- Insert patrol routes
INSERT INTO `patrol_routes` (`id`, `route_name`, `description`, `checkpoints`, `estimated_duration`, `difficulty_level`, `priority_level`, `weather_dependent`, `equipment_required`, `safety_notes`, `created_by`) VALUES
(1, 'Building Perimeter Check', 'Complete perimeter security check of main building including all external access points', '[\"North Entrance\", \"East Parking Area\", \"South Emergency Exit\", \"West Garden Area\", \"Main Entrance\", \"Loading Dock\"]', 45, 'medium', 'high', 0, '[\"Flashlight\", \"Radio\", \"Access Card\", \"Incident Report Form\"]', 'Check all exterior doors, windows, and lighting. Report any suspicious activity immediately.', 1),
(2, 'Internal Building Security', 'Internal building security check covering all floors and common areas', '[\"Main Lobby\", \"Elevator Banks\", \"Stairwells A-D\", \"Emergency Exits\", \"Restroom Areas\", \"Conference Rooms\"]', 35, 'easy', 'medium', 0, '[\"Master Key\", \"Radio\", \"Flashlight\"]', 'Verify all interior doors are properly secured. Check emergency lighting systems.', 1),
(3, 'Parking Lot Surveillance', 'Comprehensive security check of all parking areas and vehicle access points', '[\"Parking Area A\", \"Parking Area B\", \"Underground Garage\", \"Visitor Parking\", \"Loading Zone\"]', 30, 'easy', 'medium', 1, '[\"Vehicle Inspection Mirror\", \"Radio\", \"Camera\"]', 'Weather dependent route. Check for unauthorized vehicles and suspicious items.', 1),
(4, 'Critical Infrastructure', 'High-priority check of critical systems and restricted areas', '[\"Server Room\", \"Electrical Room\", \"Emergency Generator\", \"Security Command Center\", \"Communication Hub\"]', 40, 'medium', 'critical', 0, '[\"Specialized Access Cards\", \"Gas Detector\", \"Temperature Monitor\", \"Radio\"]', 'Restricted access route. Check environmental systems and security equipment status.', 1),
(5, 'Night Perimeter Patrol', 'Extended nighttime perimeter patrol with enhanced security measures', '[\"North Perimeter\", \"East Perimeter\", \"South Perimeter\", \"West Perimeter\", \"Auxiliary Buildings\", \"Storage Areas\"]', 60, 'hard', 'high', 1, '[\"Night Vision Equipment\", \"Radio\", \"Backup Flashlight\", \"Emergency Beacon\"]', 'Night shift only. Enhanced lighting checks required. Buddy system recommended for isolated areas.', 1);

-- Insert patrol schedules
INSERT INTO `patrol_schedules` (`id`, `route_id`, `officer_id`, `scheduled_start`, `scheduled_end`, `status`, `priority`, `total_checkpoints`, `created_by`) VALUES
(1, 1, 2, '2025-08-14 08:00:00', '2025-08-14 08:45:00', 'scheduled', 'high', 6, 1),
(2, 2, 4, '2025-08-14 09:00:00', '2025-08-14 09:35:00', 'scheduled', 'medium', 6, 1),
(3, 3, 5, '2025-08-14 10:00:00', '2025-08-14 10:30:00', 'in_progress', 'medium', 5, 1),
(4, 4, 7, '2025-08-14 14:00:00', '2025-08-14 14:40:00', 'scheduled', 'critical', 5, 1),
(5, 5, 6, '2025-08-14 22:00:00', '2025-08-14 23:00:00', 'scheduled', 'high', 6, 1),
(6, 1, 3, '2025-08-14 16:00:00', '2025-08-14 16:45:00', 'scheduled', 'high', 6, 1),
(7, 2, 8, '2025-08-14 12:00:00', '2025-08-14 12:35:00', 'completed', 'medium', 6, 1);

-- Insert emergency protocols
INSERT INTO `emergency_protocols` (`id`, `protocol_name`, `emergency_type`, `priority_level`, `description`, `procedures`, `contact_list`, `estimated_response_time`, `required_personnel`, `equipment_needed`, `evacuation_routes`, `external_contacts`, `created_by`) VALUES
(1, 'Fire Emergency Response Protocol', 'fire', 'critical', 'Comprehensive fire emergency response and evacuation protocol', '[\"Immediately activate fire alarm system\", \"Contact fire department (911)\", \"Initiate building evacuation procedures\", \"Deploy security team to assist evacuation\", \"Ensure all emergency exits are accessible\", \"Account for all personnel at assembly points\", \"Coordinate with fire department upon arrival\"]', '[{\"role\": \"Fire Department\", \"number\": \"911\"}, {\"role\": \"Security Chief\", \"number\": \"+62812-3456-7890\"}, {\"role\": \"Building Manager\", \"number\": \"+62813-0000-0001\"}]', 5, 4, '[\"Fire extinguishers\", \"Emergency evacuation chairs\", \"Bullhorns\", \"First aid kits\", \"Emergency lighting\"]', '[{\"route\": \"Primary\", \"exits\": [\"Main Entrance\", \"North Exit\", \"South Exit\"]}, {\"route\": \"Secondary\", \"exits\": [\"Emergency Stairs A\", \"Emergency Stairs B\"]}]', '[{\"agency\": \"Fire Department\", \"contact\": \"911\"}, {\"agency\": \"Hospital\", \"contact\": \"+62215-0000-0001\"}]', 1),
(2, 'Medical Emergency Response', 'medical', 'high', 'Medical emergency response protocol for various medical situations', '[\"Assess the situation and ensure scene safety\", \"Call emergency medical services (911)\", \"Provide first aid if properly trained\", \"Clear pathways for emergency responders\", \"Isolate the area if necessary\", \"Document all actions taken\", \"Coordinate with medical personnel\"]', '[{\"role\": \"Emergency Medical Services\", \"number\": \"911\"}, {\"role\": \"Security Chief\", \"number\": \"+62812-3456-7890\"}, {\"role\": \"First Aid Coordinator\", \"number\": \"+62814-0000-0002\"}]', 8, 2, '[\"First aid kit\", \"AED device\", \"Oxygen tank\", \"Stretcher\", \"Emergency blankets\"]', '[]', '[{\"agency\": \"Emergency Medical Services\", \"contact\": \"911\"}, {\"agency\": \"Poison Control\", \"contact\": \"+62215-0000-0002\"}]', 1),
(3, 'Security Lockdown Protocol', 'security', 'critical', 'Security threat lockdown protocol for hostile situations', '[\"Secure all building entrances immediately\", \"Contact law enforcement (911)\", \"Initiate lockdown announcement\", \"Account for all personnel in secure areas\", \"Monitor security cameras continuously\", \"Coordinate with law enforcement\", \"Maintain communication with security team\"]', '[{\"role\": \"Police Department\", \"number\": \"911\"}, {\"role\": \"Security Chief\", \"number\": \"+62812-3456-7890\"}, {\"role\": \"Crisis Management Team\", \"number\": \"+62815-0000-0003\"}]', 3, 6, '[\"Access control system\", \"Security cameras\", \"Two-way radios\", \"Emergency communication system\", \"Barricade materials\"]', '[]', '[{\"agency\": \"Police Department\", \"contact\": \"911\"}, {\"agency\": \"SWAT Team\", \"contact\": \"+62215-0000-0003\"}]', 1),
(4, 'Natural Disaster Response', 'natural_disaster', 'high', 'Response protocol for earthquakes, floods, and severe weather', '[\"Assess immediate danger level\", \"Activate emergency alert system\", \"Implement appropriate shelter procedures\", \"Monitor weather/seismic conditions\", \"Coordinate with emergency services\", \"Document damage and casualties\", \"Initiate recovery procedures when safe\"]', '[{\"role\": \"Emergency Management\", \"number\": \"911\"}, {\"role\": \"Weather Service\", \"number\": \"+62215-0000-0004\"}, {\"role\": \"Disaster Relief\", \"number\": \"+62816-0000-0004\"}]', 10, 3, '[\"Emergency shelter supplies\", \"Weather radio\", \"Emergency power\", \"Water purification tablets\", \"Emergency food supplies\"]', '[{\"route\": \"Shelter in Place\", \"locations\": [\"Interior Rooms\", \"Basement Areas\"]}, {\"route\": \"Evacuation\", \"exits\": [\"All Emergency Exits\"]}]', '[{\"agency\": \"National Weather Service\", \"contact\": \"+62215-0000-0004\"}, {\"agency\": \"Red Cross\", \"contact\": \"+62217-0000-0001\"}]', 1);

-- Insert dashboard statistics
INSERT INTO `dashboard_stats` (`id`, `stat_type`, `category`, `title`, `value`, `previous_value`, `subtitle`, `progress`, `increase_percentage`, `trend`, `icon_name`, `color`, `date_recorded`, `hour_recorded`, `is_current`) VALUES
(1, 'cameras', 'cctv', 'Active Cameras', '9/10', '9/10', 'Real-time monitoring', 90.00, '0%', 'stable', 'videocam', '#2196F3', '2025-08-14', 14, 1),
(2, 'alerts', 'security', 'Active Alerts', '2', '3', 'Requires attention', 50.00, '-33%', 'down', 'warning', '#FF5722', '2025-08-14', 14, 1),
(3, 'personnel', 'team', 'Security Personnel', '6/8', '5/8', 'Currently on duty', 75.00, '+20%', 'up', 'shield', '#9C27B0', '2025-08-14', 14, 1),
(4, 'system_health', 'system', 'System Health', '95%', '92%', 'All systems operational', 95.00, '+3%', 'up', 'monitor_heart', '#4CAF50', '2025-08-14', 14, 1),
(5, 'access_points', 'access', 'Access Points', '7/8', '8/8', 'Points operational', 87.50, '-12%', 'down', 'lock', '#FF9800', '2025-08-14', 14, 1),
(6, 'patrols', 'patrol', 'Active Patrols', '2', '1', 'Currently in progress', 100.00, '+100%', 'up', 'location_on', '#607D8B', '2025-08-14', 14, 1);

-- Insert sample notifications
INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `category`, `priority`, `action_required`, `action_url`, `action_label`) VALUES
(1, 1, 'Camera Offline Alert', 'Emergency Exit East camera has gone offline. Maintenance required.', 'warning', 'system', 'high', 1, '/cctv', 'Check Camera'),
(2, 1, 'Patrol Completed', 'Building Perimeter Check completed successfully by Officer Dedi Setiawan.', 'success', 'patrol', 'low', 0, NULL, NULL),
(3, 2, 'Access Denied', 'Unauthorized access attempt detected at Server Room. Investigation required.', 'error', 'security', 'high', 1, '/access-control', 'Review Logs'),
(4, 1, 'System Maintenance', 'Scheduled system maintenance will begin tonight at 2:00 AM.', 'info', 'system', 'medium', 0, NULL, NULL),
(5, 3, 'Emergency Drill', 'Monthly fire drill scheduled for tomorrow at 10:00 AM.', 'info', 'emergency', 'medium', 1, '/emergency-system', 'View Details');

-- Insert sample access logs
INSERT INTO `access_logs` (`id`, `access_point_id`, `user_id`, `security_member_id`, `card_number`, `employee_id`, `access_granted`, `reason`, `access_time`) VALUES
(1, 1, 1, 1, 'CARD-001', 'SEC001', 1, 'Valid access card', '2025-08-14 08:30:00'),
(2, 1, 2, NULL, 'CARD-002', 'ADM001', 1, 'Valid access card', '2025-08-14 08:45:00'),
(3, 3, NULL, NULL, 'CARD-999', 'UNK001', 0, 'Invalid access level', '2025-08-14 09:15:00'),
(4, 5, NULL, 4, 'CARD-004', 'SEC004', 1, 'Valid security access', '2025-08-14 09:30:00'),
(5, 1, 3, NULL, 'CARD-003', 'MGR001', 1, 'Valid access card', '2025-08-14 10:00:00'),
(6, 4, NULL, NULL, 'VEHICLE-001', 'EMP001', 1, 'Valid vehicle tag', '2025-08-14 10:15:00');

-- Insert sample incident reports
INSERT INTO `incident_reports` (`id`, `incident_number`, `title`, `description`, `incident_type`, `severity`, `status`, `location`, `building`, `floor`, `incident_date`, `people_involved`, `reported_by`, `assigned_to`) VALUES
(1, 'INC-2025-001', 'Suspicious Activity Near Parking Lot', 'Unidentified individual observed loitering near employee vehicles in parking area A.', 'suspicious_activity', 'medium', 'in_progress', 'Parking Area A - North Section', 'Building A', 'Ground', '2025-08-14 07:30:00', '[{\"name\": \"Unknown Individual\", \"description\": \"Male, approximately 30 years old, wearing dark clothing\"}]', 1, 2),
(2, 'INC-2025-002', 'Access Card Cloning Attempt', 'Possible attempt to clone access card detected at main entrance. Security investigation ongoing.', 'security_breach', 'high', 'open', 'Main Entrance', 'Building A', 'Ground', '2025-08-14 06:15:00', '[{\"name\": \"John Doe\", \"role\": \"Visitor\", \"id\": \"VIS-001\"}]', 2, 7);

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
