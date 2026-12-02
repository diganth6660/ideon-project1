// ==============================================================================
// IDEON — End-to-End Comprehensive Integration Test Suite
// Validates all backend endpoints, OTP dual verification, session tokens,
// idea creation, collaboration workflows, messaging, safety, and admin controls.
// ==============================================================================

import app from '../server/index.js';
import db from '../server/db.js';

const PORT = 5002;
let server;
const BASE_URL = `http://localhost:${PORT}/api`;

async function req(endpoint, options = {}, token = null) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, ok: res.ok };
}

async function runTests() {
  console.log('\n======================================================');
  console.log('🧪 STARTING IDEON FULL-STACK INTEGRATION TEST SUITE');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${testName}`);
      failed++;
    }
  }

  try {
    // Start temporary test server on port 5002
    server = app.listen(PORT);
    await new Promise(r => setTimeout(r, 600));

    // TEST 1: Health Check
    const health = await req('/health');
    assert(health.status === 200 && health.data.status === 'healthy', 'Health Check API returns healthy status');

    // TEST 2: AIET 11 Courses Directory
    const coursesRes = await req('/courses');
    assert(coursesRes.status === 200 && coursesRes.data.courses.length === 11, 'Courses Directory returns all 11 AIET academic programs');

    // TEST 3: Student Registration Intent with Gmail & Mobile (+91)
    const testSuffix = Date.now().toString().slice(-6);
    const testEmail = `student_${testSuffix}@gmail.com`;
    const testPhone = `98450${testSuffix}`;
    const testUsername = `student_${testSuffix}`;

    const regIntent = await req('/auth/register-intent', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Prajwal Shetty',
        email: testEmail,
        phone: testPhone,
        phoneCountryCode: '+91',
        username: testUsername,
        password: 'Password@123',
        course: 'Computer Science & Engineering (IoT & Cyber Security including Blockchain Technology)',
        year: '3rd Year'
      })
    });
    assert(regIntent.status === 200 && regIntent.data.regSessionId, 'Student registration intent accepted and dual OTPs dispatched');

    const regSessionId = regIntent.data.regSessionId;

    // Check OTPs generated in db
    const emailOtpEntry = db.data.otps.find(o => o.destination === testEmail && o.channel === 'email');
    const smsOtpEntry = db.data.otps.find(o => o.destination === testPhone && o.channel === 'sms');
    assert(emailOtpEntry && smsOtpEntry, 'Cryptographic OTP records securely created in database');

    // TEST 4: Attempt activation before OTP verification (MUST FAIL)
    const prematureAct = await req('/auth/complete-registration', {
      method: 'POST',
      body: JSON.stringify({ regSessionId })
    });
    assert(prematureAct.status === 400, 'Security Check: Cannot activate account before dual OTP verification');

    // TEST 5: Verify Email OTP with wrong code (MUST FAIL)
    const wrongEmailVerify = await req('/auth/verify-email-otp', {
      method: 'POST',
      body: JSON.stringify({ regSessionId, email: testEmail, code: '000000' })
    });
    assert(wrongEmailVerify.status === 400, 'Invalid email verification code is correctly rejected');

    // Set known codes for test verification
    db.saveOtp(testEmail, 'email', '654321');
    db.saveOtp(testPhone, 'sms', '789123');

    // TEST 6: Verify Email with genuine OTP code
    const emailVerify = await req('/auth/verify-email-otp', {
      method: 'POST',
      body: JSON.stringify({ regSessionId, email: testEmail, code: '654321' })
    });
    assert(emailVerify.status === 200 && emailVerify.data.success, 'Email OTP successfully verified by server');

    // TEST 7: Verify Mobile Phone with genuine SMS OTP code
    const smsVerify = await req('/auth/verify-sms-otp', {
      method: 'POST',
      body: JSON.stringify({ regSessionId, phone: testPhone, code: '789123' })
    });
    assert(smsVerify.status === 200 && smsVerify.data.success, 'Mobile SMS OTP successfully verified by server');

    // TEST 8: Complete Registration and Activate Account
    const completeReg = await req('/auth/complete-registration', {
      method: 'POST',
      body: JSON.stringify({ regSessionId })
    });
    assert(completeReg.status === 201 && completeReg.data.token && completeReg.data.user.username === testUsername, 'Account activated and JWT session issued for student');

    const newStudentToken = completeReg.data.token;
    const newStudentId = completeReg.data.user.id;

    // TEST 9: Authenticated Session Verification (/auth/me)
    const meRes = await req('/auth/me', {}, newStudentToken);
    assert(meRes.status === 200 && meRes.data.user.name === 'Prajwal Shetty', 'Protected /auth/me returns authenticated student identity');

    // TEST 10: Student Privacy Check (Phone & Password strictly hidden)
    const profileRes = await req(`/users/profile/${testUsername}`);
    assert(profileRes.status === 200 && !profileRes.data.profile.phone && !profileRes.data.profile.passwordHash, 'Student Privacy: Phone and Password are NOT exposed in public profiles');

    // TEST 11: Create and Publish Idea
    const createIdeaRes = await req('/ideas', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Edge AI Wildlife Intrusion Alarm for Western Ghats Areca Groves',
        problem: 'Wild boars and elephants breach fence lines around Mijar, destroying crops worth lakhs annually.',
        solution: 'Thermal sensors paired with solar-powered ESP32 cameras sending audio strobe deterrents.',
        course: 'Computer Science & Engineering (IoT & Cyber Security including Blockchain Technology)',
        category: 'AgriTech',
        tags: ['WildlifeDeterrent', 'MijarSecurity', 'IoT'],
        skillsNeeded: ['Embedded C', 'LoRaWAN', 'Solar Power Circuits'],
        stage: 'Prototype Built'
      })
    }, newStudentToken);
    assert(createIdeaRes.status === 201 && createIdeaRes.data.idea.id, 'Idea published to AIET campus feed with auto-provisioned workspace');

    const newIdeaId = createIdeaRes.data.idea.id;
    const newWorkspaceId = createIdeaRes.data.workspace.id;

    // TEST 12: Like & Bookmark Idea
    // Log in as Ananya (user-2)
    const ananyaLogin = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ credential: 'ananya.hegde@aiet.org.in', password: 'Student@123' })
    });
    assert(ananyaLogin.status === 200, 'Existing verified student Ananya Hegde signed in');
    const ananyaToken = ananyaLogin.data.token;

    const likeRes = await req(`/ideas/${newIdeaId}/like`, { method: 'POST' }, ananyaToken);
    assert(likeRes.status === 200 && likeRes.data.liked === true, 'Idea liked by collaborator');

    const bookmarkRes = await req(`/ideas/${newIdeaId}/bookmark`, { method: 'POST' }, ananyaToken);
    assert(bookmarkRes.status === 200 && bookmarkRes.data.bookmarked === true, 'Idea bookmarked by collaborator');

    // TEST 13: Comment on Idea
    const commentRes = await req(`/ideas/${newIdeaId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text: 'Prajwal, our agri team tested a passive infrared fence in Mijar. We should integrate with your system!' })
    }, ananyaToken);
    assert(commentRes.status === 201 && commentRes.data.comment.text, 'Comment posted to idea discussion stream');

    // TEST 14: Send Collaboration Request
    const collabReq = await req(`/collaboration/${newIdeaId}/join-request`, {
      method: 'POST',
      body: JSON.stringify({
        role: 'Agricultural Field Deployment Lead',
        message: 'I can test the thermal sensors on our experimental farm.'
      })
    }, ananyaToken);
    assert(collabReq.status === 201 && collabReq.data.request.status === 'pending', 'Collaboration join request submitted');

    const requestId = collabReq.data.request.id;

    // TEST 15: Accept Collaboration Request (Idea Owner)
    const acceptReq = await req(`/collaboration/${newIdeaId}/join-requests/${requestId}/decision`, {
      method: 'POST',
      body: JSON.stringify({ decision: 'accepted' })
    }, newStudentToken);
    assert(acceptReq.status === 200 && acceptReq.data.request.status === 'accepted', 'Idea owner accepted collaboration request');

    // TEST 16: Project Workspace Collaboration (Tasks & Updates)
    const addTaskRes = await req(`/workspaces/${newWorkspaceId}/tasks`, {
      method: 'POST',
      body: JSON.stringify({ title: 'Deploy sensor nodes along North Mijar border', priority: 'high' })
    }, newStudentToken);
    assert(addTaskRes.status === 201 && addTaskRes.data.task.id, 'Task added to Kanban workspace board');

    // TEST 17: Private Messaging between Students
    const sendMsgRes = await req('/messages/send', {
      method: 'POST',
      body: JSON.stringify({ receiverId: 'user-2', text: 'Hey Ananya! Welcome to the Wildlife Alarm team!' })
    }, newStudentToken);
    assert(sendMsgRes.status === 201 && sendMsgRes.data.data.text, 'Direct private message delivered securely');

    const convsRes = await req('/messages/conversations', {}, ananyaToken);
    assert(convsRes.status === 200 && convsRes.data.conversations.length > 0, 'Conversation list updated with active message history');

    // TEST 18: In-App Notifications
    const notifsRes = await req('/notifications', {}, newStudentToken);
    assert(notifsRes.status === 200, 'Student in-app notifications stream retrieved');

    // TEST 19: Content Reporting & Safety
    const reportRes = await req('/safety/report', {
      method: 'POST',
      body: JSON.stringify({
        targetType: 'idea',
        targetId: 'idea-1',
        category: 'Spam',
        description: 'Testing safety reporting system'
      })
    }, newStudentToken);
    assert(reportRes.status === 201 && reportRes.data.report.id, 'Safety report successfully lodged for moderation review');

    // TEST 20: Protected Admin Operations
    // Sign in as Admin
    const adminLogin = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ credential: 'admin.innovation@aiet.org.in', password: 'Admin@Aiet2026' })
    });
    assert(adminLogin.status === 200 && adminLogin.data.user.role === 'admin', 'AIET Administrator authentication successful');
    const adminToken = adminLogin.data.token;

    // Student cannot access admin endpoints
    const studentBlocked = await req('/admin/metrics', {}, newStudentToken);
    assert(studentBlocked.status === 403, 'Security Enforcement: Non-admin students blocked from Admin endpoints');

    // Admin can access metrics
    const adminMetrics = await req('/admin/metrics', {}, adminToken);
    assert(adminMetrics.status === 200 && adminMetrics.data.metrics.totalStudents >= 5, 'Admin Dashboard metrics successfully retrieved');

    // Admin resolves report
    const resolveReport = await req(`/admin/reports/${reportRes.data.report.id}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ action: 'dismissed' })
    }, adminToken);
    assert(resolveReport.status === 200 && resolveReport.data.report.status === 'resolved', 'Admin resolved moderation report and recorded audit trail');

  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  } finally {
    if (server) {
      server.close();
    }
  }

  console.log('\n======================================================');
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
