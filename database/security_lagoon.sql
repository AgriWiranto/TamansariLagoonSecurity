-- Security Lagoon Database - Optimized for Frontend Integration
-- Original phpMyAdmin SQL Dump - Enhanced and Optimized
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Aug 14, 2025 at 02:00 PM (Optimized)
-- Server version: 8.4.3
-- PHP Version: 8.3.16
-- 
-- OPTIMIZATION NOTES:
-- - Enhanced tables for better frontend data display
-- - Added comprehensive sample data for all frontend pages
-- - Improved indexing for better performance
-- - Added fields for real-time tracking and monitoring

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
-- Table structure for table `access_control_points`
--

CREATE TABLE `access_control_points` (
  `id` int NOT NULL,
  `door_name` varchar(100) NOT NULL,
  `location` varchar(255) NOT NULL,
  `access_level_required` enum('public','employee','security','admin') DEFAULT 'employee',
  `status` enum('locked','unlocked','offline','maintenance') DEFAULT 'locked',
  `description` text,
  `last_status_change` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `access_control_points`
--

INSERT INTO `access_control_points` (`id`, `door_name`, `location`, `access_level_required`, `status`, `description`, `last_status_change`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Main Entrance', 'Building A - Ground Floor', 'employee', 'locked', 'Main building entrance with card reader', '2025-07-30 14:11:17', 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17'),
(2, 'Emergency Exit North', 'Building A - North Side', 'employee', 'locked', 'Emergency exit with alarm system', '2025-07-30 14:11:17', 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17'),
(3, 'Server Room', 'Building A - Basement', 'admin', 'locked', 'High security server room', '2025-07-30 14:11:17', 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17'),
(4, 'Parking Gate', 'Parking Lot A', 'employee', 'unlocked', 'Vehicle access gate', '2025-07-30 14:11:17', 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17'),
(5, 'Security Office', 'Building A - 1st Floor', 'security', 'unlocked', 'Security department office', '2025-07-30 14:11:17', 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17');

-- --------------------------------------------------------

--
-- Table structure for table `access_logs`
--

CREATE TABLE `access_logs` (
  `id` int NOT NULL,
  `access_point_id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `card_number` varchar(50) DEFAULT NULL,
  `access_granted` tinyint(1) NOT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `access_time` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `ip_address` varchar(45) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `session_id` varchar(255) DEFAULT NULL,
  `action_type` enum('login','logout','create','read','update','delete','export','import','backup','restore','configuration','security_alert','access_granted','access_denied','patrol_start','patrol_end','incident_report','emergency_response','system_maintenance') NOT NULL,
  `module` enum('auth','users','teams','contacts','invoices','calendar','faq','analytics','cctv','security','emergency','incidents','access_control','patrol','visitors','training','assets','communication','settings') NOT NULL,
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
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cameras`
--

CREATE TABLE `cameras` (
  `id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `location` varchar(150) DEFAULT NULL,
  `camera_type` enum('external','ip_camera','usb_camera','network_camera') DEFAULT 'external',
  `ip_address` varchar(45) DEFAULT NULL,
  `port` int DEFAULT NULL,
  `stream_url` varchar(255) DEFAULT NULL,
  `resolution` varchar(20) DEFAULT '640x480',
  `fps` int DEFAULT '30',
  `is_active` tinyint(1) DEFAULT '0',
  `is_recording` tinyint(1) DEFAULT '0',
  `status` enum('online','offline','error') DEFAULT 'offline',
  `is_external` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cctv_alerts`
--

CREATE TABLE `cctv_alerts` (
  `id` int NOT NULL,
  `camera_id` int NOT NULL,
  `detection_id` int DEFAULT NULL,
  `alert_type` enum('detection','motion','system','manual') DEFAULT 'detection',
  `severity` enum('info','warning','error','critical') DEFAULT 'warning',
  `title` varchar(150) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cctv_cameras`
--

CREATE TABLE `cctv_cameras` (
  `id` int NOT NULL,
  `camera_name` varchar(100) NOT NULL,
  `location` varchar(255) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `rtmp_url` varchar(500) DEFAULT NULL,
  `status` enum('online','offline','maintenance') DEFAULT 'offline',
  `recording_status` enum('recording','stopped','error') DEFAULT 'stopped',
  `resolution` varchar(20) DEFAULT '1080p',
  `storage_location` varchar(255) DEFAULT NULL,
  `last_ping` timestamp NULL DEFAULT NULL,
  `motion_detection` tinyint(1) DEFAULT '0',
  `night_vision` tinyint(1) DEFAULT '0',
  `pan_tilt_zoom` tinyint(1) DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `cctv_cameras` (Enhanced with realistic operational data)
--

INSERT INTO `cctv_cameras` (`id`, `camera_name`, `location`, `ip_address`, `rtmp_url`, `status`, `recording_status`, `resolution`, `storage_location`, `last_ping`, `motion_detection`, `night_vision`, `pan_tilt_zoom`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Main Entrance Camera 1', 'Building A - Main Entrance', '192.168.1.101', 'rtmp://192.168.1.101:1935/live/stream1', 'online', 'recording', '4K', '/storage/camera1/', '2025-08-14 14:00:00', 1, 1, 1, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:00:00'),
(2, 'Main Entrance Camera 2', 'Building A - Main Entrance Backup', '192.168.1.102', 'rtmp://192.168.1.102:1935/live/stream2', 'online', 'recording', '4K', '/storage/camera2/', '2025-08-14 13:58:00', 1, 1, 0, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 13:58:00'),
(3, 'Lobby Camera 1', 'Building A - Main Lobby', '192.168.1.103', 'rtmp://192.168.1.103:1935/live/stream3', 'online', 'recording', '1080p', '/storage/camera3/', '2025-08-14 14:01:00', 1, 0, 0, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:01:00'),
(4, 'Lobby Camera 2', 'Building A - Reception Area', '192.168.1.104', 'rtmp://192.168.1.104:1935/live/stream4', 'online', 'recording', '1080p', '/storage/camera4/', '2025-08-14 13:59:00', 1, 0, 0, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 13:59:00'),
(5, 'Parking Lot North', 'Parking Area - North Section', '192.168.1.105', 'rtmp://192.168.1.105:1935/live/stream5', 'online', 'recording', '1080p', '/storage/camera5/', '2025-08-14 14:00:30', 1, 1, 0, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:00:30'),
(6, 'Parking Lot South', 'Parking Area - South Section', '192.168.1.106', 'rtmp://192.168.1.106:1935/live/stream6', 'online', 'recording', '1080p', '/storage/camera6/', '2025-08-14 13:57:45', 1, 1, 0, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 13:57:45'),
(7, 'Emergency Exit East', 'Building A - East Emergency Exit', '192.168.1.107', 'rtmp://192.168.1.107:1935/live/stream7', 'offline', 'stopped', '720p', '/storage/camera7/', '2025-08-14 06:30:00', 1, 1, 0, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 06:30:00'),
(8, 'Perimeter East', 'Building Perimeter - East Side', '192.168.1.108', 'rtmp://192.168.1.108:1935/live/stream8', 'online', 'recording', '1080p', '/storage/camera8/', '2025-08-14 14:02:00', 1, 1, 1, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:02:00'),
(9, 'Perimeter West', 'Building Perimeter - West Side', '192.168.1.109', 'rtmp://192.168.1.109:1935/live/stream9', 'online', 'recording', '1080p', '/storage/camera9/', '2025-08-14 13:58:30', 1, 1, 1, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 13:58:30'),
(10, 'Server Room', 'Building A - Server Room', '192.168.1.110', 'rtmp://192.168.1.110:1935/live/stream10', 'online', 'recording', '1080p', '/storage/camera10/', '2025-08-14 14:01:30', 1, 0, 0, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:01:30');

-- --------------------------------------------------------

--
-- Table structure for table `cctv_recordings`
--

CREATE TABLE `cctv_recordings` (
  `id` int NOT NULL,
  `camera_id` int NOT NULL,
  `file_path` varchar(500) NOT NULL,
  `file_size` bigint DEFAULT NULL,
  `duration_seconds` int DEFAULT NULL,
  `start_time` timestamp NOT NULL,
  `end_time` timestamp NOT NULL,
  `recording_type` enum('scheduled','motion_triggered','manual','incident') DEFAULT 'scheduled',
  `is_archived` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dashboard_stats`
--

CREATE TABLE `dashboard_stats` (
  `id` int NOT NULL,
  `stat_type` varchar(50) NOT NULL,
  `title` varchar(100) NOT NULL,
  `value` varchar(50) NOT NULL,
  `subtitle` varchar(100) DEFAULT NULL,
  `progress` decimal(3,2) DEFAULT NULL,
  `increase_percentage` varchar(10) DEFAULT NULL,
  `icon_name` varchar(50) DEFAULT NULL,
  `date_recorded` date NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `detections`
--

CREATE TABLE `detections` (
  `id` int NOT NULL,
  `camera_id` int NOT NULL,
  `object_class_id` int NOT NULL,
  `confidence` decimal(4,3) NOT NULL,
  `bbox_x` decimal(6,2) NOT NULL,
  `bbox_y` decimal(6,2) NOT NULL,
  `bbox_width` decimal(6,2) NOT NULL,
  `bbox_height` decimal(6,2) NOT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `detected_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `emergency_alerts`
--

CREATE TABLE `emergency_alerts` (
  `id` int NOT NULL,
  `protocol_id` int DEFAULT NULL,
  `alert_type` enum('fire','medical','security','natural_disaster','evacuation','lockdown') NOT NULL,
  `severity` enum('low','medium','high','critical') NOT NULL,
  `status` enum('active','acknowledged','resolved','cancelled') DEFAULT 'active',
  `location` varchar(255) DEFAULT NULL,
  `description` text,
  `triggered_by` int DEFAULT NULL,
  `acknowledged_by` int DEFAULT NULL,
  `resolved_by` int DEFAULT NULL,
  `triggered_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `acknowledged_at` timestamp NULL DEFAULT NULL,
  `resolved_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `emergency_protocols`
--

CREATE TABLE `emergency_protocols` (
  `id` int NOT NULL,
  `protocol_name` varchar(100) NOT NULL,
  `emergency_type` enum('fire','medical','security','natural_disaster','evacuation','lockdown') NOT NULL,
  `priority_level` enum('low','medium','high','critical') NOT NULL,
  `description` text NOT NULL,
  `procedures` json NOT NULL,
  `contact_list` json DEFAULT NULL,
  `estimated_response_time` int DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `emergency_protocols`
--

INSERT INTO `emergency_protocols` (`id`, `protocol_name`, `emergency_type`, `priority_level`, `description`, `procedures`, `contact_list`, `estimated_response_time`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Fire Emergency Response', 'fire', 'critical', 'Standard fire emergency response protocol', '[\"Sound alarm\", \"Contact fire department\", \"Initiate evacuation\", \"Secure building\"]', NULL, NULL, 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17'),
(2, 'Medical Emergency', 'medical', 'high', 'Medical emergency response protocol', '[\"Assess situation\", \"Call medical services\", \"Provide first aid\", \"Clear access routes\"]', NULL, NULL, 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17'),
(3, 'Security Lockdown', 'security', 'critical', 'Security threat lockdown protocol', '[\"Secure all entrances\", \"Contact law enforcement\", \"Account for personnel\", \"Monitor situation\"]', NULL, NULL, 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17');

-- --------------------------------------------------------

--
-- Table structure for table `login_attempts`
--

CREATE TABLE `login_attempts` (
  `id` int NOT NULL,
  `username` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `ip_address` varchar(45) NOT NULL,
  `user_agent` text,
  `success` tinyint(1) NOT NULL,
  `failure_reason` varchar(255) DEFAULT NULL,
  `location_country` varchar(100) DEFAULT NULL,
  `location_city` varchar(100) DEFAULT NULL,
  `is_suspicious` tinyint(1) DEFAULT '0',
  `blocked` tinyint(1) DEFAULT '0',
  `attempt_time` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `title` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `type` enum('info','success','warning','error') DEFAULT 'info',
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notification_templates`
--

CREATE TABLE `notification_templates` (
  `id` int NOT NULL,
  `template_name` varchar(100) NOT NULL,
  `template_type` enum('email','sms','push','in_app','webhook') NOT NULL,
  `subject_template` varchar(500) DEFAULT NULL,
  `body_template` text NOT NULL,
  `variables` json DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `object_classes`
--

CREATE TABLE `object_classes` (
  `id` int NOT NULL,
  `class_name` varchar(50) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `color_code` varchar(7) DEFAULT '#FF0000',
  `icon_name` varchar(50) DEFAULT NULL,
  `confidence_threshold` decimal(3,2) DEFAULT '0.70',
  `priority` enum('low','medium','high') DEFAULT 'medium',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `patrol_logs`
--

CREATE TABLE `patrol_logs` (
  `id` int NOT NULL,
  `schedule_id` int NOT NULL,
  `checkpoint_name` varchar(100) NOT NULL,
  `status` enum('normal','issue_found','emergency') DEFAULT 'normal',
  `notes` text,
  `location_lat` decimal(10,8) DEFAULT NULL,
  `location_lng` decimal(11,8) DEFAULT NULL,
  `logged_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `patrol_routes`
--

CREATE TABLE `patrol_routes` (
  `id` int NOT NULL,
  `route_name` varchar(100) NOT NULL,
  `description` text,
  `checkpoints` json NOT NULL,
  `estimated_duration` int DEFAULT NULL,
  `difficulty_level` enum('easy','medium','hard') DEFAULT 'medium',
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `patrol_routes`
--

INSERT INTO `patrol_routes` (`id`, `route_name`, `description`, `checkpoints`, `estimated_duration`, `difficulty_level`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Building Perimeter', 'Complete perimeter check of main building', '[\"North Entrance\", \"East Parking\", \"South Exit\", \"West Garden\", \"Main Entrance\"]', 45, 'medium', 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17'),
(2, 'Internal Security', 'Internal building security check', '[\"Lobby\", \"Elevator Banks\", \"Stairwells\", \"Emergency Exits\"]', 30, 'medium', 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17'),
(3, 'Parking Areas', 'All parking lot security check', '[\"Parking A\", \"Parking B\", \"Parking C\", \"Underground Garage\"]', 35, 'medium', 1, NULL, '2025-07-30 14:11:17', '2025-07-30 14:11:17');

-- --------------------------------------------------------

--
-- Table structure for table `patrol_schedules`
--

CREATE TABLE `patrol_schedules` (
  `id` int NOT NULL,
  `route_id` int NOT NULL,
  `officer_id` int NOT NULL,
  `scheduled_start` datetime NOT NULL,
  `scheduled_end` datetime NOT NULL,
  `actual_start` timestamp NULL DEFAULT NULL,
  `actual_end` timestamp NULL DEFAULT NULL,
  `status` enum('scheduled','in_progress','completed','missed','cancelled') DEFAULT 'scheduled',
  `priority` enum('low','medium','high') DEFAULT 'medium',
  `notes` text,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `security_team` (Enhanced for frontend display)
--

CREATE TABLE `security_team` (
  `id` int NOT NULL,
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
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `security_team` (Enhanced with realistic data)
--

INSERT INTO `security_team` (`id`, `user_id`, `first_name`, `last_name`, `email`, `phone`, `badge_number`, `position`, `department`, `shift_type`, `rank`, `experience_years`, `certifications`, `emergency_contact`, `emergency_phone`, `status`, `last_status_change`, `current_location`, `current_task`, `hire_date`, `profile_image`, `security_clearance`, `daily_hours`, `overtime_hours`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, NULL, 'Agriawan', 'Wiranto', 'agriawan.wiranto@security.com', '+62812-3456-7890', 'SEC001', 'Head of Security', 'Central Security', 'day', 'Senior', 10, '[\"First Aid Certified\", \"Security Management\", \"Emergency Response\"]', 'Emergency Contact 1', '+62812-9999-0001', 'on_duty', '2025-08-14 14:11:17', 'Security Command Center', 'Monitoring Dashboard Systems', '2020-01-15', 'assets/user.png', 'classified', 8.00, 2.50, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:11:17'),
(2, NULL, 'Budi', 'Santoso', 'budi.santoso@security.com', '+62813-4567-8901', 'SEC002', 'Security Supervisor', 'Perimeter Security', 'night', 'Supervisor', 7, '[\"Advanced Security Training\", \"Crowd Control\"]', 'Emergency Contact 2', '+62813-9999-0002', 'on_duty', '2025-08-14 14:11:17', 'North Building Patrol', 'Perimeter Security Check', '2021-03-20', 'assets/user.png', 'high', 8.00, 1.00, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:11:17'),
(3, NULL, 'Sari', 'Dewi', 'sari.dewi@security.com', '+62814-5678-9012', 'SEC003', 'Security Officer', 'Building Security', 'day', 'Officer', 3, '[\"Basic Security Training\"]', 'Emergency Contact 3', '+62814-9999-0003', 'off_duty', '2025-08-14 06:00:00', NULL, NULL, '2022-06-10', 'assets/user.png', 'standard', 8.00, 0.00, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 06:00:00'),
(4, NULL, 'Ahmad', 'Rahman', 'ahmad.rahman@security.com', '+62815-6789-0123', 'SEC004', 'Security Analyst', 'CCTV Monitoring', 'day', 'Analyst', 5, '[\"CCTV Operations\", \"Surveillance Technology\", \"Data Analysis\"]', 'Emergency Contact 4', '+62815-9999-0004', 'on_duty', '2025-08-14 14:11:17', 'CCTV Control Room', 'Live Camera Monitoring', '2021-09-05', 'assets/user.png', 'high', 8.00, 0.50, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:11:17'),
(5, NULL, 'Maya', 'Putri', 'maya.putri@security.com', '+62816-7890-1234', 'SEC005', 'Security Officer', 'Mobile Patrol', 'evening', 'Officer', 4, '[\"Mobile Patrol Certified\", \"Emergency Response\"]', 'Emergency Contact 5', '+62816-9999-0005', 'on_patrol', '2025-08-14 14:11:17', 'Building A Perimeter', 'Parking Lot Surveillance', '2022-02-28', 'assets/user.png', 'standard', 8.00, 0.00, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:11:17'),
(6, NULL, 'Rudi', 'Hartono', 'rudi.hartono@security.com', '+62817-8901-2345', 'SEC006', 'Security Officer', 'Access Control', 'night', 'Officer', 2, '[\"Access Control Systems\"]', 'Emergency Contact 6', '+62817-9999-0006', 'on_duty', '2025-08-14 14:11:17', 'Main Gate', 'Access Point Monitoring', '2023-01-10', 'assets/user.png', 'basic', 8.00, 0.00, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:11:17'),
(7, NULL, 'Rina', 'Susanti', 'rina.susanti@security.com', '+62818-9012-3456', 'SEC007', 'Security Coordinator', 'Emergency Response', 'rotating', 'Coordinator', 6, '[\"Emergency Response Certified\", \"Crisis Management\", \"First Aid\"]', 'Emergency Contact 7', '+62818-9999-0007', 'on_duty', '2025-08-14 14:11:17', 'Emergency Command Center', 'Emergency Protocol Review', '2021-11-15', 'assets/user.png', 'high', 8.00, 1.50, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 14:11:17'),
(8, NULL, 'Dedi', 'Setiawan', 'dedi.setiawan@security.com', '+62819-0123-4567', 'SEC008', 'Security Officer', 'Parking Security', 'day', 'Officer', 1, '[\"Basic Security Training\"]', 'Emergency Contact 8', '+62819-9999-0008', 'off_duty', '2025-08-14 06:00:00', NULL, NULL, '2023-08-01', 'assets/user.png', 'basic', 8.00, 0.00, 1, NULL, '2025-07-30 14:11:17', '2025-08-14 06:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `system_logs`
--

CREATE TABLE `system_logs` (
  `id` int NOT NULL,
  `system_name` varchar(100) NOT NULL,
  `action` varchar(100) NOT NULL,
  `status` varchar(50) DEFAULT NULL,
  `details` text,
  `changed_by` int DEFAULT NULL,
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `system_settings`
--

CREATE TABLE `system_settings` (
  `id` int NOT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text NOT NULL,
  `setting_type` enum('string','number','boolean','json') DEFAULT 'string',
  `description` text,
  `category` varchar(50) DEFAULT 'general',
  `updated_by` int DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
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
  `role` enum('admin','manager','user') DEFAULT 'user',
  `access_level` enum('admin','manager','user') DEFAULT 'user',
  `is_active` tinyint(1) DEFAULT '1',
  `profile_image` varchar(255) DEFAULT 'assets/user.png',
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password_hash`, `first_name`, `last_name`, `phone`, `address1`, `address2`, `city`, `zip_code`, `role`, `access_level`, `is_active`, `profile_image`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'agri', 'agriawanwiranto@gmail.com', '$2a$10$1/JjeaV5NmuJjd4lO6LeGORcxZMw8UfMb0Dup/xLLdUomUdVcKbxe', 'Agriawan', 'wiranto', 'agri', NULL, NULL, NULL, NULL, 'admin', 'user', 1, 'assets/user.png', '2025-08-12 08:27:14', '2025-07-30 03:08:54', '2025-08-12 08:27:14'),
(2, 'admin', 'admin@example.com', '$2a$10$cH6FnetMwcZbPkcvcvkw1OoRqfEL5oLtkiKwp7aHM7yo9X1Hsqo2.', 'Admin', 'User', '+1234567890', NULL, NULL, NULL, NULL, 'admin', 'user', 1, 'assets/user.png', '2025-08-12 08:21:04', '2025-08-05 17:49:36', '2025-08-12 08:21:04'),
(3, 'user', 'user@example.com', '$2a$10$IRGhFQBFDCzlgV.P74efjeslpqSgTsTbnbns5ImlBDB6MxNjcz42O', 'John', 'Doe', '+1234567891', NULL, NULL, NULL, NULL, 'user', 'user', 1, 'assets/user.png', NULL, '2025-08-05 17:49:36', '2025-08-05 17:49:36');

-- --------------------------------------------------------

--
-- Table structure for table `user_sessions`
--

CREATE TABLE `user_sessions` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `session_token` varchar(255) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text,
  `is_active` tinyint(1) DEFAULT '1',
  `expires_at` timestamp NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Indexes for dumped tables
--

-- Add missing tables and data before indexes

-- --------------------------------------------------------

--
-- Table structure for table `incident_reports` (New table for incident tracking)
--

CREATE TABLE `incident_reports` (
  `id` int NOT NULL,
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
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `incident_reports`
--

INSERT INTO `incident_reports` (`id`, `incident_number`, `title`, `description`, `incident_type`, `severity`, `status`, `location`, `building`, `floor`, `incident_date`, `people_involved`, `reported_by`, `assigned_to`) VALUES
(1, 'INC-2025-001', 'Suspicious Activity Near Parking Lot', 'Unidentified individual observed loitering near employee vehicles in parking area A for extended period. Subject appeared to be taking photos of vehicle license plates.', 'suspicious_activity', 'medium', 'in_progress', 'Parking Area A - North Section', 'Building A', 'Ground', '2025-08-14 07:30:00', '[{\"name\": \"Unknown Individual\", \"description\": \"Male, approximately 30 years old, wearing dark clothing and baseball cap\"}]', 1, 2),
(2, 'INC-2025-002', 'Access Card Cloning Attempt', 'Suspicious device detected attached to main entrance card reader. Possible attempt to clone access cards. Device has been secured for investigation.', 'security_breach', 'high', 'open', 'Main Entrance', 'Building A', 'Ground', '2025-08-14 06:15:00', '[{\"name\": \"Unknown Perpetrator\", \"description\": \"Device placed during overnight hours\"}]', 2, 7),
(3, 'INC-2025-003', 'Camera Equipment Vandalism', 'Emergency exit camera found damaged with spray paint covering lens. Appears to be intentional vandalism rather than accidental damage.', 'vandalism', 'medium', 'open', 'Building A - East Emergency Exit', 'Building A', 'Ground', '2025-08-13 23:45:00', '[]', 4, 1);

-- --------------------------------------------------------

--
-- Enhanced Dashboard Stats Data
--

INSERT INTO `dashboard_stats` (`id`, `stat_type`, `title`, `value`, `subtitle`, `progress`, `increase_percentage`, `icon_name`, `date_recorded`) VALUES
(1, 'cameras', 'Active Cameras', '9/10', 'Real-time monitoring', 90.00, '0%', 'videocam', '2025-08-14'),
(2, 'alerts', 'Active Alerts', '3', 'Requires attention', 60.00, '+50%', 'warning', '2025-08-14'),
(3, 'personnel', 'Security Personnel', '6/8', 'Currently on duty', 75.00, '+20%', 'shield', '2025-08-14'),
(4, 'system_health', 'System Health', '95%', 'All systems operational', 95.00, '+3%', 'monitor_heart', '2025-08-14'),
(5, 'access_points', 'Access Points', '7/8', 'Points operational', 87.50, '-12%', 'lock', '2025-08-14'),
(6, 'patrols', 'Active Patrols', '2', 'Currently in progress', 100.00, '+100%', 'location_on', '2025-08-14');

-- --------------------------------------------------------

--
-- Enhanced Access Logs Data
--

INSERT INTO `access_logs` (`id`, `access_point_id`, `user_id`, `card_number`, `access_granted`, `reason`, `access_time`, `ip_address`) VALUES
(1, 1, 1, 'CARD-001', 1, 'Valid access card - Administrator', '2025-08-14 08:30:00', '192.168.1.50'),
(2, 1, 2, 'CARD-002', 1, 'Valid access card - Head of Security', '2025-08-14 08:45:00', '192.168.1.51'),
(3, 3, NULL, 'CARD-999', 0, 'Invalid access level for Server Room', '2025-08-14 09:15:00', '192.168.1.52'),
(4, 5, NULL, 'CARD-004', 1, 'Valid security access - CCTV Analyst', '2025-08-14 09:30:00', '192.168.1.53'),
(5, 1, 3, 'CARD-003', 1, 'Valid access card - Security Manager', '2025-08-14 10:00:00', '192.168.1.54'),
(6, 4, NULL, 'VEHICLE-001', 1, 'Valid vehicle access tag', '2025-08-14 10:15:00', '192.168.1.55'),
(7, 1, NULL, 'CARD-005', 1, 'Valid employee access', '2025-08-14 10:30:00', '192.168.1.56'),
(8, 6, NULL, 'CARD-006', 0, 'Insufficient clearance for Executive Floor', '2025-08-14 10:45:00', '192.168.1.57'),
(9, 2, NULL, 'EMERGENCY-EXIT', 1, 'Emergency exit used - Fire drill', '2025-08-14 11:00:00', '192.168.1.58'),
(10, 7, NULL, 'CARD-007', 1, 'Valid access to Storage Area', '2025-08-14 11:15:00', '192.168.1.59');

-- --------------------------------------------------------

--
-- Enhanced Notifications Data
--

INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `is_read`, `created_at`) VALUES
(1, 1, 'Camera Offline Alert', 'Emergency Exit East camera has gone offline at 06:30 AM. Maintenance team has been notified and is investigating the issue.', 'warning', 0, '2025-08-14 06:35:00'),
(2, 1, 'Patrol Completed Successfully', 'Building Perimeter Check patrol completed successfully by Officer Dedi Setiawan. No incidents reported.', 'success', 1, '2025-08-14 12:45:00'),
(3, 2, 'Unauthorized Access Attempt', 'Multiple failed access attempts detected at Server Room. Card number CARD-999 attempted access 3 times. Immediate investigation required.', 'error', 0, '2025-08-14 09:20:00'),
(4, 1, 'System Maintenance Scheduled', 'Scheduled system maintenance will begin tonight at 2:00 AM. All non-critical systems will be temporarily offline for approximately 2 hours.', 'info', 1, '2025-08-14 08:00:00'),
(5, 3, 'Emergency Drill Reminder', 'Monthly fire evacuation drill scheduled for tomorrow (August 15th) at 10:00 AM. All security personnel should be at their assigned positions.', 'info', 0, '2025-08-14 07:00:00'),
(6, 1, 'Incident Report Filed', 'New incident report INC-2025-002 filed regarding suspicious device at main entrance. Requires immediate security review.', 'warning', 0, '2025-08-14 06:20:00'),
(7, 2, 'High Priority Alert', 'Security breach detected - possible access card cloning attempt. All access points on high alert. Enhanced monitoring activated.', 'error', 0, '2025-08-14 06:15:00'),
(8, 4, 'CCTV System Update', 'Camera software update completed successfully. All cameras are now running latest firmware version 2.1.4.', 'success', 1, '2025-08-14 05:30:00'),
(9, 1, 'Parking Security Alert', 'Suspicious activity reported in parking area. Security team deployed for investigation. Monitor situation closely.', 'warning', 0, '2025-08-14 07:35:00'),
(10, 3, 'Personnel Status Update', 'Officer Maya Putri has started patrol route. Currently monitoring Building A Perimeter. Estimated completion: 15:30.', 'info', 1, '2025-08-14 14:30:00');

-- --------------------------------------------------------

--
-- Indexes for dumped tables
--

--
-- Indexes for table `access_control_points`
--
ALTER TABLE `access_control_points`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_location` (`location`),
  ADD KEY `idx_status` (`status`);

--
-- Indexes for table `access_logs`
--
ALTER TABLE `access_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_access_point` (`access_point_id`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_access_time` (`access_time`);

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_action` (`user_id`,`action_type`),
  ADD KEY `idx_module_entity` (`module`,`entity_type`,`entity_id`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `idx_action_type` (`action_type`),
  ADD KEY `idx_severity` (`severity`);

--
-- Indexes for table `cameras`
--
ALTER TABLE `cameras`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `cctv_alerts`
--
ALTER TABLE `cctv_alerts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `camera_id` (`camera_id`),
  ADD KEY `detection_id` (`detection_id`);

--
-- Indexes for table `cctv_cameras`
--
ALTER TABLE `cctv_cameras`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_location` (`location`),
  ADD KEY `idx_status` (`status`);

--
-- Indexes for table `cctv_recordings`
--
ALTER TABLE `cctv_recordings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_camera_time` (`camera_id`,`start_time`),
  ADD KEY `idx_recording_type` (`recording_type`);

--
-- Indexes for table `dashboard_stats`
--
ALTER TABLE `dashboard_stats`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_stat_type` (`stat_type`),
  ADD KEY `idx_date` (`date_recorded`);

--
-- Indexes for table `detections`
--
ALTER TABLE `detections`
  ADD PRIMARY KEY (`id`),
  ADD KEY `object_class_id` (`object_class_id`),
  ADD KEY `idx_camera_detection` (`camera_id`,`detected_at`),
  ADD KEY `idx_confidence` (`confidence`);

--
-- Indexes for table `emergency_alerts`
--
ALTER TABLE `emergency_alerts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `protocol_id` (`protocol_id`),
  ADD KEY `triggered_by` (`triggered_by`),
  ADD KEY `acknowledged_by` (`acknowledged_by`),
  ADD KEY `resolved_by` (`resolved_by`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_triggered_time` (`triggered_at`);

--
-- Indexes for table `emergency_protocols`
--
ALTER TABLE `emergency_protocols`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_emergency_type` (`emergency_type`),
  ADD KEY `idx_priority` (`priority_level`);

--
-- Indexes for table `incident_reports`
--
ALTER TABLE `incident_reports`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `incident_number` (`incident_number`),
  ADD KEY `reported_by` (`reported_by`),
  ADD KEY `assigned_to` (`assigned_to`),
  ADD KEY `reviewed_by` (`reviewed_by`),
  ADD KEY `idx_incident_type` (`incident_type`),
  ADD KEY `idx_severity` (`severity`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_incident_date` (`incident_date`);

--
-- Indexes for table `login_attempts`
--
ALTER TABLE `login_attempts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_username_time` (`username`,`attempt_time`),
  ADD KEY `idx_ip_time` (`ip_address`,`attempt_time`),
  ADD KEY `idx_success` (`success`),
  ADD KEY `idx_suspicious` (`is_suspicious`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_read` (`user_id`,`is_read`);

--
-- Indexes for table `notification_templates`
--
ALTER TABLE `notification_templates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `template_name` (`template_name`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_template_type` (`template_type`);

--
-- Indexes for table `object_classes`
--
ALTER TABLE `object_classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `class_name` (`class_name`);

--
-- Indexes for table `patrol_logs`
--
ALTER TABLE `patrol_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `logged_by` (`logged_by`),
  ADD KEY `idx_schedule` (`schedule_id`),
  ADD KEY `idx_checkpoint` (`checkpoint_name`);

--
-- Indexes for table `patrol_routes`
--
ALTER TABLE `patrol_routes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_route_name` (`route_name`);

--
-- Indexes for table `patrol_schedules`
--
ALTER TABLE `patrol_schedules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `route_id` (`route_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_officer_date` (`officer_id`,`scheduled_start`),
  ADD KEY `idx_status` (`status`);

--
-- Indexes for table `security_team`
--
ALTER TABLE `security_team`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `badge_number` (`badge_number`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_badge` (`badge_number`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_department` (`department`),
  ADD KEY `idx_shift` (`shift_type`),
  ADD KEY `idx_clearance` (`security_clearance`),
  ADD KEY `idx_current_location` (`current_location`);

--
-- Indexes for table `system_logs`
--
ALTER TABLE `system_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_system_time` (`system_name`,`created_at`),
  ADD KEY `idx_changed_by` (`changed_by`);

--
-- Indexes for table `system_settings`
--
ALTER TABLE `system_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`),
  ADD KEY `updated_by` (`updated_by`),
  ADD KEY `idx_category` (`category`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_username` (`username`),
  ADD KEY `idx_role` (`role`);

--
-- Indexes for table `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `session_token` (`session_token`),
  ADD KEY `idx_token` (`session_token`),
  ADD KEY `idx_user_active` (`user_id`,`is_active`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `access_control_points`
--
ALTER TABLE `access_control_points`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `access_logs`
--
ALTER TABLE `access_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `cameras`
--
ALTER TABLE `cameras`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `cctv_alerts`
--
ALTER TABLE `cctv_alerts`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `cctv_cameras`
--
ALTER TABLE `cctv_cameras`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `cctv_recordings`
--
ALTER TABLE `cctv_recordings`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dashboard_stats`
--
ALTER TABLE `dashboard_stats`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `detections`
--
ALTER TABLE `detections`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `emergency_alerts`
--
ALTER TABLE `emergency_alerts`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `emergency_protocols`
--
ALTER TABLE `emergency_protocols`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `incident_reports`
--
ALTER TABLE `incident_reports`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `login_attempts`
--
ALTER TABLE `login_attempts`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notification_templates`
--
ALTER TABLE `notification_templates`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `object_classes`
--
ALTER TABLE `object_classes`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `patrol_logs`
--
ALTER TABLE `patrol_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `patrol_routes`
--
ALTER TABLE `patrol_routes`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `patrol_schedules`
--
ALTER TABLE `patrol_schedules`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `security_team`
--
ALTER TABLE `security_team`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `system_logs`
--
ALTER TABLE `system_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `system_settings`
--
ALTER TABLE `system_settings`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `user_sessions`
--
ALTER TABLE `user_sessions`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `access_control_points`
--
ALTER TABLE `access_control_points`
  ADD CONSTRAINT `access_control_points_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `access_logs`
--
ALTER TABLE `access_logs`
  ADD CONSTRAINT `access_logs_ibfk_1` FOREIGN KEY (`access_point_id`) REFERENCES `access_control_points` (`id`),
  ADD CONSTRAINT `access_logs_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `cctv_alerts`
--
ALTER TABLE `cctv_alerts`
  ADD CONSTRAINT `cctv_alerts_ibfk_1` FOREIGN KEY (`camera_id`) REFERENCES `cameras` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cctv_alerts_ibfk_2` FOREIGN KEY (`detection_id`) REFERENCES `detections` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `cctv_cameras`
--
ALTER TABLE `cctv_cameras`
  ADD CONSTRAINT `cctv_cameras_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `cctv_recordings`
--
ALTER TABLE `cctv_recordings`
  ADD CONSTRAINT `cctv_recordings_ibfk_1` FOREIGN KEY (`camera_id`) REFERENCES `cctv_cameras` (`id`);

--
-- Constraints for table `detections`
--
ALTER TABLE `detections`
  ADD CONSTRAINT `detections_ibfk_1` FOREIGN KEY (`camera_id`) REFERENCES `cameras` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `detections_ibfk_2` FOREIGN KEY (`object_class_id`) REFERENCES `object_classes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `emergency_alerts`
--
ALTER TABLE `emergency_alerts`
  ADD CONSTRAINT `emergency_alerts_ibfk_1` FOREIGN KEY (`protocol_id`) REFERENCES `emergency_protocols` (`id`),
  ADD CONSTRAINT `emergency_alerts_ibfk_2` FOREIGN KEY (`triggered_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `emergency_alerts_ibfk_3` FOREIGN KEY (`acknowledged_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `emergency_alerts_ibfk_4` FOREIGN KEY (`resolved_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `emergency_protocols`
--
ALTER TABLE `emergency_protocols`
  ADD CONSTRAINT `emergency_protocols_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `incident_reports`
--
ALTER TABLE `incident_reports`
  ADD CONSTRAINT `incident_reports_ibfk_1` FOREIGN KEY (`reported_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `incident_reports_ibfk_2` FOREIGN KEY (`assigned_to`) REFERENCES `security_team` (`id`),
  ADD CONSTRAINT `incident_reports_ibfk_3` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `notification_templates`
--
ALTER TABLE `notification_templates`
  ADD CONSTRAINT `notification_templates_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `patrol_logs`
--
ALTER TABLE `patrol_logs`
  ADD CONSTRAINT `patrol_logs_ibfk_1` FOREIGN KEY (`schedule_id`) REFERENCES `patrol_schedules` (`id`),
  ADD CONSTRAINT `patrol_logs_ibfk_2` FOREIGN KEY (`logged_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `patrol_routes`
--
ALTER TABLE `patrol_routes`
  ADD CONSTRAINT `patrol_routes_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `patrol_schedules`
--
ALTER TABLE `patrol_schedules`
  ADD CONSTRAINT `patrol_schedules_ibfk_1` FOREIGN KEY (`route_id`) REFERENCES `patrol_routes` (`id`),
  ADD CONSTRAINT `patrol_schedules_ibfk_2` FOREIGN KEY (`officer_id`) REFERENCES `security_team` (`id`),
  ADD CONSTRAINT `patrol_schedules_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `security_team`
--
ALTER TABLE `security_team`
  ADD CONSTRAINT `security_team_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `security_team_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `system_logs`
--
ALTER TABLE `system_logs`
  ADD CONSTRAINT `system_logs_ibfk_1` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `system_settings`
--
ALTER TABLE `system_settings`
  ADD CONSTRAINT `system_settings_ibfk_1` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD CONSTRAINT `user_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
