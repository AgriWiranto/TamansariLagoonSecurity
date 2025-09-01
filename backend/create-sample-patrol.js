const { pool } = require('./config/database');

async function createSampleData() {
  try {
    console.log('🌱 Creating sample patrol schedules...');
    
    // Get existing data
    const [officers] = await pool.execute('SELECT id, first_name, last_name FROM security_team WHERE is_active = TRUE LIMIT 3');
    const [routes] = await pool.execute('SELECT id, route_name FROM patrol_routes WHERE is_active = TRUE');
    
    if (officers.length === 0 || routes.length === 0) {
      console.log('❌ No officers or routes found');
      return;
    }
    
    // Create sample schedules
    const schedules = [
      {
        route_id: routes[0].id,
        officer_id: officers[0].id,
        scheduled_start: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
        scheduled_end: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
        priority: 'high',
        notes: 'Morning security patrol',
        status: 'scheduled'
      },
      {
        route_id: routes[1].id,
        officer_id: officers[1].id,
        scheduled_start: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1 hour from now
        scheduled_end: new Date(Date.now() + 3 * 60 * 60 * 1000), // 3 hours from now
        priority: 'medium',
        notes: 'Routine building check',
        status: 'scheduled'
      },
      {
        route_id: routes[2] ? routes[2].id : routes[0].id,
        officer_id: officers[2] ? officers[2].id : officers[0].id,
        scheduled_start: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        scheduled_end: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        priority: 'medium',
        notes: 'Completed evening patrol',
        status: 'completed',
        actual_start: new Date(Date.now() - 2 * 60 * 60 * 1000),
        actual_end: new Date(Date.now() - 30 * 60 * 1000)
      }
    ];
    
    for (const schedule of schedules) {
      const insertFields = [
        'route_id', 'officer_id', 'scheduled_start', 'scheduled_end', 
        'priority', 'notes', 'status', 'created_by'
      ];
      const insertValues = [
        schedule.route_id, schedule.officer_id, schedule.scheduled_start, 
        schedule.scheduled_end, schedule.priority, schedule.notes, 
        schedule.status, 1 // assuming user id 1 exists
      ];
      
      if (schedule.actual_start) {
        insertFields.push('actual_start', 'actual_end');
        insertValues.push(schedule.actual_start, schedule.actual_end);
      }
      
      const placeholders = insertFields.map(() => '?').join(', ');
      
      await pool.execute(`
        INSERT INTO patrol_schedules (${insertFields.join(', ')}) 
        VALUES (${placeholders})
      `, insertValues);
      
      console.log(`✅ Created schedule: ${routes.find(r => r.id === schedule.route_id)?.route_name} - ${officers.find(o => o.id === schedule.officer_id)?.first_name}`);
    }
    
    console.log('\n🎉 Sample patrol schedules created successfully!');
    
  } catch (error) {
    console.error('❌ Error creating sample data:', error.message);
  } finally {
    process.exit(0);
  }
}

createSampleData();
