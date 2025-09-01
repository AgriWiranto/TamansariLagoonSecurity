# 🤝 Contributing Guide

Terima kasih atas minat Anda untuk berkontribusi pada Real-Time Emergency Detection & Security Management System! Dokumen ini akan memandu Anda melalui proses kontribusi.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Contribution Workflow](#contribution-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Documentation Guidelines](#documentation-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)
- [Community Guidelines](#community-guidelines)

## 📜 Code of Conduct

### Our Pledge

Kami berkomitmen untuk membuat partisipasi dalam proyek ini menjadi pengalaman yang bebas dari pelecehan untuk semua orang, tanpa memandang usia, ukuran tubuh, disabilitas, etnis, identitas dan ekspresi gender, tingkat pengalaman, kebangsaan, penampilan pribadi, ras, agama, atau identitas dan orientasi seksual.

### Our Standards

Contoh perilaku yang berkontribusi pada lingkungan yang positif:

- Menggunakan bahasa yang ramah dan inklusif
- Menghormati sudut pandang dan pengalaman yang berbeda
- Menerima kritik konstruktif dengan baik
- Fokus pada yang terbaik untuk komunitas
- Menunjukkan empati terhadap anggota komunitas lainnya

### Enforcement

Laporan perilaku yang tidak dapat diterima dapat dilaporkan ke [your-email@domain.com]. Semua keluhan akan ditinjau dan diselidiki dan akan menghasilkan respons yang dianggap perlu dan sesuai dengan keadaan.

## 🚀 Getting Started

### Prerequisites

Sebelum berkontribusi, pastikan Anda memiliki:

- Git dan GitHub account
- Node.js 18+ dan npm
- Python 3.8+ dan pip
- MySQL 8.0+
- Pemahaman dasar tentang:
  - JavaScript/React
  - Node.js/Express
  - Python/OpenCV
  - MySQL/SQL
  - RESTful APIs

### Areas for Contribution

Kami menyambut kontribusi dalam berbagai area:

**🔥 Core Features:**
- Emergency detection algorithms
- Real-time notification system
- Dashboard improvements
- API enhancements

**🤖 AI/ML:**
- YOLO model improvements
- New detection types
- Performance optimizations
- Accuracy improvements

**🖥️ Frontend:**
- UI/UX improvements
- New components
- Mobile responsiveness
- Accessibility features

**⚙️ Backend:**
- API endpoints
- Database optimizations
- Security enhancements
- Performance improvements

**📱 Integrations:**
- New notification channels
- Third-party integrations
- IoT device support
- Cloud services

**📚 Documentation:**
- Code documentation
- User guides
- API documentation
- Translation

**🧪 Testing:**
- Unit tests
- Integration tests
- End-to-end tests
- Performance tests

## 💻 Development Setup

### 1. Fork and Clone

```bash
# Fork repository di GitHub, kemudian clone
git clone https://github.com/YOUR_USERNAME/Real-Time-Emergency-Detection-System.git
cd Real-Time-Emergency-Detection-System

# Add upstream remote
git remote add upstream https://github.com/ORIGINAL_OWNER/Real-Time-Emergency-Detection-System.git
```

### 2. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Setup Python environment
cd Real-Time-Smoke-Fire-Detection-YOLO11
python -m venv venv
source venv/bin/activate  # Linux/macOS
# or
venv\Scripts\activate     # Windows
pip install -r requirements.txt
cd ..
```

### 3. Environment Setup

```bash
# Copy environment files
cp .env.example .env
cp backend/.env.example backend/.env

# Edit environment files with your configuration
```

### 4. Database Setup

```bash
# Create development database
mysql -u root -p -e "CREATE DATABASE emergency_system_dev;"

# Import schema
mysql -u root -p emergency_system_dev < database/complete_emergency_setup.sql

# Update backend/.env with database credentials
```

### 5. Start Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm start

# Terminal 3 - YOLO Detection (optional for frontend work)
cd Real-Time-Smoke-Fire-Detection-YOLO11
source venv/bin/activate
python detect.py
```

## 🔄 Contribution Workflow

### 1. Create Feature Branch

```bash
# Ensure you're on main branch
git checkout main

# Pull latest changes
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name

# Or for bug fixes
git checkout -b fix/issue-description

# Or for documentation
git checkout -b docs/documentation-improvement
```

### 2. Make Changes

- Ikuti coding standards yang ditetapkan
- Tulis kode yang clean dan terdokumentasi
- Tambahkan tests untuk fitur baru
- Update dokumentasi jika diperlukan

### 3. Commit Changes

```bash
# Stage changes
git add .

# Commit with descriptive message
git commit -m "feat: add emergency alert sound notification

- Add audio notification for emergency alerts
- Add user preference for sound settings
- Update dashboard to show sound status
- Add tests for audio functionality

Closes #123"
```

### 4. Push and Create PR

```bash
# Push to your fork
git push origin feature/your-feature-name

# Create Pull Request di GitHub
```

## 📝 Coding Standards

### JavaScript/React Standards

#### Code Style

```javascript
// Use ES6+ features
const emergencyTypes = ['fire', 'smoke', 'violence'];

// Prefer const/let over var
const apiUrl = process.env.REACT_APP_API_URL;
let currentUser = null;

// Use descriptive names
const fetchActiveEmergencies = async () => {
  try {
    const response = await api.get('/emergencies?status=active');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch active emergencies:', error);
    throw error;
  }
};

// Arrow functions for short functions
const getEmergencyIcon = (type) => {
  const icons = {
    fire: <FireIcon />,
    smoke: <SmokeIcon />,
    violence: <WarningIcon />
  };
  return icons[type] || <AlertIcon />;
};
```

#### React Component Standards

```jsx
// Use functional components with hooks
import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';

const EmergencyCard = ({ emergency, onStatusUpdate, className }) => {
  const [isUpdating, setIsUpdating] = useState(false);

  // Memoize callbacks
  const handleStatusUpdate = useCallback(async (newStatus) => {
    setIsUpdating(true);
    try {
      await onStatusUpdate(emergency.id, newStatus);
    } catch (error) {
      console.error('Failed to update emergency status:', error);
    } finally {
      setIsUpdating(false);
    }
  }, [emergency.id, onStatusUpdate]);

  return (
    <Card className={className}>
      <CardContent>
        <Typography variant="h6">
          {emergency.type} Emergency
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Location: {emergency.location}
        </Typography>
        <Button 
          onClick={() => handleStatusUpdate('resolved')}
          disabled={isUpdating}
          variant="contained"
          color="primary"
        >
          {isUpdating ? 'Updating...' : 'Mark Resolved'}
        </Button>
      </CardContent>
    </Card>
  );
};

// PropTypes for type checking
EmergencyCard.propTypes = {
  emergency: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string.isRequired,
    location: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired
  }).isRequired,
  onStatusUpdate: PropTypes.func.isRequired,
  className: PropTypes.string
};

EmergencyCard.defaultProps = {
  className: ''
};

export default EmergencyCard;
```

### Node.js/Express Standards

```javascript
// Use async/await
const express = require('express');
const { body, validationResult } = require('express-validator');
const Emergency = require('../models/Emergency');
const logger = require('../utils/logger');

const router = express.Router();

// Input validation middleware
const validateEmergency = [
  body('type').isIn(['fire', 'smoke', 'violence']).withMessage('Invalid emergency type'),
  body('location').isLength({ min: 1 }).withMessage('Location is required'),
  body('confidence').isFloat({ min: 0, max: 1 }).withMessage('Confidence must be between 0 and 1')
];

// Error handling
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Route handler
router.post('/emergencies', validateEmergency, handleValidationErrors, async (req, res, next) => {
  try {
    const { type, location, confidence, image_path } = req.body;

    const emergency = await Emergency.create({
      type,
      location,
      confidence,
      image_path,
      status: 'active',
      created_at: new Date()
    });

    logger.info('Emergency created', { emergencyId: emergency.id, type, location });

    res.status(201).json({
      success: true,
      message: 'Emergency created successfully',
      data: emergency
    });
  } catch (error) {
    logger.error('Failed to create emergency', { error: error.message, stack: error.stack });
    next(error);
  }
});

module.exports = router;
```

### Python Standards

```python
"""
Emergency detection module using YOLO v11.

This module handles real-time object detection for emergency situations
including fire, smoke, and violence detection.
"""

import cv2
import numpy as np
from typing import List, Dict, Optional, Tuple
from dataclasses import dataclass
from ultralytics import YOLO


@dataclass
class Detection:
    """Represents a detection result."""
    type: str
    confidence: float
    bbox: Tuple[int, int, int, int]
    timestamp: str


class EmergencyDetector:
    """Main class for emergency detection using YOLO."""

    def __init__(self, model_configs: Dict[str, str], confidence_threshold: float = 0.7):
        """
        Initialize the detector.
        
        Args:
            model_configs: Dictionary mapping detection types to model paths
            confidence_threshold: Minimum confidence for valid detections
        """
        self.models = {}
        self.confidence_threshold = confidence_threshold
        
        for detection_type, model_path in model_configs.items():
            try:
                self.models[detection_type] = YOLO(model_path)
            except Exception as e:
                print(f"Failed to load {detection_type} model: {e}")

    def detect_emergencies(self, frame: np.ndarray) -> List[Detection]:
        """
        Detect emergencies in a video frame.
        
        Args:
            frame: Input video frame
            
        Returns:
            List of detected emergencies
        """
        detections = []
        
        for detection_type, model in self.models.items():
            try:
                results = model(frame, conf=self.confidence_threshold)
                
                for result in results:
                    if result.boxes is not None:
                        for box in result.boxes:
                            detection = Detection(
                                type=detection_type,
                                confidence=float(box.conf),
                                bbox=tuple(map(int, box.xyxy[0])),
                                timestamp=self._get_current_timestamp()
                            )
                            detections.append(detection)
            except Exception as e:
                print(f"Error in {detection_type} detection: {e}")
        
        return detections

    def _get_current_timestamp(self) -> str:
        """Get current timestamp in ISO format."""
        from datetime import datetime
        return datetime.now().isoformat()
```

### Database Standards

```sql
-- Use consistent naming conventions
-- Tables: lowercase with underscores
-- Columns: lowercase with underscores
-- Indexes: idx_table_column format

-- Always include created_at and updated_at
CREATE TABLE active_emergencies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    type ENUM('fire', 'smoke', 'violence') NOT NULL,
    status ENUM('active', 'resolved', 'false_alarm') DEFAULT 'active',
    location VARCHAR(255) NOT NULL,
    confidence DECIMAL(3,2) NOT NULL,
    image_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for performance
    INDEX idx_status_created (status, created_at),
    INDEX idx_type_location (type, location(50))
);

-- Use meaningful constraints
ALTER TABLE active_emergencies 
ADD CONSTRAINT chk_confidence 
CHECK (confidence >= 0.0 AND confidence <= 1.0);
```

## 🧪 Testing Guidelines

### Frontend Testing

```javascript
// EmergencyCard.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import EmergencyCard from '../EmergencyCard';

const theme = createTheme();

const renderWithTheme = (component) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('EmergencyCard', () => {
  const mockEmergency = {
    id: 1,
    type: 'fire',
    location: 'Building A - Floor 2',
    status: 'active',
    confidence: 0.95,
    created_at: '2025-09-01T10:30:00Z'
  };

  const mockOnStatusUpdate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders emergency information correctly', () => {
    renderWithTheme(
      <EmergencyCard 
        emergency={mockEmergency} 
        onStatusUpdate={mockOnStatusUpdate} 
      />
    );

    expect(screen.getByText('fire Emergency')).toBeInTheDocument();
    expect(screen.getByText('Location: Building A - Floor 2')).toBeInTheDocument();
  });

  it('calls onStatusUpdate when resolve button is clicked', async () => {
    renderWithTheme(
      <EmergencyCard 
        emergency={mockEmergency} 
        onStatusUpdate={mockOnStatusUpdate} 
      />
    );

    const resolveButton = screen.getByText('Mark Resolved');
    fireEvent.click(resolveButton);

    await waitFor(() => {
      expect(mockOnStatusUpdate).toHaveBeenCalledWith(1, 'resolved');
    });
  });

  it('shows loading state when updating', async () => {
    mockOnStatusUpdate.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
    
    renderWithTheme(
      <EmergencyCard 
        emergency={mockEmergency} 
        onStatusUpdate={mockOnStatusUpdate} 
      />
    );

    const resolveButton = screen.getByText('Mark Resolved');
    fireEvent.click(resolveButton);

    expect(screen.getByText('Updating...')).toBeInTheDocument();
    expect(resolveButton).toBeDisabled();
  });
});
```

### Backend Testing

```javascript
// emergencies.test.js
const request = require('supertest');
const app = require('../app');
const db = require('../config/database');

describe('Emergency Endpoints', () => {
  let authToken;

  beforeAll(async () => {
    // Setup test database
    await db.query('DELETE FROM active_emergencies');
    
    // Get auth token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@emergency.com',
        password: 'testpassword'
      });
    
    authToken = loginResponse.body.data.token;
  });

  afterAll(async () => {
    // Cleanup
    await db.query('DELETE FROM active_emergencies');
    await db.end();
  });

  describe('POST /api/emergencies', () => {
    it('should create a new emergency', async () => {
      const emergencyData = {
        type: 'fire',
        location: 'Test Location',
        confidence: 0.95,
        image_path: '/test/image.jpg'
      };

      const response = await request(app)
        .post('/api/emergencies')
        .set('Authorization', `Bearer ${authToken}`)
        .send(emergencyData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.type).toBe('fire');
      expect(response.body.data.location).toBe('Test Location');
    });

    it('should return 400 for invalid emergency type', async () => {
      const invalidData = {
        type: 'invalid_type',
        location: 'Test Location',
        confidence: 0.95
      };

      const response = await request(app)
        .post('/api/emergencies')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });

    it('should return 401 without auth token', async () => {
      const emergencyData = {
        type: 'fire',
        location: 'Test Location',
        confidence: 0.95
      };

      await request(app)
        .post('/api/emergencies')
        .send(emergencyData)
        .expect(401);
    });
  });

  describe('GET /api/emergencies', () => {
    beforeEach(async () => {
      // Insert test data
      await db.query(`
        INSERT INTO active_emergencies (type, location, confidence, status)
        VALUES ('fire', 'Test Location 1', 0.95, 'active'),
               ('smoke', 'Test Location 2', 0.85, 'resolved')
      `);
    });

    afterEach(async () => {
      await db.query('DELETE FROM active_emergencies');
    });

    it('should return all emergencies', async () => {
      const response = await request(app)
        .get('/api/emergencies')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.emergencies).toHaveLength(2);
    });

    it('should filter by status', async () => {
      const response = await request(app)
        .get('/api/emergencies?status=active')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.emergencies).toHaveLength(1);
      expect(response.body.data.emergencies[0].status).toBe('active');
    });
  });
});
```

### Python Testing

```python
# test_detector.py
import unittest
import numpy as np
from unittest.mock import Mock, patch
from emergency_detector import EmergencyDetector, Detection


class TestEmergencyDetector(unittest.TestCase):
    """Test cases for EmergencyDetector class."""

    def setUp(self):
        """Set up test fixtures."""
        self.model_configs = {
            'fire': 'models/fire_model.pt',
            'smoke': 'models/smoke_model.pt'
        }
        
        with patch('emergency_detector.YOLO'):
            self.detector = EmergencyDetector(self.model_configs, confidence_threshold=0.7)

    def test_initialization(self):
        """Test detector initialization."""
        self.assertEqual(len(self.detector.models), 2)
        self.assertEqual(self.detector.confidence_threshold, 0.7)

    @patch('emergency_detector.YOLO')
    def test_detect_emergencies_with_detections(self, mock_yolo):
        """Test detection with valid results."""
        # Mock YOLO results
        mock_box = Mock()
        mock_box.conf = 0.85
        mock_box.xyxy = [[100, 100, 200, 200]]
        
        mock_result = Mock()
        mock_result.boxes = [mock_box]
        
        mock_model = Mock()
        mock_model.return_value = [mock_result]
        
        self.detector.models['fire'] = mock_model
        
        # Test frame
        test_frame = np.zeros((480, 640, 3), dtype=np.uint8)
        
        detections = self.detector.detect_emergencies(test_frame)
        
        self.assertEqual(len(detections), 1)
        self.assertEqual(detections[0].type, 'fire')
        self.assertEqual(detections[0].confidence, 0.85)
        self.assertEqual(detections[0].bbox, (100, 100, 200, 200))

    def test_detect_emergencies_no_detections(self):
        """Test detection with no results."""
        mock_model = Mock()
        mock_model.return_value = []
        
        self.detector.models['fire'] = mock_model
        
        test_frame = np.zeros((480, 640, 3), dtype=np.uint8)
        
        detections = self.detector.detect_emergencies(test_frame)
        
        self.assertEqual(len(detections), 0)

    def test_confidence_threshold(self):
        """Test confidence threshold filtering."""
        # Mock low confidence detection
        mock_box = Mock()
        mock_box.conf = 0.5  # Below threshold
        mock_box.xyxy = [[100, 100, 200, 200]]
        
        mock_result = Mock()
        mock_result.boxes = [mock_box]
        
        mock_model = Mock()
        mock_model.return_value = [mock_result]
        
        self.detector.models['fire'] = mock_model
        
        test_frame = np.zeros((480, 640, 3), dtype=np.uint8)
        
        # Should not detect due to low confidence
        detections = self.detector.detect_emergencies(test_frame)
        
        # Detection will still occur as YOLO handles confidence filtering
        # This test verifies the confidence value is passed correctly
        mock_model.assert_called_with(test_frame, conf=0.7)


if __name__ == '__main__':
    unittest.main()
```

### Running Tests

```bash
# Frontend tests
npm test

# Backend tests
cd backend
npm test

# Python tests
cd Real-Time-Smoke-Fire-Detection-YOLO11
source venv/bin/activate
python -m pytest tests/

# Coverage reports
npm run test:coverage
```

## 📚 Documentation Guidelines

### Code Documentation

```javascript
/**
 * Fetches active emergencies from the API with optional filtering.
 * 
 * @param {Object} filters - Filter options
 * @param {string} [filters.status] - Emergency status to filter by
 * @param {string} [filters.type] - Emergency type to filter by
 * @param {number} [filters.limit=50] - Maximum number of results
 * @param {number} [filters.offset=0] - Pagination offset
 * @returns {Promise<Object>} Promise resolving to emergencies data
 * @throws {Error} When API request fails
 * 
 * @example
 * // Get all active fire emergencies
 * const emergencies = await fetchActiveEmergencies({
 *   status: 'active',
 *   type: 'fire',
 *   limit: 10
 * });
 */
const fetchActiveEmergencies = async (filters = {}) => {
  const params = new URLSearchParams();
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      params.append(key, value);
    }
  });

  try {
    const response = await api.get(`/emergencies?${params}`);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch emergencies:', error);
    throw new Error(`Emergency fetch failed: ${error.message}`);
  }
};
```

### API Documentation

```markdown
## POST /api/emergencies

Create a new emergency record.

### Request

```http
POST /api/emergencies
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "fire",
  "location": "Building A - Floor 2",
  "confidence": 0.95,
  "image_path": "/uploads/detection_123.jpg"
}
```

### Response

**Success (201 Created):**
```json
{
  "success": true,
  "message": "Emergency created successfully",
  "data": {
    "id": 1,
    "type": "fire",
    "location": "Building A - Floor 2",
    "confidence": 0.95,
    "status": "active",
    "created_at": "2025-09-01T10:30:00Z"
  }
}
```

**Error (400 Bad Request):**
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "type",
      "message": "Invalid emergency type"
    }
  ]
}
```

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| type | string | Yes | Emergency type: 'fire', 'smoke', 'violence' |
| location | string | Yes | Location where emergency was detected |
| confidence | number | Yes | Detection confidence (0.0 - 1.0) |
| image_path | string | No | Path to detection image |
```

### README Updates

When adding features, update the main README.md:

```markdown
## ✨ New Features

### Emergency Sound Alerts (v1.2.0)

Added audio notification support for emergency alerts:

- Configurable sound alerts for different emergency types
- User preference settings for audio notifications
- Browser notification API integration
- Sound status indicators in dashboard

**Usage:**
```javascript
// Enable sound alerts
const soundSettings = {
  enabled: true,
  volume: 0.8,
  emergency_types: ['fire', 'smoke', 'violence']
};

await updateUserPreferences({ sound_alerts: soundSettings });
```
```

## 🔄 Pull Request Process

### Before Submitting

1. **Update Documentation**
   - Update README.md if needed
   - Add/update API documentation
   - Update installation instructions if dependencies changed

2. **Run Tests**
   ```bash
   npm test
   npm run test:backend
   python -m pytest tests/
   ```

3. **Check Code Quality**
   ```bash
   npm run lint
   npm run format
   ```

4. **Update Dependencies**
   ```bash
   npm audit
   npm update
   ```

### PR Description Template

```markdown
## Description
Brief description of what this PR does.

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## Related Issues
Closes #123
Related to #456

## Changes Made
- Added emergency sound notification system
- Updated user preferences API
- Added tests for new functionality
- Updated documentation

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed
- [ ] Browser compatibility tested

## Screenshots (if applicable)
[Add screenshots or GIFs of new features]

## Checklist
- [ ] My code follows the style guidelines
- [ ] I have performed a self-review
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally with my changes
```

### Review Process

1. **Automated Checks**
   - All tests must pass
   - Code coverage should not decrease
   - Linting checks must pass

2. **Code Review**
   - At least one maintainer must approve
   - Address all review comments
   - Update based on feedback

3. **Final Checks**
   - Rebase on latest main if needed
   - Squash commits if requested
   - Ensure clean commit history

## 🐛 Issue Guidelines

### Bug Reports

Use this template for bug reports:

```markdown
**Bug Description**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected Behavior**
A clear and concise description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.

**Environment**
- OS: [e.g. Windows 10, Ubuntu 20.04]
- Browser: [e.g. Chrome 91, Firefox 89]
- Node.js Version: [e.g. 18.0.0]
- Python Version: [e.g. 3.9.0]

**Additional Context**
Add any other context about the problem here.

**Logs**
```
[Paste relevant logs here]
```
```

### Feature Requests

```markdown
**Feature Description**
A clear and concise description of what you want to happen.

**Problem Statement**
Is your feature request related to a problem? Please describe.

**Proposed Solution**
Describe the solution you'd like.

**Alternatives Considered**
Describe any alternative solutions or features you've considered.

**Additional Context**
Add any other context or screenshots about the feature request here.

**Implementation Ideas**
If you have ideas about how to implement this feature, please share them.
```

### Issue Labels

- `bug` - Something isn't working
- `enhancement` - New feature or request
- `documentation` - Improvements or additions to documentation
- `good first issue` - Good for newcomers
- `help wanted` - Extra attention is needed
- `priority: high` - High priority issue
- `priority: medium` - Medium priority issue
- `priority: low` - Low priority issue
- `component: frontend` - Frontend related issue
- `component: backend` - Backend related issue
- `component: ai` - AI/ML related issue
- `component: database` - Database related issue

## 🌍 Community Guidelines

### Communication

- Be respectful and inclusive
- Use clear and constructive language
- Provide helpful feedback
- Ask questions when something is unclear

### Getting Help

- Check existing issues before creating new ones
- Use appropriate issue templates
- Provide enough context for others to help
- Be patient while waiting for responses

### Mentoring

Experienced contributors are encouraged to:

- Review PRs from newcomers
- Provide constructive feedback
- Help with issue triage
- Share knowledge through documentation

### Recognition

Contributors will be recognized through:

- Contributor list in README
- Release notes mentions
- Community shoutouts
- Optional blog post features

## 🎯 Development Roadmap

### Short-term Goals (1-3 months)

- [ ] Mobile app development
- [ ] Enhanced AI models
- [ ] Performance optimizations
- [ ] Additional notification channels

### Medium-term Goals (3-6 months)

- [ ] Multi-tenant support
- [ ] Advanced analytics
- [ ] IoT device integration
- [ ] Cloud deployment options

### Long-term Goals (6+ months)

- [ ] Machine learning improvements
- [ ] International localization
- [ ] Enterprise features
- [ ] Third-party integrations

## 📞 Contact

- **GitHub Issues**: [Create an issue](https://github.com/YOUR_USERNAME/Real-Time-Emergency-Detection-System/issues)
- **Email**: [your-email@domain.com](mailto:your-email@domain.com)
- **Discord**: [Join our community](https://discord.gg/your-server)

---

Thank you for contributing to the Real-Time Emergency Detection & Security Management System! Your contributions help make emergency response faster and more effective. 🚨
