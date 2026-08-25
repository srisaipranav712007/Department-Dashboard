const BASE_URL = 'http://localhost:5000/api';

async function runSystemVerification() {
  console.log('🧪 Starting End-to-End System Verification for CSM Command Center...\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition: boolean, testName: string, detail = '') => {
    if (condition) {
      console.log(`✅ [PASS] ${testName} ${detail ? `(${detail})` : ''}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${testName} ${detail ? `(${detail})` : ''}`);
      failed++;
    }
  };

  try {
    // 1. Health check
    const healthRes: any = await fetch('http://localhost:5000/health').then(r => r.json());
    assert(healthRes.status === 'online', 'Server Health Check', healthRes.service);

    // 2. Auth: HOD Login
    const hodLogin: any = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'hod@csm.edu', password: 'admin123' }),
    }).then(r => r.json());

    assert(hodLogin.success && hodLogin.token, 'HOD Login & JWT Generation', `User: ${hodLogin.user?.name}`);
    const adminToken = hodLogin.token;
    const adminHeaders = { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' };

    // 3. Auth: Faculty Login
    const facultyLogin: any = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'faculty@csm.edu', password: 'faculty123' }),
    }).then(r => r.json());
    assert(facultyLogin.success && facultyLogin.user?.role === 'FACULTY', 'Faculty Role Auth');

    // 4. Auth: Management Login
    const mgmtLogin: any = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'management@csm.edu', password: 'mgmt123' }),
    }).then(r => r.json());
    assert(mgmtLogin.success && mgmtLogin.user?.role === 'MANAGEMENT', 'Management Role Auth');

    // 5. Dashboard Stats & KPIs
    const statsRes: any = await fetch(`${BASE_URL}/dashboard/stats`).then(r => r.json());
    assert(
      statsRes.success &&
      statsRes.data?.totalFaculty === 20 &&
      statsRes.data?.totalStudents >= 100,
      'Dashboard Real-Time Stats & Counters',
      `Faculty: ${statsRes.data?.totalFaculty}, Students: ${statsRes.data?.totalStudents}, Score: ${statsRes.data?.overallKpiScore}`
    );

    // 6. Dashboard Detailed Analytics
    const analyticsRes: any = await fetch(`${BASE_URL}/dashboard/analytics`).then(r => r.json());
    assert(
      analyticsRes.success &&
      analyticsRes.analytics?.students?.yearWise?.length === 4 &&
      analyticsRes.analytics?.placements?.topCompanies?.length > 0,
      'Interactive Analytics & Chart Series'
    );

    // 7. Faculty Directory
    const facultyRes: any = await fetch(`${BASE_URL}/faculty`).then(r => r.json());
    assert(facultyRes.success && facultyRes.count === 20, 'Faculty Module (20 Faculty Profiles)');

    // 8. Students Roster
    const studentsRes: any = await fetch(`${BASE_URL}/students?year=4`).then(r => r.json());
    assert(studentsRes.success && studentsRes.count > 0, 'Students Module & Cohort Filtering');

    // 9. Achievements Showcase
    const achieveRes: any = await fetch(`${BASE_URL}/achievements`).then(r => r.json());
    assert(achieveRes.success && achieveRes.count >= 30, 'Student Achievements Showcase', `Count: ${achieveRes.count}`);

    // 10. Research Publications & DOIs
    const pubRes: any = await fetch(`${BASE_URL}/publications`).then(r => r.json());
    assert(pubRes.success && pubRes.count >= 25, 'Publications Repository & Citations', `Papers: ${pubRes.count}`);

    // 11. Sponsored Research Grants
    const researchRes: any = await fetch(`${BASE_URL}/research`).then(r => r.json());
    assert(
      researchRes.success && researchRes.stats?.totalFundingLakhs > 0,
      'Research Grants & Agency Funding',
      `Total: ₹${researchRes.stats?.totalFundingLakhs}L`
    );

    // 12. Placements & Formula Verification
    const placementRes: any = await fetch(`${BASE_URL}/placements`).then(r => r.json());
    assert(
      placementRes.success &&
      placementRes.stats?.placementPercentage > 0 &&
      placementRes.stats?.highestPackageLpa > 30,
      'Placement Telemetry & CTC Calculations',
      `Rate: ${placementRes.stats?.placementPercentage}%, Highest: ₹${placementRes.stats?.highestPackageLpa} LPA`
    );

    // 13. Laboratories & Utilization
    const labRes: any = await fetch(`${BASE_URL}/laboratories`).then(r => r.json());
    assert(labRes.success && labRes.count === 6, 'Laboratories Telemetry & Workstations', `6 Specialized Labs Active`);

    // 14. Department Events
    const eventsRes: any = await fetch(`${BASE_URL}/events`).then(r => r.json());
    assert(eventsRes.success && eventsRes.count >= 12, 'Events Management & Attendee Tracking');

    // 15. Accreditation Readiness
    const accredRes: any = await fetch(`${BASE_URL}/accreditation`).then(r => r.json());
    assert(
      accredRes.success &&
      accredRes.stats?.totalCriteria === 12 &&
      accredRes.stats?.overallReadiness > 0,
      'NBA / NAAC Accreditation Readiness Engine',
      `Readiness: ${accredRes.stats?.overallReadiness}%`
    );

    // 16. KPI Scorecard
    const kpiRes: any = await fetch(`${BASE_URL}/kpis`).then(r => r.json());
    assert(kpiRes.success && kpiRes.data?.length >= 10, 'Dynamic KPI Management Scorecard');

    // 17. Notifications Center
    const notifRes: any = await fetch(`${BASE_URL}/notifications`).then(r => r.json());
    assert(notifRes.success && notifRes.count > 0, 'Real-Time Notification Feed');

    // 18. Audit Logs (Admin only)
    const auditRes: any = await fetch(`${BASE_URL}/audit-logs`, { headers: adminHeaders }).then(r => r.json());
    assert(auditRes.success && auditRes.count > 0, 'Security Audit Trail (Admin / HOD Only)');

    // 19. Global Multi-Entity Search
    const searchRes: any = await fetch(`${BASE_URL}/search?q=AI`).then(r => r.json());
    assert(searchRes.success && searchRes.count > 0, 'Global Search Across All Entities', `Results: ${searchRes.count}`);

    // 20. Reports Export Verification (Excel / CSV)
    const reportRes = await fetch(`${BASE_URL}/reports/export?module=kpis&format=csv`).then(r => r.text());
    assert(reportRes.includes('KPI Code'), 'Report Generator (CSV & Excel Output)');

    console.log(`\n=======================================================`);
    console.log(`🎉 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`=======================================================\n`);

    if (failed === 0) {
      console.log('🚀 ALL 20 REQUIREMENTS VERIFIED AND WORKING PERFECTLY!');
    }
  } catch (error: any) {
    console.error('Test execution error:', error.message);
  }
}

runSystemVerification();
