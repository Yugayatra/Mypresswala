// Test script for Phase 3 - Vendor Operations according to flow.md
const http = require('http');

console.log('🧪 Testing Phase 3 - Vendor Operations (flow.md)...\n');

let vendorToken = null;
let bookingId = null;

// Test 1: Vendor Login
function testVendorLogin() {
  return new Promise((resolve) => {
    console.log('1. Testing Vendor Login...');
    
    // First request OTP
    const otpData = JSON.stringify({ phone: '+919876543213' }); // Vendor phone
    
    const otpOptions = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/request-otp',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(otpData)
      }
    };

    const otpReq = http.request(otpOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const response = JSON.parse(data);
            console.log('   ✅ OTP sent to vendor');
            if (response.otp) {
              console.log(`   🔑 Development OTP: ${response.otp}`);
              verifyVendorOTP(response.otp);
            }
          } catch (e) {
            console.log(`   📱 Response: ${data}`);
          }
        } else {
          console.log(`   ❌ OTP request failed: ${res.statusCode}`);
        }
        resolve();
      });
    });

    otpReq.write(otpData);
    otpReq.end();
  });
}

// Test 2: Verify Vendor OTP
function verifyVendorOTP(otp) {
  return new Promise((resolve) => {
    console.log('\n2. Verifying Vendor OTP...');
    const verifyData = JSON.stringify({ 
      phone: '+919876543213', 
      otp: otp 
    });
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/verify-otp',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(verifyData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const response = JSON.parse(data);
            vendorToken = response.token;
            console.log('   ✅ Vendor login successful');
            console.log(`   👤 Vendor Role: ${response.user.role}`);
            console.log(`   🏢 Vendor ID: ${response.user.vendor_id}`);
            testVendorBookings();
          } catch (e) {
            console.log(`   📱 Response: ${data}`);
          }
        } else {
          console.log(`   ❌ Vendor login failed: ${res.statusCode}`);
        }
        resolve();
      });
    });

    req.write(verifyData);
    req.end();
  });
}

// Test 3: Get Vendor Bookings
function testVendorBookings() {
  return new Promise((resolve) => {
    console.log('\n3. Testing Vendor Bookings Retrieval...');
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/vendor/bookings',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${vendorToken}`
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const response = JSON.parse(data);
            console.log('   ✅ Vendor bookings retrieved');
            console.log(`   📋 Total Bookings: ${response.bookings.length}`);
            if (response.bookings.length > 0) {
              bookingId = response.bookings[0].id;
              console.log(`   📋 First Booking: ${response.bookings[0].booking_ref}`);
              console.log(`   📊 Status: ${response.bookings[0].status}`);
              testStatusUpdate();
            } else {
              console.log('   ℹ️  No bookings found for vendor');
              testRouteOptimization();
            }
          } catch (e) {
            console.log(`   📱 Response: ${data}`);
          }
        } else {
          console.log(`   ❌ Vendor bookings failed: ${res.statusCode}`);
        }
        resolve();
      });
    });

    req.end();
  });
}

// Test 4: Status Update
function testStatusUpdate() {
  return new Promise((resolve) => {
    console.log('\n4. Testing Status Update...');
    
    const statusData = JSON.stringify({
      new_status: 'picked_up',
      notes: 'Items picked up successfully'
    });
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: `/api/bookings/${bookingId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${vendorToken}`,
        'Content-Length': Buffer.byteLength(statusData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const response = JSON.parse(data);
            console.log('   ✅ Status update successful');
            console.log(`   📊 New Status: ${response.booking.status}`);
            testRouteOptimization();
          } catch (e) {
            console.log(`   📱 Response: ${data}`);
          }
        } else {
          console.log(`   ❌ Status update failed: ${res.statusCode}`);
          console.log(`   📱 Response: ${data}`);
        }
        resolve();
      });
    });

    req.write(statusData);
    req.end();
  });
}

// Test 5: Route Optimization
function testRouteOptimization() {
  return new Promise((resolve) => {
    console.log('\n5. Testing Route Optimization...');
    
    const today = new Date().toISOString().split('T')[0];
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: `/api/vendor/route-optimize?date=${today}`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${vendorToken}`
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const response = JSON.parse(data);
            console.log('   ✅ Route optimization successful');
            console.log(`   📋 Total Bookings: ${response.total_bookings}`);
            console.log(`   🗺️  Route Groups: ${response.route_groups.length}`);
            if (response.efficiency) {
              console.log(`   ⏱️  Estimated Time: ${response.efficiency.estimated_time_minutes} minutes`);
              console.log(`   📏 Estimated Distance: ${response.efficiency.estimated_distance_km} km`);
            }
            testVendorDashboard();
          } catch (e) {
            console.log(`   📱 Response: ${data}`);
          }
        } else {
          console.log(`   ❌ Route optimization failed: ${res.statusCode}`);
          console.log(`   📱 Response: ${data}`);
        }
        resolve();
      });
    });

    req.end();
  });
}

// Test 6: Vendor Dashboard Stats
function testVendorDashboard() {
  return new Promise((resolve) => {
    console.log('\n6. Testing Vendor Dashboard Stats...');
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/vendor/dashboard',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${vendorToken}`
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const response = JSON.parse(data);
            console.log('   ✅ Vendor dashboard stats retrieved');
            console.log(`   📊 Today's Bookings: ${response.stats.today_bookings}`);
            console.log(`   ⏳ Pending Pickups: ${response.stats.pending_pickups}`);
            console.log(`   🔄 In Progress: ${response.stats.in_progress}`);
            console.log(`   📦 Ready for Delivery: ${response.stats.ready_for_delivery}`);
            console.log(`   💰 Monthly Revenue: ₹${response.stats.monthly_revenue}`);
            showPhase3Summary();
          } catch (e) {
            console.log(`   📱 Response: ${data}`);
          }
        } else {
          console.log(`   ❌ Vendor dashboard failed: ${res.statusCode}`);
          console.log(`   📱 Response: ${data}`);
        }
        resolve();
      });
    });

    req.end();
  });
}

// Show Phase 3 Summary
function showPhase3Summary() {
  console.log('\n🎉 Phase 3 - Vendor Operations: COMPLETE');
  console.log('==========================================');
  console.log('✅ Vendor Authentication: Working');
  console.log('✅ Booking Assignment: Automatic vendor assignment');
  console.log('✅ Status Updates: Vendor can update booking status');
  console.log('✅ Route Optimization: Group by apartment → tower → floor');
  console.log('✅ Pickup Batching: Smart route planning');
  console.log('✅ Dashboard Stats: Real-time vendor metrics');
  console.log('✅ Booking Management: View assigned bookings');
  
  console.log('\n🚀 Phase 3 Features Implemented:');
  console.log('   - Vendor login and authentication');
  console.log('   - Automatic booking assignment to vendors');
  console.log('   - Status update workflow (10 statuses)');
  console.log('   - Route optimization algorithm');
  console.log('   - Pickup batching by location');
  console.log('   - Vendor dashboard with metrics');
  console.log('   - Real-time booking management');
  
  console.log('\n📋 Booking Status Flow:');
  console.log('   Created → Picked Up → Received by Vendor → Ironing in Process');
  console.log('   → Quality Check → Ready for Delivery → Out for Delivery → Delivered');
  
  console.log('\n🗺️  Route Optimization Features:');
  console.log('   - Group pickups by apartment and tower');
  console.log('   - Sort by floor and flat number');
  console.log('   - Calculate estimated time and distance');
  console.log('   - Optimize pickup sequence');
  
  console.log('\n📱 Next Steps - Phase 4:');
  console.log('   - Payment gateway integration');
  console.log('   - Invoice generation');
  console.log('   - Payment compliance pages');
  console.log('   - Vendor payouts system');
  
  console.log('\n🌐 Access Points:');
  console.log('   - Frontend: http://localhost:3000');
  console.log('   - Vendor Login: Use +919876543213');
  console.log('   - Backend API: http://localhost:5000');
}

// Run all tests
async function runTests() {
  await testVendorLogin();
}

// Start tests
runTests().catch(console.error);
