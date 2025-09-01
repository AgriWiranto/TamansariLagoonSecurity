# 📡 API Documentation

## Overview

Emergency Detection System API menyediakan RESTful endpoints untuk mengelola sistem deteksi emergency real-time, user management, dan notification system.

**Base URL**: `http://localhost:5000/api`

**Authentication**: Bearer Token (JWT)

## Table of Contents

- [Authentication](#authentication)
- [Emergency Management](#emergency-management)
- [User Management](#user-management)
- [Patrol System](#patrol-system)
- [Dashboard Analytics](#dashboard-analytics)
- [Notification System](#notification-system)
- [File Upload](#file-upload)
- [WebSocket Events](#websocket-events)
- [Error Handling](#error-handling)

## Authentication

### POST /auth/login

Authenticate user and receive JWT token.

**Request:**
```json
{
  "email": "admin@emergency.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Administrator",
      "email": "admin@emergency.com",
      "role": "admin",
      "created_at": "2025-01-01T00:00:00.000Z"
    }
  }
}
```

**Status Codes:**
- `200`: Success
- `400`: Invalid request
- `401`: Invalid credentials
- `429`: Too many requests

### POST /auth/register

Register a new user (Admin only).

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@emergency.com",
  "password": "securePassword123",
  "role": "security"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 2,
    "name": "John Doe",
    "email": "john@emergency.com",
    "role": "security",
    "created_at": "2025-09-01T10:30:00.000Z"
  }
}
```

### POST /auth/logout

Logout current user and invalidate token.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### GET /auth/me

Get current user information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Administrator",
    "email": "admin@emergency.com",
    "role": "admin",
    "created_at": "2025-01-01T00:00:00.000Z",
    "last_login": "2025-09-01T10:00:00.000Z"
  }
}
```

## Emergency Management

### GET /emergencies

Get all emergencies with optional filtering.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status`: Filter by status (`active`, `resolved`, `false_alarm`)
- `type`: Filter by type (`fire`, `smoke`, `violence`)
- `limit`: Number of records (default: 50)
- `offset`: Pagination offset
- `start_date`: Filter from date (YYYY-MM-DD)
- `end_date`: Filter to date (YYYY-MM-DD)

**Example Request:**
```
GET /api/emergencies?status=active&type=fire&limit=10
```

**Response:**
```json
{
  "success": true,
  "data": {
    "emergencies": [
      {
        "id": 1,
        "type": "fire",
        "status": "active",
        "location": "Building A - Floor 2",
        "camera_location": "Main Hallway Camera 1",
        "detected_at": "2025-09-01T10:30:00.000Z",
        "confidence": 0.95,
        "image_url": "/uploads/emergencies/emergency_1.jpg",
        "created_by_user": null,
        "resolved_by": null,
        "resolved_at": null,
        "notes": null,
        "priority": "high"
      }
    ],
    "pagination": {
      "total": 1,
      "limit": 10,
      "offset": 0,
      "total_pages": 1,
      "current_page": 1
    }
  }
}
```

### GET /emergencies/:id

Get specific emergency details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "type": "fire",
    "status": "active",
    "location": "Building A - Floor 2",
    "camera_location": "Main Hallway Camera 1",
    "detected_at": "2025-09-01T10:30:00.000Z",
    "confidence": 0.95,
    "image_url": "/uploads/emergencies/emergency_1.jpg",
    "created_by_user": null,
    "resolved_by": null,
    "resolved_at": null,
    "notes": null,
    "priority": "high",
    "response_time": null,
    "detection_metadata": {
      "model_version": "yolo11n",
      "detection_coordinates": {
        "x": 100,
        "y": 150,
        "width": 200,
        "height": 180
      }
    }
  }
}
```

### POST /emergencies

Create new emergency (usually called by detection system).

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "type": "fire",
  "location": "Building A - Floor 2",
  "camera_location": "Main Hallway Camera 1",
  "confidence": 0.95,
  "image_path": "/uploads/detection_123456789.jpg",
  "priority": "high",
  "detection_metadata": {
    "model_version": "yolo11n",
    "detection_coordinates": {
      "x": 100,
      "y": 150,
      "width": 200,
      "height": 180
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Emergency created successfully",
  "data": {
    "id": 2,
    "type": "fire",
    "status": "active",
    "location": "Building A - Floor 2",
    "camera_location": "Main Hallway Camera 1",
    "detected_at": "2025-09-01T11:00:00.000Z",
    "confidence": 0.95,
    "image_url": "/uploads/detection_123456789.jpg",
    "priority": "high"
  }
}
```

### PUT /emergencies/:id/status

Update emergency status.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "status": "resolved",
  "notes": "False alarm - steam from kitchen exhaust",
  "resolution_action": "investigated_and_cleared"
}
```

**Allowed Status Values:**
- `active`: Emergency is ongoing
- `resolved`: Emergency has been resolved
- `false_alarm`: Confirmed false positive

**Response:**
```json
{
  "success": true,
  "message": "Emergency status updated successfully",
  "data": {
    "id": 1,
    "status": "resolved",
    "resolved_by": 1,
    "resolved_at": "2025-09-01T11:15:00.000Z",
    "notes": "False alarm - steam from kitchen exhaust",
    "response_time": "00:15:00"
  }
}
```

### GET /emergencies/statistics

Get emergency statistics and analytics.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `period`: Time period (`today`, `week`, `month`, `year`)
- `start_date`: Custom start date
- `end_date`: Custom end date

**Response:**
```json
{
  "success": true,
  "data": {
    "total_emergencies": 45,
    "active_emergencies": 2,
    "resolved_emergencies": 40,
    "false_alarms": 3,
    "average_response_time": "00:08:30",
    "by_type": {
      "fire": 15,
      "smoke": 25,
      "violence": 5
    },
    "by_location": {
      "Building A": 30,
      "Building B": 15
    },
    "response_times": {
      "fastest": "00:02:15",
      "slowest": "00:25:30",
      "average": "00:08:30"
    }
  }
}
```

## User Management

### GET /users

Get all users (Admin only).

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `role`: Filter by role (`admin`, `security`, `viewer`)
- `status`: Filter by status (`active`, `inactive`)
- `limit`: Number of records
- `offset`: Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": 1,
        "name": "Administrator",
        "email": "admin@emergency.com",
        "role": "admin",
        "status": "active",
        "created_at": "2025-01-01T00:00:00.000Z",
        "last_login": "2025-09-01T10:00:00.000Z",
        "login_count": 125
      },
      {
        "id": 2,
        "name": "John Doe",
        "email": "john@emergency.com",
        "role": "security",
        "status": "active",
        "created_at": "2025-02-01T00:00:00.000Z",
        "last_login": "2025-09-01T09:30:00.000Z",
        "login_count": 89
      }
    ],
    "pagination": {
      "total": 2,
      "limit": 50,
      "offset": 0
    }
  }
}
```

### POST /users

Create new user (Admin only).

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Jane Smith",
  "email": "jane@emergency.com",
  "password": "securePassword123",
  "role": "security",
  "phone": "+1234567890",
  "department": "Security Team A"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": 3,
    "name": "Jane Smith",
    "email": "jane@emergency.com",
    "role": "security",
    "status": "active",
    "phone": "+1234567890",
    "department": "Security Team A",
    "created_at": "2025-09-01T11:30:00.000Z"
  }
}
```

### PUT /users/:id

Update user information.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Jane Smith Updated",
  "phone": "+1234567891",
  "department": "Security Team B",
  "status": "active"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "id": 3,
    "name": "Jane Smith Updated",
    "email": "jane@emergency.com",
    "phone": "+1234567891",
    "department": "Security Team B",
    "updated_at": "2025-09-01T12:00:00.000Z"
  }
}
```

### DELETE /users/:id

Delete user (Admin only).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

### PUT /users/:id/password

Change user password.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "current_password": "oldPassword123",
  "new_password": "newSecurePassword456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

## Patrol System

### GET /patrols

Get all patrols.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status`: Filter by status (`scheduled`, `in_progress`, `completed`, `missed`)
- `user_id`: Filter by assigned user
- `date`: Filter by date (YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Night Security Round",
      "description": "Check all building entrances and emergency exits",
      "assigned_to": 2,
      "assigned_user_name": "John Doe",
      "scheduled_start": "2025-09-01T22:00:00.000Z",
      "scheduled_end": "2025-09-01T23:00:00.000Z",
      "actual_start": "2025-09-01T22:05:00.000Z",
      "actual_end": "2025-09-01T22:55:00.000Z",
      "status": "completed",
      "locations": [
        "Main Entrance",
        "Emergency Exit A",
        "Emergency Exit B",
        "Parking Area"
      ],
      "notes": "All areas checked - no issues found",
      "created_at": "2025-09-01T10:00:00.000Z"
    }
  ]
}
```

### POST /patrols

Create new patrol.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "title": "Morning Security Check",
  "description": "Check all areas for overnight incidents",
  "assigned_to": 2,
  "scheduled_start": "2025-09-02T08:00:00.000Z",
  "scheduled_end": "2025-09-02T09:00:00.000Z",
  "locations": [
    "Main Entrance",
    "Server Room",
    "Storage Area"
  ],
  "priority": "normal"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Patrol created successfully",
  "data": {
    "id": 2,
    "title": "Morning Security Check",
    "status": "scheduled",
    "assigned_to": 2,
    "scheduled_start": "2025-09-02T08:00:00.000Z",
    "created_at": "2025-09-01T12:00:00.000Z"
  }
}
```

### PUT /patrols/:id/start

Start patrol (mark as in progress).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Patrol started successfully",
  "data": {
    "id": 2,
    "status": "in_progress",
    "actual_start": "2025-09-02T08:05:00.000Z"
  }
}
```

### PUT /patrols/:id/complete

Complete patrol.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "notes": "All areas checked successfully",
  "incidents_found": false,
  "completion_data": {
    "locations_checked": [
      "Main Entrance",
      "Server Room", 
      "Storage Area"
    ],
    "issues_noted": []
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Patrol completed successfully",
  "data": {
    "id": 2,
    "status": "completed",
    "actual_end": "2025-09-02T08:50:00.000Z",
    "duration": "00:45:00",
    "notes": "All areas checked successfully"
  }
}
```

## Dashboard Analytics

### GET /dashboard/stats

Get dashboard statistics.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "system_status": {
      "overall_status": "operational",
      "active_cameras": 8,
      "total_cameras": 10,
      "detection_system_status": "online",
      "database_status": "healthy"
    },
    "emergency_stats": {
      "total_today": 3,
      "active_now": 1,
      "resolved_today": 2,
      "average_response_time": "00:05:30"
    },
    "patrol_stats": {
      "scheduled_today": 6,
      "completed_today": 4,
      "in_progress": 1,
      "missed": 1
    },
    "user_stats": {
      "total_users": 12,
      "active_users": 10,
      "online_now": 3
    },
    "recent_activities": [
      {
        "type": "emergency",
        "message": "Fire detected in Building A",
        "timestamp": "2025-09-01T11:30:00.000Z",
        "severity": "high"
      },
      {
        "type": "patrol",
        "message": "Night patrol completed by John Doe",
        "timestamp": "2025-09-01T11:00:00.000Z",
        "severity": "info"
      }
    ]
  }
}
```

### GET /dashboard/chart-data

Get data for dashboard charts.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `period`: Time period (`24h`, `7d`, `30d`)
- `chart_type`: Type of chart (`emergencies_by_hour`, `response_times`, `detection_accuracy`)

**Response:**
```json
{
  "success": true,
  "data": {
    "emergencies_by_hour": [
      {"hour": "00:00", "count": 1},
      {"hour": "01:00", "count": 0},
      {"hour": "02:00", "count": 2},
      {"hour": "03:00", "count": 0}
    ],
    "emergencies_by_type": [
      {"type": "fire", "count": 15, "percentage": 45.5},
      {"type": "smoke", "count": 12, "percentage": 36.4},
      {"type": "violence", "count": 6, "percentage": 18.1}
    ],
    "response_times": [
      {"date": "2025-09-01", "avg_time": 8.5, "target": 10},
      {"date": "2025-08-31", "avg_time": 6.2, "target": 10}
    ]
  }
}
```

## Notification System

### GET /notifications

Get user notifications.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `unread_only`: Show only unread notifications (boolean)
- `type`: Filter by type (`emergency`, `system`, `patrol`)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": "emergency",
      "title": "New Fire Detection",
      "message": "Fire detected in Building A - Floor 2",
      "is_read": false,
      "created_at": "2025-09-01T11:30:00.000Z",
      "related_emergency_id": 1,
      "priority": "high"
    },
    {
      "id": 2,
      "type": "system",
      "title": "System Maintenance",
      "message": "Scheduled maintenance completed successfully",
      "is_read": true,
      "created_at": "2025-09-01T10:00:00.000Z",
      "priority": "info"
    }
  ]
}
```

### PUT /notifications/:id/read

Mark notification as read.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

### PUT /notifications/mark-all-read

Mark all notifications as read.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "All notifications marked as read"
}
```

## File Upload

### POST /upload/emergency-image

Upload emergency detection image.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request:**
```
Form Data:
- file: [image file]
- emergency_id: 1 (optional)
- camera_id: "camera_1"
```

**Response:**
```json
{
  "success": true,
  "message": "Image uploaded successfully",
  "data": {
    "filename": "emergency_20250901_113000.jpg",
    "path": "/uploads/emergencies/emergency_20250901_113000.jpg",
    "size": 245760,
    "mimetype": "image/jpeg"
  }
}
```

### POST /upload/profile-image

Upload user profile image.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request:**
```
Form Data:
- file: [image file]
```

**Response:**
```json
{
  "success": true,
  "message": "Profile image uploaded successfully",
  "data": {
    "filename": "profile_user_1.jpg",
    "path": "/uploads/profiles/profile_user_1.jpg",
    "url": "http://localhost:5000/uploads/profiles/profile_user_1.jpg"
  }
}
```

## WebSocket Events

The API supports real-time communication via WebSocket for live updates.

**Connection URL**: `ws://localhost:5000`

### Client Events

#### authenticate
```json
{
  "event": "authenticate",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### join_room
```json
{
  "event": "join_room",
  "data": {
    "room": "dashboard"
  }
}
```

### Server Events

#### emergency_created
```json
{
  "event": "emergency_created",
  "data": {
    "id": 1,
    "type": "fire",
    "location": "Building A - Floor 2",
    "detected_at": "2025-09-01T11:30:00.000Z",
    "confidence": 0.95
  }
}
```

#### emergency_updated
```json
{
  "event": "emergency_updated",
  "data": {
    "id": 1,
    "status": "resolved",
    "resolved_by": 2,
    "resolved_at": "2025-09-01T11:45:00.000Z"
  }
}
```

#### system_status
```json
{
  "event": "system_status",
  "data": {
    "cameras_online": 8,
    "detection_system": "online",
    "last_heartbeat": "2025-09-01T11:30:00.000Z"
  }
}
```

## Error Handling

### Standard Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "message": "Email is required"
    }
  },
  "timestamp": "2025-09-01T11:30:00.000Z",
  "path": "/api/users"
}
```

### HTTP Status Codes

- **200**: Success
- **201**: Created
- **400**: Bad Request
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **409**: Conflict
- **422**: Validation Error
- **429**: Too Many Requests
- **500**: Internal Server Error

### Error Codes

- `VALIDATION_ERROR`: Input validation failed
- `AUTHENTICATION_ERROR`: Authentication failed
- `AUTHORIZATION_ERROR`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `DUPLICATE_ENTRY`: Resource already exists
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `INTERNAL_ERROR`: Server error

### Rate Limiting

API endpoints are rate limited:

- **Authentication**: 5 requests per minute
- **Emergency Creation**: 10 requests per minute
- **General API**: 100 requests per minute

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1630512000
```

## Testing

### Using cURL

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@emergency.com","password":"admin123"}'

# Get emergencies
curl -X GET http://localhost:5000/api/emergencies \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create emergency
curl -X POST http://localhost:5000/api/emergencies \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"fire","location":"Test Location","confidence":0.95}'
```

### Using Postman

Import the Postman collection from `/docs/postman/Emergency_Detection_API.postman_collection.json`

### Environment Variables

```json
{
  "baseUrl": "http://localhost:5000/api",
  "token": "{{authToken}}",
  "userId": "1"
}
```
