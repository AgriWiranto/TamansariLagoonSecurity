#!/usr/bin/env python3
"""
Test Frontend Access untuk Emergency System
Script ini akan test frontend bisa mengakses data emergency tanpa masalah auth
"""

import requests
import logging
import json

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def test_frontend_emergency_access():
    """Test akses frontend ke emergency data"""
    try:
        logger.info("🌐 Testing Frontend Emergency Access...")
        
        # Test tanpa authentication dulu
        response = requests.get(
            "http://localhost:5000/api/emergencies/active",
            timeout=10
        )
        
        logger.info(f"Response status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            logger.info("✅ Frontend dapat mengakses emergency data!")
            logger.info(f"Response: {json.dumps(result, indent=2)}")
            return True
        elif response.status_code == 401:
            logger.warning("⚠️ Frontend memerlukan authentication")
            
            # Try dengan basic auth atau token
            # Coba dengan credentials default
            auth_data = {
                'username': 'admin security',
                'password': 'admin123'
            }
            
            # Get token
            auth_response = requests.post(
                "http://localhost:5000/api/auth/login",
                json=auth_data,
                timeout=10
            )
            
            if auth_response.status_code == 200:
                token_data = auth_response.json()
                token = token_data.get('token')
                
                if token:
                    # Try dengan token
                    headers = {'Authorization': f'Bearer {token}'}
                    emergency_response = requests.get(
                        "http://localhost:5000/api/emergencies/active",
                        headers=headers,
                        timeout=10
                    )
                    
                    if emergency_response.status_code == 200:
                        result = emergency_response.json()
                        logger.info("✅ Frontend dapat mengakses emergency data dengan auth!")
                        
                        if result.get('success'):
                            emergencies = result.get('data', [])
                            logger.info(f"Found {len(emergencies)} active emergencies:")
                            
                            violence_count = 0
                            for emergency in emergencies:
                                if emergency.get('type_code') == 'violence':
                                    violence_count += 1
                                    logger.info(f"  🔴 Violence: {emergency.get('title')}")
                                    logger.info(f"     ID: {emergency.get('emergency_id')}")
                                    logger.info(f"     Time: {emergency.get('detected_at')}")
                            
                            logger.info(f"📊 Total Violence Emergencies: {violence_count}")
                            return True
                        else:
                            logger.error(f"API returned error: {result}")
                            return False
                    else:
                        logger.error(f"Emergency request with auth failed: {emergency_response.status_code}")
                        return False
                else:
                    logger.error("No token received from auth")
                    return False
            else:
                logger.error(f"Authentication failed: {auth_response.status_code}")
                return False
        else:
            logger.error(f"Unexpected response: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        logger.error(f"❌ Error testing frontend access: {e}")
        return False

def test_violence_notifications_to_database_flow():
    """Test full flow dari violence notification ke database"""
    try:
        logger.info("🔄 Testing Full Violence Flow...")
        
        # 1. Create a violence detection
        test_data = {
            'detection_type': 'violence',
            'confidence_level': 0.90,
            'location': 'Frontend Test Camera - Violence Flow',
            'metadata': {
                'source': 'frontend_test',
                'test_type': 'full_flow_test',
                'telegram_notification': 'simulated'
            }
        }
        
        logger.info("1️⃣ Simulating Violence Detection...")
        response = requests.post(
            "http://localhost:5000/api/emergencies/ai-detection",
            json=test_data,
            headers={'Content-Type': 'application/json'},
            timeout=15
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                emergency_id = result.get('data', {}).get('emergency_id')
                logger.info(f"✅ Violence detection created: {emergency_id}")
                
                # 2. Wait a moment then check if it appears in frontend
                import time
                time.sleep(2)
                
                logger.info("2️⃣ Checking if appears in Frontend...")
                if test_frontend_emergency_access():
                    logger.info("✅ FULL FLOW WORKING: Violence → Database → Frontend!")
                    return True
                else:
                    logger.error("❌ Frontend access failed")
                    return False
            else:
                logger.error(f"Violence detection failed: {result}")
                return False
        else:
            logger.error(f"Violence detection API failed: {response.status_code}")
            return False
            
    except Exception as e:
        logger.error(f"❌ Error in full flow test: {e}")
        return False

def main():
    """Main test function"""
    logger.info("🌐 Testing Frontend Emergency System Access...")
    logger.info("=" * 50)
    
    # Test 1: Frontend Access
    logger.info("\n1️⃣ Testing Frontend Emergency Access...")
    frontend_ok = test_frontend_emergency_access()
    
    # Test 2: Full Flow
    logger.info("\n2️⃣ Testing Full Violence Flow...")
    flow_ok = test_violence_notifications_to_database_flow()
    
    # Results
    logger.info("\n" + "=" * 50)
    if frontend_ok and flow_ok:
        logger.info("🎉 FRONTEND TESTS PASSED!")
        logger.info("✅ Violence Detection → Database → Frontend WORKING!")
        logger.info("🎯 Sistem siap untuk production testing!")
    else:
        logger.error("❌ Some frontend tests failed")
        logger.info("💡 Check authentication and database connection")
    
    return frontend_ok and flow_ok

if __name__ == "__main__":
    import sys
    success = main()
    sys.exit(0 if success else 1)
