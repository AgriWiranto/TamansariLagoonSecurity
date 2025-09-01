-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Aug 31, 2025 at 10:02 PM
-- Server version: 8.4.3
-- PHP Version: 8.3.16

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

DELIMITER $$
--
-- Procedures
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `CreateEmergencyFromAI` (IN `p_type_code` VARCHAR(20), IN `p_location` VARCHAR(200), IN `p_confidence` DECIMAL(5,2), IN `p_image_path` VARCHAR(500), IN `p_detection_data` JSON)   BEGIN
    DECLARE v_emergency_id VARCHAR(50);
    DECLARE v_title VARCHAR(200);
    DECLARE v_severity ENUM('low', 'medium', 'high', 'critical');
    DECLARE v_description TEXT;
    DECLARE v_responders JSON;
    
    -- Generate emergency ID with timestamp
    SET v_emergency_id = CONCAT('EM-', DATE_FORMAT(NOW(), '%Y%m%d%H%i'), '-', 
                                LPAD(FLOOR(RAND() * 999) + 1, 3, '0'));
    
    -- Get severity from emergency_types table
    SELECT severity INTO v_severity FROM emergency_types WHERE type_code = p_type_code;
    
    -- Set title, description and responders based on type
    IF p_type_code = 'fire' THEN
        SET v_title = 'Fire Detection Alert';
        SET v_description = CONCAT('AI system detected fire with ', p_confidence, '% confidence level');
        SET v_responders = JSON_ARRAY('Fire Department', 'Security Team');
    ELSEIF p_type_code = 'smoke' THEN
        SET v_title = 'Smoke Detection Alert';
        SET v_description = CONCAT('AI system detected smoke with ', p_confidence, '% confidence level');
        SET v_responders = JSON_ARRAY('Fire Department', 'Security Team');
    ELSEIF p_type_code = 'violence' THEN
        SET v_title = 'Violence Detection Alert';
        SET v_description = CONCAT('AI system detected violent behavior with ', p_confidence, '% confidence level');
        SET v_responders = JSON_ARRAY('Security Team', 'Police');
    ELSEIF p_type_code = 'medical' THEN
        SET v_title = 'Medical Emergency Alert';
        SET v_description = CONCAT('Medical emergency detected with ', p_confidence, '% confidence level');
        SET v_responders = JSON_ARRAY('Medical Team', 'Security Team');
    ELSE
        SET v_title = CONCAT(UPPER(p_type_code), ' Detection Alert');
        SET v_description = CONCAT('AI system detected ', p_type_code, ' with ', p_confidence, '% confidence');
        SET v_responders = JSON_ARRAY('Security Team');
    END IF;
    
    -- Insert emergency record
    INSERT INTO active_emergencies (
        emergency_id, type_code, title, description, location,
        confidence_level, severity, status, detection_metadata, image_path,
        responders
    ) VALUES (
        v_emergency_id, p_type_code, v_title, v_description, p_location, 
        p_confidence, v_severity, 'active', p_detection_data, p_image_path,
        v_responders
    );
    
    -- Log creation
    INSERT INTO emergency_response_log (emergency_id, action_type, action_description, metadata)
    VALUES (v_emergency_id, 'created', 
            CONCAT('Emergency created by AI detection system with confidence ', p_confidence, '%'),
            JSON_OBJECT('ai_confidence', p_confidence, 'detection_type', p_type_code));
    
    -- Return emergency ID
    SELECT v_emergency_id as emergency_id, 'Emergency created successfully' as message;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `MarkNotificationSent` (IN `p_emergency_id` VARCHAR(50), IN `p_telegram_sent` BOOLEAN, IN `p_whatsapp_sent` BOOLEAN)   BEGIN
    -- Update notification status
    UPDATE active_emergencies 
    SET telegram_sent = p_telegram_sent,
        whatsapp_sent = p_whatsapp_sent
    WHERE emergency_id = p_emergency_id;
    
    -- Log notification
    INSERT INTO emergency_response_log (emergency_id, action_type, action_description, metadata)
    VALUES (p_emergency_id, 'notification_sent', 
            CONCAT('Notifications sent - Telegram: ', IF(p_telegram_sent, 'YES', 'NO'), 
                   ', WhatsApp: ', IF(p_whatsapp_sent, 'YES', 'NO')),
            JSON_OBJECT('telegram_sent', p_telegram_sent, 'whatsapp_sent', p_whatsapp_sent, 'sent_at', NOW()));
    
    SELECT CONCAT('Notification status updated for emergency ', p_emergency_id) as message;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `UpdateEmergencyStatus` (IN `p_emergency_id` VARCHAR(50), IN `p_status` ENUM('active','acknowledged','in_progress','resolved','false_alarm'), IN `p_user_id` INT, IN `p_notes` TEXT)   BEGIN
    DECLARE v_old_status VARCHAR(20);
    
    -- Get current status
    SELECT status INTO v_old_status FROM active_emergencies WHERE emergency_id = p_emergency_id;
    
    -- Update emergency status
    UPDATE active_emergencies 
    SET status = p_status,
        acknowledged_at = CASE WHEN p_status = 'acknowledged' AND acknowledged_at IS NULL THEN NOW() ELSE acknowledged_at END,
        resolved_at = CASE WHEN p_status IN ('resolved', 'false_alarm') AND resolved_at IS NULL THEN NOW() ELSE resolved_at END,
        updated_by_user = p_user_id
    WHERE emergency_id = p_emergency_id;
    
    -- Log the status update
    INSERT INTO emergency_response_log (emergency_id, action_type, action_description, performed_by, metadata)
    VALUES (p_emergency_id, 'status_updated', 
            CONCAT('Status changed from ', v_old_status, ' to ', p_status, 
                   CASE WHEN p_notes IS NOT NULL AND p_notes != '' THEN CONCAT('. Notes: ', p_notes) ELSE '' END),
            p_user_id,
            JSON_OBJECT('old_status', v_old_status, 'new_status', p_status, 'notes', p_notes));
    
    SELECT CONCAT('Emergency ', p_emergency_id, ' status updated to ', p_status) as message;
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `access_control_points`
--

CREATE TABLE `access_control_points` (
  `id` int NOT NULL,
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
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `access_control_points`
--

INSERT INTO `access_control_points` (`id`, `door_name`, `location`, `access_level_required`, `status`, `description`, `last_status_change`, `last_access_attempt`, `daily_access_count`, `failed_attempts_today`, `card_reader_type`, `backup_power`, `emergency_override`, `maintenance_schedule`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Main Entrance', 'Building A - Ground Floor', 'employee', 'locked', 'Main building entrance with card reader and facial recognition', '2025-08-14 15:45:18', NULL, 145, 2, 'rfid_facial', 1, 1, NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(2, 'Emergency Exit North', 'Building A - North Side', 'employee', 'locked', 'Emergency exit with alarm system and push bar', '2025-08-14 15:45:18', NULL, 8, 0, 'emergency_push', 1, 1, NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(3, 'Server Room', 'Building A - Basement Level 1', 'admin', 'locked', 'High security server room with biometric access', '2025-08-14 15:45:18', NULL, 12, 1, 'biometric', 1, 0, NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(4, 'Parking Gate Main', 'Parking Lot A - Main Entrance', 'employee', 'unlocked', 'Vehicle access gate with barrier and card reader', '2025-08-14 15:45:18', NULL, 89, 3, 'rfid_vehicle', 1, 1, NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(5, 'Security Office', 'Building A - 1st Floor', 'security', 'unlocked', 'Security department office and monitoring center', '2025-08-14 15:45:18', NULL, 28, 0, 'rfid', 1, 1, NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(6, 'Executive Floor', 'Building A - 10th Floor', 'admin', 'locked', 'Executive offices with enhanced security', '2025-08-14 15:45:18', NULL, 15, 0, 'rfid_facial', 1, 0, NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(7, 'Storage Area', 'Building A - Basement Level 2', 'security', 'locked', 'Equipment and supply storage area', '2025-08-14 15:45:18', NULL, 6, 0, 'rfid', 1, 1, NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(8, 'Conference Room VIP', 'Building A - 5th Floor', '', 'locked', 'VIP conference room for sensitive meetings', '2025-08-14 15:45:18', NULL, 8, 0, 'rfid', 0, 0, NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18');

-- --------------------------------------------------------

--
-- Table structure for table `access_logs`
--

CREATE TABLE `access_logs` (
  `id` int NOT NULL,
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
  `photo_captured` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `access_logs`
--

INSERT INTO `access_logs` (`id`, `access_point_id`, `user_id`, `security_member_id`, `card_number`, `employee_id`, `access_granted`, `reason`, `access_time`, `ip_address`, `device_info`, `photo_captured`) VALUES
(1, 1, 1, 1, 'CARD-001', 'SEC001', 1, 'Valid access card', '2025-08-14 08:30:00', NULL, NULL, NULL),
(2, 1, 2, NULL, 'CARD-002', 'ADM001', 1, 'Valid access card', '2025-08-14 08:45:00', NULL, NULL, NULL),
(3, 3, NULL, NULL, 'CARD-999', 'UNK001', 0, 'Invalid access level', '2025-08-14 09:15:00', NULL, NULL, NULL),
(4, 5, NULL, 4, 'CARD-004', 'SEC004', 1, 'Valid security access', '2025-08-14 09:30:00', NULL, NULL, NULL),
(5, 1, 3, NULL, 'CARD-003', 'MGR001', 1, 'Valid access card', '2025-08-14 10:00:00', NULL, NULL, NULL),
(6, 4, NULL, NULL, 'VEHICLE-001', 'EMP001', 1, 'Valid vehicle tag', '2025-08-14 10:15:00', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `active_emergencies`
--

CREATE TABLE `active_emergencies` (
  `id` int NOT NULL,
  `emergency_id` varchar(50) NOT NULL,
  `type_code` varchar(20) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text,
  `location` varchar(200) DEFAULT 'Security Camera Zone',
  `confidence_level` decimal(5,2) DEFAULT '0.00',
  `severity` enum('low','medium','high','critical') DEFAULT 'medium',
  `status` enum('active','acknowledged','in_progress','resolved','false_alarm') DEFAULT 'active',
  `detected_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `acknowledged_at` timestamp NULL DEFAULT NULL,
  `resolved_at` timestamp NULL DEFAULT NULL,
  `responders` text,
  `telegram_sent` tinyint(1) DEFAULT '0',
  `whatsapp_sent` tinyint(1) DEFAULT '0',
  `image_path` varchar(500) DEFAULT NULL,
  `detection_metadata` text,
  `created_by_user` int DEFAULT NULL,
  `updated_by_user` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `active_emergencies`
--

INSERT INTO `active_emergencies` (`id`, `emergency_id`, `type_code`, `title`, `description`, `location`, `confidence_level`, `severity`, `status`, `detected_at`, `acknowledged_at`, `resolved_at`, `responders`, `telegram_sent`, `whatsapp_sent`, `image_path`, `detection_metadata`, `created_by_user`, `updated_by_user`, `created_at`, `updated_at`) VALUES
(12, 'EMG_TEST_1756656099938', 'fire', 'API Test Fire Emergency', 'Test emergency created via API endpoint testing', 'API Test Location', 0.98, 'high', 'resolved', '2025-08-31 16:01:39', '2025-08-31 16:01:39', '2025-08-31 16:01:39', '[\"Security Team A\",\"Response Team B\"]', 0, 0, NULL, '{\"source\":\"api_test\",\"timestamp\":\"2025-08-31T16:01:39.938Z\",\"test\":true}', 1, 1, '2025-08-31 16:01:39', '2025-08-31 16:01:39'),
(18, 'AI_FIRE_1756658479147', 'fire', 'Fire Detected by AI', 'AI system detected fire with 95% confidence', 'Direct Test Camera', 0.95, 'critical', 'resolved', '2025-08-31 16:41:19', NULL, '2025-08-31 16:44:01', '[]', 1, 0, NULL, '{\"test\":true,\"source\":\"direct_api_test\"}', NULL, 1, '2025-08-31 16:41:19', '2025-08-31 16:44:01'),
(20, 'AI_FIRE_1756659027461', 'fire', 'Fire Detected by AI', 'AI system detected fire with 95% confidence', 'AI Surveillance Camera Zone', 0.95, 'critical', 'resolved', '2025-08-31 16:50:27', NULL, '2025-08-31 16:54:35', '[]', 1, 0, NULL, '{\"source\":\"manual_test\",\"model\":\"YOLO11_fire_detection\",\"confidence\":0.95,\"timestamp\":\"2025-09-01T00:50:27.460316\",\"camera_id\":\"TEST_CAM\",\"alert_sent\":true,\"telegram_notification\":true,\"frame_info\":{\"test\":true,\"timestamp\":1756659027.457341,\"frame_width\":640,\"frame_height\":480},\"system_version\":\"1.0.0\",\"description\":\"Test emergency from streaming server\"}', NULL, 1, '2025-08-31 16:50:27', '2025-08-31 16:54:35');

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int NOT NULL,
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
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `cctv_cameras`
--

INSERT INTO `cctv_cameras` (`id`, `camera_name`, `location`, `ip_address`, `rtmp_url`, `stream_url`, `status`, `recording_status`, `resolution`, `fps`, `storage_location`, `last_ping`, `motion_detection`, `night_vision`, `pan_tilt_zoom`, `audio_recording`, `analytics_enabled`, `storage_days`, `bandwidth_usage`, `uptime_percentage`, `last_maintenance`, `installation_date`, `warranty_expiry`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Main Entrance Camera 1', 'Building A - Main Entrance', '192.168.1.101', NULL, NULL, 'offline', 'stopped', '4K', 30, NULL, NULL, 1, 1, 1, 1, 1, 30, 0.00, 99.20, '2025-08-01', '2024-01-15', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-25 17:13:33'),
(2, 'Main Entrance Camera 2', 'Building A - Main Entrance', '192.168.1.102', NULL, NULL, 'online', 'recording', '4K', 30, NULL, NULL, 1, 1, 0, 1, 1, 30, 0.00, 98.80, '2025-08-01', '2024-01-15', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(3, 'Lobby Camera 1', 'Building A - Main Lobby', '192.168.1.103', NULL, NULL, 'online', 'recording', '1080p', 30, NULL, NULL, 1, 0, 0, 0, 1, 30, 0.00, 99.50, '2025-07-28', '2024-02-01', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(4, 'Lobby Camera 2', 'Building A - Reception Area', '192.168.1.104', NULL, NULL, 'online', 'recording', '1080p', 30, NULL, NULL, 1, 0, 0, 0, 1, 30, 0.00, 99.10, '2025-07-28', '2024-02-01', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(5, 'Parking Lot North', 'Parking Area - North Section', '192.168.1.105', NULL, NULL, 'online', 'recording', '1080p', 30, NULL, NULL, 1, 1, 0, 0, 1, 15, 0.00, 97.80, '2025-07-25', '2024-01-20', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(6, 'Parking Lot South', 'Parking Area - South Section', '192.168.1.106', NULL, NULL, 'online', 'recording', '1080p', 30, NULL, NULL, 1, 1, 0, 0, 1, 15, 0.00, 98.20, '2025-07-25', '2024-01-20', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(7, 'Emergency Exit East', 'Building A - East Emergency Exit', '192.168.1.107', NULL, NULL, 'offline', 'stopped', '720p', 30, NULL, '2025-08-15 11:45:35', 1, 1, 0, 0, 0, 30, 0.00, 0.00, '2025-06-15', '2024-03-01', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-15 11:45:36'),
(8, 'Perimeter East', 'Building Perimeter - East Side', '192.168.1.108', NULL, NULL, 'online', 'recording', '1080p', 30, NULL, NULL, 1, 1, 1, 0, 1, 30, 0.00, 99.00, '2025-08-05', '2024-02-15', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(9, 'Perimeter West', 'Building Perimeter - West Side', '192.168.1.109', NULL, NULL, 'online', 'recording', '1080p', 30, NULL, NULL, 1, 1, 1, 0, 1, 30, 0.00, 98.90, '2025-08-05', '2024-02-15', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(10, 'Server Room', 'Building A - Server Room', '192.168.18.67', '', '', 'online', 'recording', '1080p', 30, NULL, NULL, 1, 0, 0, 0, 1, 90, 0.00, 99.80, '2025-08-10', '2024-01-10', NULL, 1, 1, '2025-08-14 15:45:18', '2025-08-28 22:24:02');

-- --------------------------------------------------------

--
-- Table structure for table `cctv_recordings`
--

CREATE TABLE `cctv_recordings` (
  `id` int NOT NULL,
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
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dashboard_stats`
--

CREATE TABLE `dashboard_stats` (
  `id` int NOT NULL,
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
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `dashboard_stats`
--

INSERT INTO `dashboard_stats` (`id`, `stat_type`, `category`, `title`, `value`, `previous_value`, `subtitle`, `progress`, `increase_percentage`, `trend`, `icon_name`, `color`, `date_recorded`, `hour_recorded`, `is_current`, `created_at`) VALUES
(1, 'cameras', 'cctv', 'Active Cameras', '9/10', '9/10', 'Real-time monitoring', 90.00, '0%', 'stable', 'videocam', '#2196F3', '2025-08-14', 14, 1, '2025-08-14 15:45:19'),
(2, 'alerts', 'security', 'Active Alerts', '2', '3', 'Requires attention', 50.00, '-33%', 'down', 'warning', '#FF5722', '2025-08-14', 14, 1, '2025-08-14 15:45:19'),
(3, 'personnel', 'team', 'Security Personnel', '6/8', '5/8', 'Currently on duty', 75.00, '+20%', 'up', 'shield', '#9C27B0', '2025-08-14', 14, 1, '2025-08-14 15:45:19'),
(4, 'system_health', 'system', 'System Health', '95%', '92%', 'All systems operational', 95.00, '+3%', 'up', 'monitor_heart', '#4CAF50', '2025-08-14', 14, 1, '2025-08-14 15:45:19'),
(5, 'access_points', 'access', 'Access Points', '7/8', '8/8', 'Points operational', 87.50, '-12%', 'down', 'lock', '#FF9800', '2025-08-14', 14, 1, '2025-08-14 15:45:19'),
(6, 'patrols', 'patrol', 'Active Patrols', '2', '1', 'Currently in progress', 100.00, '+100%', 'up', 'location_on', '#607D8B', '2025-08-14', 14, 1, '2025-08-14 15:45:19');

-- --------------------------------------------------------

--
-- Table structure for table `detection_logs`
--

CREATE TABLE `detection_logs` (
  `id` int NOT NULL,
  `camera_id` int NOT NULL,
  `detection_type` varchar(50) NOT NULL,
  `confidence` decimal(5,4) DEFAULT NULL,
  `object_count` int DEFAULT '1',
  `timestamp` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `emergency_alerts`
--

CREATE TABLE `emergency_alerts` (
  `id` int NOT NULL,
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
  `estimated_resolution` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `emergency_metrics`
--

CREATE TABLE `emergency_metrics` (
  `id` int NOT NULL,
  `emergency_id` varchar(50) NOT NULL,
  `metric_type` varchar(50) NOT NULL,
  `metric_value` decimal(10,2) NOT NULL,
  `metric_unit` varchar(20) DEFAULT NULL,
  `recorded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `metadata` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `emergency_metrics`
--

INSERT INTO `emergency_metrics` (`id`, `emergency_id`, `metric_type`, `metric_value`, `metric_unit`, `recorded_at`, `metadata`) VALUES
(1, 'AI_FIRE_1756658345470', 'confidence_level', 95.00, 'percentage', '2025-08-31 16:39:05', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:39:05.490Z\"}'),
(2, 'AI_FIRE_1756658430280', 'confidence_level', 95.00, 'percentage', '2025-08-31 16:40:30', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:40:30.295Z\"}'),
(3, 'AI_FIRE_1756658479147', 'confidence_level', 95.00, 'percentage', '2025-08-31 16:41:19', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:41:19.161Z\"}'),
(4, 'AI_FIRE_1756658479256', 'confidence_level', 95.00, 'percentage', '2025-08-31 16:41:19', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:41:19.268Z\"}'),
(5, 'AI_FIRE_1756659027461', 'confidence_level', 95.00, 'percentage', '2025-08-31 16:50:27', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:50:27.478Z\"}'),
(6, 'AI_FIRE_1756659101542', 'confidence_level', 95.00, 'percentage', '2025-08-31 16:51:41', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:51:41.558Z\"}'),
(7, 'AI_FIRE_1756659101571', 'confidence_level', 95.00, 'percentage', '2025-08-31 16:51:41', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:51:41.586Z\"}'),
(8, 'AI_FIRE_1756659151811', 'confidence_level', 95.00, 'percentage', '2025-08-31 16:52:31', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:52:31.822Z\"}'),
(9, 'AI_FIRE_1756659153856', 'confidence_level', 92.00, 'percentage', '2025-08-31 16:52:33', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:52:33.870Z\"}'),
(10, 'AI_FIRE_1756659218970', 'confidence_level', 94.00, 'percentage', '2025-08-31 16:53:38', '{\"detection_type\":\"fire\",\"timestamp\":\"2025-08-31T16:53:38.984Z\"}');

-- --------------------------------------------------------

--
-- Table structure for table `emergency_protocols`
--

CREATE TABLE `emergency_protocols` (
  `id` int NOT NULL,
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
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `emergency_protocols`
--

INSERT INTO `emergency_protocols` (`id`, `protocol_name`, `emergency_type`, `priority_level`, `description`, `procedures`, `contact_list`, `estimated_response_time`, `required_personnel`, `equipment_needed`, `evacuation_routes`, `external_contacts`, `legal_requirements`, `last_drill_date`, `next_drill_date`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Fire Emergency Response Protocol', 'fire', 'critical', 'Comprehensive fire emergency response and evacuation protocol', '[\"Immediately activate fire alarm system\", \"Contact fire department (911)\", \"Initiate building evacuation procedures\", \"Deploy security team to assist evacuation\", \"Ensure all emergency exits are accessible\", \"Account for all personnel at assembly points\", \"Coordinate with fire department upon arrival\"]', '[{\"role\": \"Fire Department\", \"number\": \"911\"}, {\"role\": \"Security Chief\", \"number\": \"+62812-3456-7890\"}, {\"role\": \"Building Manager\", \"number\": \"+62813-0000-0001\"}]', 5, 4, '[\"Fire extinguishers\", \"Emergency evacuation chairs\", \"Bullhorns\", \"First aid kits\", \"Emergency lighting\"]', '[{\"exits\": [\"Main Entrance\", \"North Exit\", \"South Exit\"], \"route\": \"Primary\"}, {\"exits\": [\"Emergency Stairs A\", \"Emergency Stairs B\"], \"route\": \"Secondary\"}]', '[{\"agency\": \"Fire Department\", \"contact\": \"911\"}, {\"agency\": \"Hospital\", \"contact\": \"+62215-0000-0001\"}]', NULL, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-14 15:45:19'),
(2, 'Medical Emergency Response', 'medical', 'high', 'Medical emergency response protocol for various medical situations', '[\"Assess the situation and ensure scene safety\", \"Call emergency medical services (911)\", \"Provide first aid if properly trained\", \"Clear pathways for emergency responders\", \"Isolate the area if necessary\", \"Document all actions taken\", \"Coordinate with medical personnel\"]', '[{\"role\": \"Emergency Medical Services\", \"number\": \"911\"}, {\"role\": \"Security Chief\", \"number\": \"+62812-3456-7890\"}, {\"role\": \"First Aid Coordinator\", \"number\": \"+62814-0000-0002\"}]', 8, 2, '[\"First aid kit\", \"AED device\", \"Oxygen tank\", \"Stretcher\", \"Emergency blankets\"]', '[]', '[{\"agency\": \"Emergency Medical Services\", \"contact\": \"911\"}, {\"agency\": \"Poison Control\", \"contact\": \"+62215-0000-0002\"}]', NULL, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-14 15:45:19'),
(3, 'Security Lockdown Protocol', 'security', 'critical', 'Security threat lockdown protocol for hostile situations', '[\"Secure all building entrances immediately\", \"Contact law enforcement (911)\", \"Initiate lockdown announcement\", \"Account for all personnel in secure areas\", \"Monitor security cameras continuously\", \"Coordinate with law enforcement\", \"Maintain communication with security team\"]', '[{\"role\": \"Police Department\", \"number\": \"911\"}, {\"role\": \"Security Chief\", \"number\": \"+62812-3456-7890\"}, {\"role\": \"Crisis Management Team\", \"number\": \"+62815-0000-0003\"}]', 3, 6, '[\"Access control system\", \"Security cameras\", \"Two-way radios\", \"Emergency communication system\", \"Barricade materials\"]', '[]', '[{\"agency\": \"Police Department\", \"contact\": \"911\"}, {\"agency\": \"SWAT Team\", \"contact\": \"+62215-0000-0003\"}]', NULL, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-14 15:45:19'),
(4, 'Natural Disaster Response', 'natural_disaster', 'high', 'Response protocol for earthquakes, floods, and severe weather', '[\"Assess immediate danger level\", \"Activate emergency alert system\", \"Implement appropriate shelter procedures\", \"Monitor weather/seismic conditions\", \"Coordinate with emergency services\", \"Document damage and casualties\", \"Initiate recovery procedures when safe\"]', '[{\"role\": \"Emergency Management\", \"number\": \"911\"}, {\"role\": \"Weather Service\", \"number\": \"+62215-0000-0004\"}, {\"role\": \"Disaster Relief\", \"number\": \"+62816-0000-0004\"}]', 10, 3, '[\"Emergency shelter supplies\", \"Weather radio\", \"Emergency power\", \"Water purification tablets\", \"Emergency food supplies\"]', '[{\"route\": \"Shelter in Place\", \"locations\": [\"Interior Rooms\", \"Basement Areas\"]}, {\"exits\": [\"All Emergency Exits\"], \"route\": \"Evacuation\"}]', '[{\"agency\": \"National Weather Service\", \"contact\": \"+62215-0000-0004\"}, {\"agency\": \"Red Cross\", \"contact\": \"+62217-0000-0001\"}]', NULL, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-14 15:45:19');

-- --------------------------------------------------------

--
-- Table structure for table `emergency_response_log`
--

CREATE TABLE `emergency_response_log` (
  `id` int NOT NULL,
  `emergency_id` varchar(50) NOT NULL,
  `action_type` enum('created','acknowledged','status_updated','resolved','notification_sent','responder_assigned') NOT NULL,
  `action_description` text NOT NULL,
  `performed_by` int DEFAULT NULL,
  `performed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `metadata` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `emergency_response_log`
--

INSERT INTO `emergency_response_log` (`id`, `emergency_id`, `action_type`, `action_description`, `performed_by`, `performed_at`, `metadata`) VALUES
(1, 'EM-20241201-001', 'created', 'Emergency created by AI detection system with confidence 94.5%', NULL, '2025-08-31 03:08:04', 'ai_confidence: 94.5, detection_type: fire'),
(2, 'EM-20241201-001', 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: YES', NULL, '2025-08-31 03:08:04', 'telegram_sent: true, whatsapp_sent: true'),
(3, 'EM-20241201-002', 'created', 'Emergency created by AI detection system with confidence 87.2%', NULL, '2025-08-31 03:08:04', 'ai_confidence: 87.2, detection_type: violence'),
(4, 'EM-20241201-002', 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: NO', NULL, '2025-08-31 03:08:04', 'telegram_sent: true, whatsapp_sent: false'),
(5, 'EM-202508311108-833', 'created', 'Emergency created by AI detection system with confidence 98.70%', NULL, '2025-08-31 03:08:42', '{\"ai_confidence\": 98.70, \"detection_type\": \"fire\"}'),
(6, 'EM-202508311108-833', 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: YES', NULL, '2025-08-31 03:08:42', '{\"sent_at\": \"2025-08-31 11:08:42.000000\", \"telegram_sent\": 1, \"whatsapp_sent\": 1}'),
(7, 'EM-202508311108-833', 'status_updated', 'Status changed from active to acknowledged. Notes: Emergency acknowledged via procedure test', NULL, '2025-08-31 03:08:42', '{\"notes\": \"Emergency acknowledged via procedure test\", \"new_status\": \"acknowledged\", \"old_status\": \"active\"}'),
(8, 'EM-202508311109-653', 'created', 'Emergency created by AI detection system with confidence 85.00%', NULL, '2025-08-31 03:09:48', '{\"ai_confidence\": 85.00, \"detection_type\": \"fire\"}'),
(9, 'EM-202508311109-653', 'notification_sent', 'Notifications sent - Telegram: NO, WhatsApp: NO', NULL, '2025-08-31 03:09:54', '{\"sent_at\": \"2025-08-31 11:09:54.000000\", \"telegram_sent\": 0, \"whatsapp_sent\": 0}'),
(10, 'EM-TEST-1756610206220-001', 'created', 'Emergency created by AI detection system with confidence 96.7%', NULL, '2025-08-31 03:16:46', 'ai_confidence: 96.7, detection_type: fire'),
(11, 'EM-TEST-1756610206220-001', 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: YES', NULL, '2025-08-31 03:16:46', 'telegram_sent: true, whatsapp_sent: true'),
(12, 'EM-TEST-1756610206220-002', 'created', 'Emergency created by AI detection system with confidence 89.3%', NULL, '2025-08-31 03:16:46', 'ai_confidence: 89.3, detection_type: violence'),
(13, 'EM-TEST-1756610206220-002', 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: NO', NULL, '2025-08-31 03:16:46', 'telegram_sent: true, whatsapp_sent: false'),
(14, 'EM-TEST-1756610206220-003', 'created', 'Emergency created by AI detection system with confidence 78.5%', NULL, '2025-08-31 03:16:46', 'ai_confidence: 78.5, detection_type: smoke'),
(15, 'EM-TEST-1756610206220-003', 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: YES', NULL, '2025-08-31 03:16:46', 'telegram_sent: true, whatsapp_sent: true'),
(16, 'EM-20241201-001', 'status_updated', 'Status changed from active to resolved. Notes: Status updated to resolved via Emergency System', 1, '2025-08-31 03:23:11', '{\"notes\": \"Status updated to resolved via Emergency System\", \"new_status\": \"resolved\", \"old_status\": \"active\"}'),
(17, 'EM-202508311108-833', 'status_updated', 'Status changed from acknowledged to resolved. Notes: Status updated to resolved via Emergency System', 1, '2025-08-31 03:23:12', '{\"notes\": \"Status updated to resolved via Emergency System\", \"new_status\": \"resolved\", \"old_status\": \"acknowledged\"}'),
(18, 'EM-202508311109-653', 'status_updated', 'Status changed from active to resolved. Notes: Status updated to resolved via Emergency System', 1, '2025-08-31 03:23:13', '{\"notes\": \"Status updated to resolved via Emergency System\", \"new_status\": \"resolved\", \"old_status\": \"active\"}'),
(19, 'EM-20241201-002', 'status_updated', 'Status changed from active to resolved. Notes: Status updated to resolved via Emergency System', 1, '2025-08-31 03:23:14', '{\"notes\": \"Status updated to resolved via Emergency System\", \"new_status\": \"resolved\", \"old_status\": \"active\"}'),
(20, 'EM-TEST-1756610206220-003', 'status_updated', 'Status changed from acknowledged to resolved. Notes: Status updated to resolved via Emergency System', 1, '2025-08-31 03:23:20', '{\"notes\": \"Status updated to resolved via Emergency System\", \"new_status\": \"resolved\", \"old_status\": \"acknowledged\"}'),
(21, 'EM-TEST-1756610206220-002', 'status_updated', 'Status changed from active to resolved. Notes: Status updated to resolved via Emergency System', 1, '2025-08-31 03:23:21', '{\"notes\": \"Status updated to resolved via Emergency System\", \"new_status\": \"resolved\", \"old_status\": \"active\"}'),
(22, 'EM-TEST-1756610206220-001', 'status_updated', 'Status changed from active to resolved. Notes: Status updated to resolved via Emergency System', 1, '2025-08-31 03:23:33', '{\"notes\": \"Status updated to resolved via Emergency System\", \"new_status\": \"resolved\", \"old_status\": \"active\"}'),
(23, 'EM-202508311125-050', 'created', 'Emergency created by AI detection system with confidence 85.00%', NULL, '2025-08-31 03:25:20', '{\"ai_confidence\": 85.00, \"detection_type\": \"violence\"}'),
(24, 'EM-202508311125-050', 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: NO', NULL, '2025-08-31 03:25:24', '{\"sent_at\": \"2025-08-31 11:25:24.000000\", \"telegram_sent\": 1, \"whatsapp_sent\": 0}'),
(25, 'EM-202508311125-050', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 15:48:25', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(26, 'EMG_1756655558702', 'status_updated', 'Emergency resolved by test script', 1, '2025-08-31 15:52:38', NULL),
(27, 'EMG_1756656015676', 'created', 'Emergency created: API Test Fire Emergency', 1, '2025-08-31 16:00:15', '{\"source\":\"manual_report\",\"confidence_level\":0.98}'),
(28, 'EMG_TEST_1756656099938', 'created', 'Emergency created: API Test Fire Emergency', 1, '2025-08-31 16:01:39', '{\"source\":\"manual_report\",\"confidence_level\":0.98}'),
(29, 'EMG_TEST_1756656099938', 'status_updated', 'Status changed to: acknowledged', 1, '2025-08-31 16:01:39', '{\"new_status\":\"acknowledged\",\"responders\":[\"Security Team A\"]}'),
(30, 'EMG_TEST_1756656099938', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:01:39', '{\"new_status\":\"resolved\",\"responders\":[\"Security Team A\",\"Response Team B\"]}'),
(31, 'EMG_1756656015668', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:06:25', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(32, 'AI_FIRE_1756656464866', 'created', 'Emergency created: 🔥 LIVE AI Fire Detection Alert', 1, '2025-08-31 16:07:44', '{\"source\":\"manual_report\",\"confidence_level\":0.94}'),
(33, 'AI_VIOLENCE_1756656466997', 'created', 'Emergency created: ⚔️ LIVE AI Violence Detection Alert', 1, '2025-08-31 16:07:47', '{\"source\":\"manual_report\",\"confidence_level\":0.88}'),
(34, 'AI_VIOLENCE_1756656466997', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:12:13', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(35, 'AI_FIRE_1756656464866', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:12:18', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(36, 'AI_FIR_1756657966306', 'created', 'Emergency created: 🔥 LIVE AI Fire Detection Alert', 1, '2025-08-31 16:32:46', '{\"source\":\"manual_report\",\"confidence_level\":0.95}'),
(37, 'AI_FIRE_1756658345470', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:39:05', '{\"source\":\"ai_detection\",\"confidence_level\":0.95,\"detection_type\":\"fire\",\"ai_metadata\":{\"test\":true}}'),
(38, 'AI_FIRE_1756658430280', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:40:30', '{\"source\":\"ai_detection\",\"confidence_level\":0.95,\"detection_type\":\"fire\",\"ai_metadata\":{\"test\":true,\"source\":\"direct_api_test\"}}'),
(39, 'AI_FIRE_1756658479147', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:41:19', '{\"source\":\"ai_detection\",\"confidence_level\":0.95,\"detection_type\":\"fire\",\"ai_metadata\":{\"test\":true,\"source\":\"direct_api_test\"}}'),
(40, 'AI_FIRE_1756658479256', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:41:19', '{\"source\":\"ai_detection\",\"confidence_level\":0.95,\"detection_type\":\"fire\",\"ai_metadata\":{\"source\":\"direct_test\",\"model\":\"YOLO11_fire_detection\",\"confidence\":0.95,\"timestamp\":\"2025-09-01T00:41:19.255995\",\"camera_id\":\"TEST_CAM\",\"alert_sent\":true,\"telegram_notification\":true,\"frame_info\":{\"test\":true,\"timestamp\":1234567890,\"frame_width\":640,\"frame_height\":480},\"system_version\":\"1.0.0\",\"description\":\"Direct test of emergency database service\"}}'),
(41, 'AI_FIR_1756657966306', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:43:39', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(42, 'AI_FIRE_1756658479256', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:44:00', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(43, 'AI_FIRE_1756658479147', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:44:01', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(44, 'AI_FIRE_1756658430280', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:44:02', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(45, 'AI_FIRE_1756658345470', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:44:13', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(46, 'AI_FIRE_1756659027461', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:50:27', '{\"source\":\"ai_detection\",\"confidence_level\":0.95,\"detection_type\":\"fire\",\"ai_metadata\":{\"source\":\"manual_test\",\"model\":\"YOLO11_fire_detection\",\"confidence\":0.95,\"timestamp\":\"2025-09-01T00:50:27.460316\",\"camera_id\":\"TEST_CAM\",\"alert_sent\":true,\"telegram_notification\":true,\"frame_info\":{\"test\":true,\"timestamp\":1756659027.457341,\"frame_width\":640,\"frame_height\":480},\"system_version\":\"1.0.0\",\"description\":\"Test emergency from streaming server\"}}'),
(47, 'AI_FIRE_1756659101542', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:51:41', '{\"source\":\"ai_detection\",\"confidence_level\":0.95,\"detection_type\":\"fire\",\"ai_metadata\":{\"source\":\"full_simulation\",\"model\":\"YOLO11_fire_detection\",\"confidence\":0.95,\"timestamp\":\"2025-09-01T00:51:41.541144\",\"camera_id\":\"CCTV-001\",\"alert_sent\":true,\"telegram_notification\":true,\"frame_info\":{\"timestamp\":1756659101.5388956,\"frame_width\":640,\"frame_height\":480,\"detection_boxes\":[{\"x\":120,\"y\":80,\"width\":200,\"height\":150,\"confidence\":0.95}]},\"system_version\":\"1.0.0\",\"location\":\"Lantai 1 - Ruang Server\",\"severity\":\"CRITICAL\"}}'),
(48, 'AI_FIRE_1756659101571', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:51:41', '{\"source\":\"ai_detection\",\"confidence_level\":0.95,\"detection_type\":\"fire\",\"ai_metadata\":{\"camera_id\":\"CCTV-001\",\"simulation\":true,\"dashboard_test\":true,\"timestamp\":1756659101.5388956,\"frame_width\":640,\"frame_height\":480,\"detection_boxes\":[{\"x\":120,\"y\":80,\"width\":200,\"height\":150,\"confidence\":0.95}],\"location\":\"Lantai 1 - Ruang Server\",\"severity\":\"CRITICAL\",\"source\":\"full_simulation\"}}'),
(49, 'AI_FIRE_1756659151811', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:52:31', '{\"source\":\"ai_detection\",\"confidence_level\":0.95,\"detection_type\":\"fire\",\"ai_metadata\":{\"source\":\"manual_test\",\"model\":\"YOLO11_fire_detection\",\"confidence\":0.95,\"timestamp\":\"2025-09-01T00:52:31.809322\",\"camera_id\":\"TEST_CAM\",\"alert_sent\":true,\"telegram_notification\":true,\"frame_info\":{\"test\":true,\"timestamp\":1756659151.8069818,\"frame_width\":640,\"frame_height\":480},\"system_version\":\"1.0.0\",\"description\":\"Test emergency from streaming server\"}}'),
(50, 'AI_FIRE_1756659153856', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:52:33', '{\"source\":\"ai_detection\",\"confidence_level\":0.92,\"detection_type\":\"fire\",\"ai_metadata\":{\"camera_id\":\"CCTV-MAIN-001\",\"test\":true,\"integration_test\":true}}'),
(51, 'AI_FIRE_1756659218970', 'created', 'AI Detection: Fire Detected by AI', NULL, '2025-08-31 16:53:38', '{\"source\":\"ai_detection\",\"confidence_level\":0.94,\"detection_type\":\"fire\",\"ai_metadata\":{\"camera_id\":\"DEMO-CAM-001\",\"workflow_test\":true,\"timestamp\":\"2025-09-01T00:53:38.967559\",\"test_description\":\"Complete workflow integration test\"}}'),
(52, 'AI_FIRE_1756659027461', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:54:35', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(53, 'AI_FIRE_1756659101542', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:54:36', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(54, 'AI_FIRE_1756659151811', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:54:36', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(55, 'AI_FIRE_1756659153856', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:54:37', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(56, 'AI_FIRE_1756659101571', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:56:03', '{\"new_status\":\"resolved\",\"responders\":[]}'),
(57, 'AI_FIRE_1756659218970', 'status_updated', 'Status changed to: resolved', 1, '2025-08-31 16:56:03', '{\"new_status\":\"resolved\",\"responders\":[]}');

-- --------------------------------------------------------

--
-- Table structure for table `emergency_types`
--

CREATE TABLE `emergency_types` (
  `id` int NOT NULL,
  `type_code` varchar(20) NOT NULL,
  `type_name` varchar(100) NOT NULL,
  `description` text,
  `color_code` varchar(7) DEFAULT '#ef4444',
  `icon_name` varchar(50) DEFAULT 'Warning',
  `severity` enum('low','medium','high','critical') DEFAULT 'medium',
  `default_protocol` text,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `emergency_types`
--

INSERT INTO `emergency_types` (`id`, `type_code`, `type_name`, `description`, `color_code`, `icon_name`, `severity`, `default_protocol`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'fire', 'Fire Emergency', 'Fire or flames detected by AI system', '#ef4444', 'LocalFireDepartment', 'critical', 'Activate fire alarm, evacuate area, contact fire department', 1, '2025-08-31 03:08:04', '2025-08-31 03:08:04'),
(2, 'smoke', 'Smoke Detection', 'Smoke detected by AI surveillance system', '#6b7280', 'Smoke', 'high', 'Investigate source, prepare evacuation, monitor air quality', 1, '2025-08-31 03:08:04', '2025-08-31 03:08:04'),
(3, 'violence', 'Violence Detection', 'Violent behavior detected by AI analysis', '#dc2626', 'Security', 'critical', 'Alert security team, contact law enforcement, secure area', 1, '2025-08-31 03:08:04', '2025-08-31 03:08:04'),
(4, 'medical', 'Medical Emergency', 'Medical assistance required', '#10b981', 'MedicalServices', 'high', 'Contact medical services, provide first aid, clear access routes', 1, '2025-08-31 03:08:04', '2025-08-31 03:08:04'),
(5, 'security', 'Security Threat', 'General security threat or breach', '#f59e0b', 'Warning', 'medium', 'Alert security team, secure perimeter, investigate threat', 1, '2025-08-31 03:08:04', '2025-08-31 03:08:04');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int NOT NULL,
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
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `category`, `priority`, `action_required`, `action_url`, `action_label`, `is_read`, `read_at`, `expires_at`, `created_at`) VALUES
(1, 1, 'Camera Offline Alert', 'Emergency Exit East camera has gone offline. Maintenance required.', 'warning', 'system', 'high', 1, '/cctv', 'Check Camera', 0, NULL, NULL, '2025-08-14 15:45:19'),
(2, 1, 'Patrol Completed', 'Building Perimeter Check completed successfully by Officer Dedi Setiawan.', 'success', 'patrol', 'low', 0, NULL, NULL, 0, NULL, NULL, '2025-08-14 15:45:19'),
(3, 2, 'Access Denied', 'Unauthorized access attempt detected at Server Room. Investigation required.', 'error', 'security', 'high', 1, '/access-control', 'Review Logs', 0, NULL, NULL, '2025-08-14 15:45:19'),
(4, 1, 'System Maintenance', 'Scheduled system maintenance will begin tonight at 2:00 AM.', 'info', 'system', 'medium', 0, NULL, NULL, 0, NULL, NULL, '2025-08-14 15:45:19'),
(5, 3, 'Emergency Drill', 'Monthly fire drill scheduled for tomorrow at 10:00 AM.', 'info', 'emergency', 'medium', 1, '/emergency-system', 'View Details', 0, NULL, NULL, '2025-08-14 15:45:19');

-- --------------------------------------------------------

--
-- Table structure for table `patrol_logs`
--

CREATE TABLE `patrol_logs` (
  `id` int NOT NULL,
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
  `difficulty_level` enum('easy','medium','hard','extreme') DEFAULT 'medium',
  `priority_level` enum('low','medium','high','critical') DEFAULT 'medium',
  `weather_dependent` tinyint(1) DEFAULT '0',
  `equipment_required` json DEFAULT NULL,
  `safety_notes` text,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `patrol_routes`
--

INSERT INTO `patrol_routes` (`id`, `route_name`, `description`, `checkpoints`, `estimated_duration`, `difficulty_level`, `priority_level`, `weather_dependent`, `equipment_required`, `safety_notes`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Building Perimeter Check', 'Complete perimeter security check of main building including all external access points', '[\"North Entrance\", \"East Parking Area\", \"South Emergency Exit\", \"West Garden Area\", \"Main Entrance\", \"Loading Dock\"]', 45, 'medium', 'high', 0, '[\"Flashlight\", \"Radio\", \"Access Card\", \"Incident Report Form\"]', 'Check all exterior doors, windows, and lighting. Report any suspicious activity immediately.', 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(2, 'Internal Building Security', 'Internal building security check covering all floors and common areas', '[\"Main Lobby\", \"Elevator Banks\", \"Stairwells A-D\", \"Emergency Exits\", \"Restroom Areas\", \"Conference Rooms\"]', 35, 'easy', 'medium', 0, '[\"Master Key\", \"Radio\", \"Flashlight\"]', 'Verify all interior doors are properly secured. Check emergency lighting systems.', 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(3, 'Parking Lot Surveillance', 'Comprehensive security check of all parking areas and vehicle access points', '[\"Parking Area A\", \"Parking Area B\", \"Underground Garage\", \"Visitor Parking\", \"Loading Zone\"]', 30, 'easy', 'medium', 1, '[\"Vehicle Inspection Mirror\", \"Radio\", \"Camera\"]', 'Weather dependent route. Check for unauthorized vehicles and suspicious items.', 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(4, 'Critical Infrastructure', 'High-priority check of critical systems and restricted areas', '[\"Server Room\", \"Electrical Room\", \"Emergency Generator\", \"Security Command Center\", \"Communication Hub\"]', 40, 'medium', 'critical', 0, '[\"Specialized Access Cards\", \"Gas Detector\", \"Temperature Monitor\", \"Radio\"]', 'Restricted access route. Check environmental systems and security equipment status.', 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(5, 'Night Perimeter Patrol', 'Extended nighttime perimeter patrol with enhanced security measures', '[\"North Perimeter\", \"East Perimeter\", \"South Perimeter\", \"West Perimeter\", \"Auxiliary Buildings\", \"Storage Areas\"]', 60, 'hard', 'high', 1, '[\"Night Vision Equipment\", \"Radio\", \"Backup Flashlight\", \"Emergency Beacon\"]', 'Night shift only. Enhanced lighting checks required. Buddy system recommended for isolated areas.', 1, 1, '2025-08-14 15:45:18', '2025-08-14 15:45:18');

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
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `patrol_schedules`
--

INSERT INTO `patrol_schedules` (`id`, `route_id`, `officer_id`, `scheduled_start`, `scheduled_end`, `actual_start`, `actual_end`, `status`, `priority`, `weather_conditions`, `completion_percentage`, `checkpoints_completed`, `total_checkpoints`, `issues_found`, `notes`, `supervisor_notes`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 1, 2, '2025-08-14 08:00:00', '2025-08-14 08:45:00', NULL, NULL, 'scheduled', 'high', NULL, 0.00, 0, 6, 0, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-14 15:45:19'),
(2, 2, 4, '2025-08-14 09:00:00', '2025-08-14 09:35:00', NULL, NULL, 'scheduled', 'medium', NULL, 0.00, 0, 6, 0, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-14 15:45:19'),
(3, 3, 5, '2025-08-14 10:00:00', '2025-08-14 10:30:00', NULL, '2025-08-25 21:58:46', 'completed', 'medium', NULL, 0.00, 0, 5, 0, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-25 21:58:46'),
(4, 4, 7, '2025-08-14 14:00:00', '2025-08-14 14:40:00', NULL, NULL, 'scheduled', '', NULL, 0.00, 0, 5, 0, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-14 15:45:19'),
(5, 5, 6, '2025-08-14 22:00:00', '2025-08-14 23:00:00', '2025-08-25 20:08:14', '2025-08-25 20:16:04', 'completed', 'high', NULL, 0.00, 0, 6, 0, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-25 20:16:04'),
(6, 1, 3, '2025-08-14 16:00:00', '2025-08-14 16:45:00', NULL, NULL, 'scheduled', 'high', NULL, 0.00, 0, 6, 0, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-14 15:45:19'),
(7, 2, 8, '2025-08-14 12:00:00', '2025-08-14 12:35:00', NULL, NULL, 'completed', 'medium', NULL, 0.00, 0, 6, 0, NULL, NULL, 1, 1, '2025-08-14 15:45:19', '2025-08-14 15:45:19'),
(8, 1, 4, '2025-08-25 22:35:14', '2025-08-25 23:35:14', NULL, NULL, 'scheduled', 'medium', NULL, 0.00, 0, 0, 0, 'Test patrol - API debugging', NULL, 1, 1, '2025-08-25 22:35:14', '2025-08-25 22:35:14'),
(9, 1, 1, '2025-08-26 01:36:00', '2025-08-26 02:36:00', '2025-08-25 22:36:35', '2025-08-25 22:36:36', 'completed', 'medium', NULL, 0.00, 0, 0, 0, 'test - Scheduled patrol', NULL, 1, 1, '2025-08-25 22:36:29', '2025-08-25 22:36:36'),
(10, 1, 1, '2025-08-28 23:59:00', '2025-08-29 00:59:00', NULL, NULL, 'scheduled', 'medium', NULL, 0.00, 0, 0, 0, 'test - Scheduled patrol', NULL, 1, 1, '2025-08-28 20:59:43', '2025-08-28 20:59:43');

-- --------------------------------------------------------

--
-- Table structure for table `security_team`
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
-- Dumping data for table `security_team`
--

INSERT INTO `security_team` (`id`, `user_id`, `first_name`, `last_name`, `email`, `phone`, `badge_number`, `position`, `department`, `shift_type`, `rank`, `experience_years`, `certifications`, `emergency_contact`, `emergency_phone`, `status`, `last_status_change`, `current_location`, `current_task`, `hire_date`, `profile_image`, `security_clearance`, `daily_hours`, `overtime_hours`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 2, 'Agriawan', 'Wiranto', 'agriawan.wiranto@security.com', '+62812-3456-7890', 'SEC001', 'Head of Security', 'Central Security', 'day', 'Senior', 10, NULL, 'Emergency Contact 1', '+62812-9999-0001', 'on_duty', '2025-08-14 15:45:18', 'Security Command Center', NULL, '2020-01-15', 'assets/user.png', 'classified', 8.00, 0.00, 1, NULL, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(2, 3, 'Budi', 'Santoso', 'budi.santoso@security.com', '+62813-4567-8901', 'SEC002', 'Security Supervisor', 'Perimeter Security', 'night', 'Supervisor', 7, NULL, 'Emergency Contact 2', '+62813-9999-0002', 'on_duty', '2025-08-14 15:45:18', 'North Building Patrol', NULL, '2021-03-20', 'assets/user.png', 'high', 8.00, 0.00, 1, NULL, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(3, NULL, 'Sari', 'Dewi', 'sari.dewi@security.com', '+62814-5678-9012', 'SEC003', 'Security Officer', 'Building Security', 'day', 'Officer', 3, NULL, 'Emergency Contact 3', '+62814-9999-0003', 'off_duty', '2025-08-14 15:45:18', NULL, NULL, '2022-06-10', 'assets/user.png', 'standard', 8.00, 0.00, 1, NULL, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(4, 4, 'Ahmad', 'Rahman', 'ahmad.rahman@security.com', '+62815-6789-0123', 'SEC004', 'Security Analyst', 'CCTV Monitoring', 'day', 'Analyst', 5, NULL, 'Emergency Contact 4', '+62815-9999-0004', 'on_duty', '2025-08-14 15:45:18', 'CCTV Control Room', NULL, '2021-09-05', 'assets/user.png', 'high', 8.00, 0.00, 1, NULL, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(5, NULL, 'Maya', 'Putri', 'maya.putri@security.com', '+62816-7890-1234', 'SEC005', 'Security Officer', 'Mobile Patrol', 'evening', 'Officer', 4, NULL, 'Emergency Contact 5', '+62816-9999-0005', 'on_patrol', '2025-08-14 15:45:18', 'Building A Perimeter', NULL, '2022-02-28', 'assets/user.png', 'standard', 8.00, 0.00, 1, NULL, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(6, NULL, 'Rudi', 'Hartono', 'rudi.hartono@security.com', '+62817-8901-2345', 'SEC006', 'Security Officer', 'Access Control', 'night', 'Officer', 2, NULL, 'Emergency Contact 6', '+62817-9999-0006', 'on_duty', '2025-08-14 15:45:18', 'Main Gate', NULL, '2023-01-10', 'assets/user.png', 'basic', 8.00, 0.00, 1, NULL, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(7, NULL, 'Rina', 'Susanti', 'rina.susanti@security.com', '+62818-9012-3456', 'SEC007', 'Security Coordinator', 'Emergency Response', 'rotating', 'Coordinator', 6, NULL, 'Emergency Contact 7', '+62818-9999-0007', 'on_duty', '2025-08-14 15:45:18', 'Emergency Command Center', NULL, '2021-11-15', 'assets/user.png', 'high', 8.00, 0.00, 1, NULL, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(8, NULL, 'Dedi', 'Setiawan', 'dedi.setiawan@security.com', '+62819-0123-4567', 'SEC008', 'Security Officer', 'Parking Security', 'day', 'Officer', 1, NULL, 'Emergency Contact 8', '+62819-9999-0008', 'off_duty', '2025-08-14 15:45:18', NULL, NULL, '2023-08-01', 'assets/user.png', 'basic', 8.00, 0.00, 1, NULL, '2025-08-14 15:45:18', '2025-08-14 15:45:18');

-- --------------------------------------------------------

--
-- Table structure for table `system_settings`
--

CREATE TABLE `system_settings` (
  `id` int NOT NULL,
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
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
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
  `role` enum('admin','manager','security','user') DEFAULT 'user',
  `access_level` enum('admin','manager','security','user') DEFAULT 'user',
  `is_active` tinyint(1) DEFAULT '1',
  `profile_image` varchar(255) DEFAULT 'assets/user.png',
  `last_login` timestamp NULL DEFAULT NULL,
  `login_count` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password_hash`, `first_name`, `last_name`, `phone`, `address1`, `address2`, `city`, `zip_code`, `role`, `access_level`, `is_active`, `profile_image`, `last_login`, `login_count`, `created_at`, `updated_at`) VALUES
(1, 'admin security', 'admin@security.com', '$2a$10$cH6FnetMwcZbPkcvcvkw1OoRqfEL5oLtkiKwp7aHM7yo9X1Hsqo2.', 'admin', 'security', '+62 812-3456-7890', NULL, NULL, NULL, NULL, 'admin', 'admin', 1, 'assets/user.png', '2025-08-31 16:52:31', 15, '2025-08-14 15:45:18', '2025-08-31 16:52:31'),
(2, 'Agriawan Iswahyudi', 'admin@securitylagoon.com', '$2a$10$1/JjeaV5NmuJjd4lO6LeGORcxZMw8UfMb0Dup/xLLdUomUdVcKbxe', 'Agriawan', 'Iswahyudi', '+62 812-3456-7890', NULL, NULL, NULL, NULL, 'admin', 'admin', 1, 'assets/user.png', '2025-08-15 12:01:15', 25, '2025-08-14 15:45:18', '2025-08-15 12:13:48'),
(3, 'security_manager', 'manager@security.com', '$2a$10$cH6FnetMwcZbPkcvcvkw1OoRqfEL5oLtkiKwp7aHM7yo9X1Hsqo2.', 'Security', 'Manager', '+62813-0000-0003', NULL, NULL, NULL, NULL, 'manager', 'manager', 1, 'assets/user.png', NULL, 8, '2025-08-14 15:45:18', '2025-08-14 15:45:18'),
(4, 'operator', 'operator@security.com', '$2a$10$cH6FnetMwcZbPkcvcvkw1OoRqfEL5oLtkiKwp7aHM7yo9X1Hsqo2.', 'Security', 'Operator', '+62814-0000-0004', NULL, NULL, NULL, NULL, 'security', 'security', 1, 'assets/user.png', NULL, 12, '2025-08-14 15:45:18', '2025-08-14 15:45:18');

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_active_emergencies`
-- (See below for the actual view)
--
CREATE TABLE `v_active_emergencies` (
`id` int
,`emergency_id` varchar(50)
,`type_code` varchar(20)
,`type_name` varchar(100)
,`color_code` varchar(7)
,`icon_name` varchar(50)
,`title` varchar(200)
,`description` text
,`location` varchar(200)
,`confidence_level` decimal(5,2)
,`severity` enum('low','medium','high','critical')
,`status` enum('active','acknowledged','in_progress','resolved','false_alarm')
,`detected_at` timestamp
,`acknowledged_at` timestamp
,`resolved_at` timestamp
,`responders` text
,`telegram_sent` tinyint(1)
,`whatsapp_sent` tinyint(1)
,`image_path` varchar(500)
,`duration_minutes` bigint
,`created_by_user` int
,`updated_by_user` int
,`created_at` timestamp
,`updated_at` timestamp
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_emergency_stats`
-- (See below for the actual view)
--
CREATE TABLE `v_emergency_stats` (
`type_code` varchar(20)
,`type_name` varchar(100)
,`total_count` bigint
,`active_count` bigint
,`resolved_count` bigint
,`false_alarm_count` bigint
,`avg_resolution_time` decimal(24,4)
,`last_detection` timestamp
);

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
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_access_level` (`access_level_required`);

--
-- Indexes for table `access_logs`
--
ALTER TABLE `access_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_access_point` (`access_point_id`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_security_member` (`security_member_id`),
  ADD KEY `idx_access_time` (`access_time`),
  ADD KEY `idx_granted` (`access_granted`);

--
-- Indexes for table `active_emergencies`
--
ALTER TABLE `active_emergencies`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `emergency_id` (`emergency_id`),
  ADD KEY `idx_emergency_type` (`type_code`),
  ADD KEY `idx_emergency_status` (`status`),
  ADD KEY `idx_emergency_detected` (`detected_at`),
  ADD KEY `idx_emergency_severity` (`severity`);

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_user_action` (`user_id`,`action_type`),
  ADD KEY `idx_module_entity` (`module`,`entity_type`,`entity_id`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `idx_action_type` (`action_type`),
  ADD KEY `idx_severity` (`severity`);

--
-- Indexes for table `cctv_cameras`
--
ALTER TABLE `cctv_cameras`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_location` (`location`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_recording_status` (`recording_status`);

--
-- Indexes for table `cctv_recordings`
--
ALTER TABLE `cctv_recordings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `camera_id` (`camera_id`),
  ADD KEY `idx_camera_time` (`camera_id`,`start_time`),
  ADD KEY `idx_recording_type` (`recording_type`),
  ADD KEY `idx_archived` (`is_archived`);

--
-- Indexes for table `dashboard_stats`
--
ALTER TABLE `dashboard_stats`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_stat_type` (`stat_type`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_date` (`date_recorded`),
  ADD KEY `idx_current` (`is_current`);

--
-- Indexes for table `detection_logs`
--
ALTER TABLE `detection_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_camera_timestamp` (`camera_id`,`timestamp`),
  ADD KEY `idx_detection_type` (`detection_type`);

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
  ADD KEY `idx_triggered_time` (`triggered_at`),
  ADD KEY `idx_severity` (`severity`);

--
-- Indexes for table `emergency_metrics`
--
ALTER TABLE `emergency_metrics`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_metrics_emergency` (`emergency_id`),
  ADD KEY `idx_metrics_type` (`metric_type`),
  ADD KEY `idx_metrics_recorded` (`recorded_at`);

--
-- Indexes for table `emergency_protocols`
--
ALTER TABLE `emergency_protocols`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_emergency_type` (`emergency_type`),
  ADD KEY `idx_priority` (`priority_level`);

--
-- Indexes for table `emergency_response_log`
--
ALTER TABLE `emergency_response_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_log_emergency` (`emergency_id`),
  ADD KEY `idx_log_action` (`action_type`),
  ADD KEY `idx_log_performed` (`performed_at`);

--
-- Indexes for table `emergency_types`
--
ALTER TABLE `emergency_types`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `type_code` (`type_code`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_user_read` (`user_id`,`is_read`),
  ADD KEY `idx_type` (`type`),
  ADD KEY `idx_priority` (`priority`);

--
-- Indexes for table `patrol_logs`
--
ALTER TABLE `patrol_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `schedule_id` (`schedule_id`),
  ADD KEY `logged_by` (`logged_by`),
  ADD KEY `idx_checkpoint` (`checkpoint_name`),
  ADD KEY `idx_status` (`status`);

--
-- Indexes for table `patrol_routes`
--
ALTER TABLE `patrol_routes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_route_name` (`route_name`),
  ADD KEY `idx_difficulty` (`difficulty_level`),
  ADD KEY `idx_priority` (`priority_level`);

--
-- Indexes for table `patrol_schedules`
--
ALTER TABLE `patrol_schedules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `route_id` (`route_id`),
  ADD KEY `officer_id` (`officer_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_officer_date` (`officer_id`,`scheduled_start`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_scheduled_start` (`scheduled_start`);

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
  ADD KEY `idx_shift` (`shift_type`);

--
-- Indexes for table `system_settings`
--
ALTER TABLE `system_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`),
  ADD KEY `updated_by` (`updated_by`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_public` (`is_public`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_username` (`username`),
  ADD KEY `idx_role` (`role`),
  ADD KEY `idx_active` (`is_active`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `access_control_points`
--
ALTER TABLE `access_control_points`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `access_logs`
--
ALTER TABLE `access_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `active_emergencies`
--
ALTER TABLE `active_emergencies`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `cctv_cameras`
--
ALTER TABLE `cctv_cameras`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `cctv_recordings`
--
ALTER TABLE `cctv_recordings`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `dashboard_stats`
--
ALTER TABLE `dashboard_stats`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `detection_logs`
--
ALTER TABLE `detection_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `emergency_alerts`
--
ALTER TABLE `emergency_alerts`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `emergency_metrics`
--
ALTER TABLE `emergency_metrics`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `emergency_protocols`
--
ALTER TABLE `emergency_protocols`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `emergency_response_log`
--
ALTER TABLE `emergency_response_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=58;

--
-- AUTO_INCREMENT for table `emergency_types`
--
ALTER TABLE `emergency_types`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `patrol_logs`
--
ALTER TABLE `patrol_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `patrol_routes`
--
ALTER TABLE `patrol_routes`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `patrol_schedules`
--
ALTER TABLE `patrol_schedules`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `security_team`
--
ALTER TABLE `security_team`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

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

-- --------------------------------------------------------

--
-- Structure for view `v_active_emergencies`
--
DROP TABLE IF EXISTS `v_active_emergencies`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_active_emergencies`  AS SELECT `ae`.`id` AS `id`, `ae`.`emergency_id` AS `emergency_id`, `ae`.`type_code` AS `type_code`, `et`.`type_name` AS `type_name`, `et`.`color_code` AS `color_code`, `et`.`icon_name` AS `icon_name`, `ae`.`title` AS `title`, `ae`.`description` AS `description`, `ae`.`location` AS `location`, `ae`.`confidence_level` AS `confidence_level`, `ae`.`severity` AS `severity`, `ae`.`status` AS `status`, `ae`.`detected_at` AS `detected_at`, `ae`.`acknowledged_at` AS `acknowledged_at`, `ae`.`resolved_at` AS `resolved_at`, `ae`.`responders` AS `responders`, `ae`.`telegram_sent` AS `telegram_sent`, `ae`.`whatsapp_sent` AS `whatsapp_sent`, `ae`.`image_path` AS `image_path`, timestampdiff(MINUTE,`ae`.`detected_at`,coalesce(`ae`.`resolved_at`,now())) AS `duration_minutes`, `ae`.`created_by_user` AS `created_by_user`, `ae`.`updated_by_user` AS `updated_by_user`, `ae`.`created_at` AS `created_at`, `ae`.`updated_at` AS `updated_at` FROM (`active_emergencies` `ae` join `emergency_types` `et` on((`ae`.`type_code` = `et`.`type_code`))) WHERE ((`ae`.`status` in ('active','acknowledged','in_progress')) OR ((`ae`.`status` in ('resolved','false_alarm')) AND (`ae`.`resolved_at` > (now() - interval 2 hour)))) ORDER BY field(`ae`.`severity`,'critical','high','medium','low') ASC, `ae`.`detected_at` DESC ;

-- --------------------------------------------------------

--
-- Structure for view `v_emergency_stats`
--
DROP TABLE IF EXISTS `v_emergency_stats`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_emergency_stats`  AS SELECT `et`.`type_code` AS `type_code`, `et`.`type_name` AS `type_name`, count(`ae`.`id`) AS `total_count`, count((case when (`ae`.`status` = 'active') then 1 end)) AS `active_count`, count((case when (`ae`.`status` = 'resolved') then 1 end)) AS `resolved_count`, count((case when (`ae`.`status` = 'false_alarm') then 1 end)) AS `false_alarm_count`, avg((case when (`ae`.`status` = 'resolved') then timestampdiff(MINUTE,`ae`.`detected_at`,`ae`.`resolved_at`) end)) AS `avg_resolution_time`, max(`ae`.`detected_at`) AS `last_detection` FROM (`emergency_types` `et` left join `active_emergencies` `ae` on((`et`.`type_code` = `ae`.`type_code`))) GROUP BY `et`.`type_code`, `et`.`type_name` ;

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
  ADD CONSTRAINT `access_logs_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `access_logs_ibfk_3` FOREIGN KEY (`security_member_id`) REFERENCES `security_team` (`id`);

--
-- Constraints for table `active_emergencies`
--
ALTER TABLE `active_emergencies`
  ADD CONSTRAINT `active_emergencies_ibfk_1` FOREIGN KEY (`type_code`) REFERENCES `emergency_types` (`type_code`) ON UPDATE CASCADE;

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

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
-- Constraints for table `detection_logs`
--
ALTER TABLE `detection_logs`
  ADD CONSTRAINT `detection_logs_ibfk_1` FOREIGN KEY (`camera_id`) REFERENCES `cctv_cameras` (`id`) ON DELETE CASCADE;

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
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `patrol_logs`
--
ALTER TABLE `patrol_logs`
  ADD CONSTRAINT `patrol_logs_ibfk_1` FOREIGN KEY (`schedule_id`) REFERENCES `patrol_schedules` (`id`),
  ADD CONSTRAINT `patrol_logs_ibfk_2` FOREIGN KEY (`logged_by`) REFERENCES `security_team` (`id`);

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
-- Constraints for table `system_settings`
--
ALTER TABLE `system_settings`
  ADD CONSTRAINT `system_settings_ibfk_1` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
