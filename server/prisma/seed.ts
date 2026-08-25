import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting comprehensive database seeding for CSM Department...');

  // Clear existing data safely
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.kPI.deleteMany();
  await prisma.accreditationEvidence.deleteMany();
  await prisma.accreditationCriterion.deleteMany();
  await prisma.labMaintenance.deleteMany();
  await prisma.labUsage.deleteMany();
  await prisma.laboratory.deleteMany();
  await prisma.departmentEvent.deleteMany();
  await prisma.placement.deleteMany();
  await prisma.researchProject.deleteMany();
  await prisma.publication.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.student.deleteMany();
  await prisma.facultyActivity.deleteMany();
  await prisma.faculty.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing tables.');

  // 1. Create Core Users
  const passwordHash = await bcrypt.hash('1234567', 10);
  const facultyPasswordHash = await bcrypt.hash('faculty123', 10);
  const mgmtPasswordHash = await bcrypt.hash('mgmt123', 10);

  const hodUser = await prisma.user.create({
    data: {
      email: 'csma@gmail.com',
      passwordHash,
      name: 'Dr. MD THANVEER JAHAN',
      role: 'ADMIN_HOD',
      department: 'Computer Science & Mathematics',
      phone: '+91 98765 43001',
    },
  });

  const facultyUser = await prisma.user.create({
    data: {
      email: 'faculty@csm.edu',
      passwordHash: facultyPasswordHash,
      name: 'Dr. SWETHA ARRA',
      role: 'FACULTY',
      department: 'Computer Science & Mathematics',
      phone: '+91 98765 43002',
    },
  });

  const mgmtUser = await prisma.user.create({
    data: {
      email: 'management@csm.edu',
      passwordHash: mgmtPasswordHash,
      name: 'Prof. K. Venkatesh Rao (Dean)',
      role: 'MANAGEMENT',
      department: 'Academic Council & Management',
      phone: '+91 98765 43212',
    },
  });

  console.log('👤 Created Auth Users (Admin/HOD, Faculty, Management).');

  // 2. Create 20 Realistic Faculty Members
  const facultyData = [
    {
      facultyId: 'FAC-CSM-01',
      name: 'Dr. MD THANVEER JAHAN',
      designation: 'Professor & HOD',
      qualification: 'Ph.D., M.Tech',
      specialization: 'Artificial Intelligence, Deep Learning & High Performance Computing',
      email: 'thanveer.jahan@csm.edu',
      phone: '+91 98765 43001',
      joiningDate: new Date('2014-06-15'),
      experienceYears: 18.0,
      bio: 'Professor and Head of Department with specialized research in Artificial Intelligence and Neural Architectures.',
      officeRoom: 'Block B, Room 301 (HOD Suite)',
      userId: hodUser.id,
    },
    {
      facultyId: 'FAC-CSM-02',
      name: 'Dr. SWETHA ARRA',
      designation: 'Professor',
      qualification: 'Ph.D., M.Tech',
      specialization: 'Machine Learning & Cloud Computing Systems',
      email: 'swetha.arra@csm.edu',
      phone: '+91 98765 43002',
      joiningDate: new Date('2016-07-10'),
      experienceYears: 15.0,
      bio: 'Professor focusing on cloud scalability, virtualization, and distributed machine learning.',
      officeRoom: 'Block B, Room 302',
      userId: facultyUser.id,
    },
    {
      facultyId: 'FAC-CSM-03',
      name: 'Dr. LATHA PANJALA',
      designation: 'Professor',
      qualification: 'Ph.D., M.Tech',
      specialization: 'Data Science & Computational Mathematics',
      email: 'latha.panjala@csm.edu',
      phone: '+91 98765 43003',
      joiningDate: new Date('2017-06-01'),
      experienceYears: 14.0,
      bio: 'Lead researcher in predictive statistical modeling and big data analytics.',
      officeRoom: 'Block B, Room 303',
    },
    {
      facultyId: 'FAC-CSM-04',
      name: 'Dr. SRAVAN BETHI',
      designation: 'Associate Professor',
      qualification: 'Ph.D., M.Tech',
      specialization: 'Computer Networks, Cryptography & Cyber Security',
      email: 'sravan.bethi@csm.edu',
      phone: '+91 98765 43004',
      joiningDate: new Date('2018-08-16'),
      experienceYears: 12.0,
      bio: 'Expert in network protocol security, intrusion detection systems, and post-quantum encryption.',
      officeRoom: 'Block B, Room 304',
    },
    {
      facultyId: 'FAC-CSM-05',
      name: 'Mr. SALIM JIWANI',
      designation: 'Associate Professor',
      qualification: 'M.Tech, (Ph.D.)',
      specialization: 'Software Engineering, Full Stack Systems & DevOps',
      email: 'salim.jiwani@csm.edu',
      phone: '+91 98765 43005',
      joiningDate: new Date('2018-09-01'),
      experienceYears: 11.0,
      bio: 'Faculty mentor for full stack system development and agile software craftsmanship.',
      officeRoom: 'Block B, Room 305',
    },
    {
      facultyId: 'FAC-CSM-06',
      name: 'Mr. RAJASHEKAR KANDAKATLA',
      designation: 'Associate Professor',
      qualification: 'M.Tech, (Ph.D.)',
      specialization: 'Database Management Systems & Information Retrieval',
      email: 'rajashekar.k@csm.edu',
      phone: '+91 98765 43006',
      joiningDate: new Date('2019-01-10'),
      experienceYears: 10.0,
      bio: 'Specialist in distributed data warehousing, query indexing, and spatial data analytics.',
      officeRoom: 'Block B, Room 306',
    },
    {
      facultyId: 'FAC-CSM-07',
      name: 'Mr. PRANEETHREDDY CHITTY',
      designation: 'Associate Professor',
      qualification: 'M.Tech',
      specialization: 'Operating Systems & Distributed Computing',
      email: 'praneeth.chitty@csm.edu',
      phone: '+91 98765 43007',
      joiningDate: new Date('2019-07-01'),
      experienceYears: 10.0,
      bio: 'Researcher in kernel optimization, concurrent computing, and system virtualization.',
      officeRoom: 'Block B, Room 307',
    },
    {
      facultyId: 'FAC-CSM-08',
      name: 'Ms. VIJAYALAXMI GOPU',
      designation: 'Associate Professor',
      qualification: 'M.Tech, (Ph.D.)',
      specialization: 'Computer Vision & Image Processing',
      email: 'vijayalaxmi.g@csm.edu',
      phone: '+91 98765 43008',
      joiningDate: new Date('2019-11-15'),
      experienceYears: 9.0,
      bio: 'Investigator in medical imaging, radiomic feature extraction, and convolutional vision transformers.',
      officeRoom: 'Block B, Room 308',
    },
    {
      facultyId: 'FAC-CSM-09',
      name: 'Ms. DIVYA KODTHIWADA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Web Technologies & Mobile Application Development',
      email: 'divya.k@csm.edu',
      phone: '+91 98765 43009',
      joiningDate: new Date('2020-02-01'),
      experienceYears: 7.0,
      bio: 'Lead coordinator for student mobile app innovation hackathons.',
      officeRoom: 'Block B, Room 309',
    },
    {
      facultyId: 'FAC-CSM-10',
      name: 'Mr. PRANEEL DEVA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Data Structures & Algorithmic Problem Solving',
      email: 'praneel.deva@csm.edu',
      phone: '+91 98765 43010',
      joiningDate: new Date('2020-07-15'),
      experienceYears: 6.0,
      bio: 'Head trainer for competitive programming and LeetCode club.',
      officeRoom: 'Block B, Room 310',
    },
    {
      facultyId: 'FAC-CSM-11',
      name: 'Ms. SHRUTHI CHERUKU',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Natural Language Processing & Text Mining',
      email: 'shruthi.c@csm.edu',
      phone: '+91 98765 43011',
      joiningDate: new Date('2020-09-01'),
      experienceYears: 6.0,
      bio: 'Research in sentiment classification and Indian language text summarization.',
      officeRoom: 'Block B, Room 311',
    },
    {
      facultyId: 'FAC-CSM-12',
      name: 'Mr. KARTHIK NAGAVELLI',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Internet of Things (IoT) & Embedded Computing',
      email: 'karthik.n@csm.edu',
      phone: '+91 98765 43012',
      joiningDate: new Date('2021-01-10'),
      experienceYears: 5.0,
      bio: 'Lab incharge for IoT and Smart Sensor prototyping.',
      officeRoom: 'Block B, Room 312',
    },
    {
      facultyId: 'FAC-CSM-13',
      name: 'Ms. MADHAVI JANNU',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Machine Learning & Predictive Modeling',
      email: 'madhavi.j@csm.edu',
      phone: '+91 98765 43013',
      joiningDate: new Date('2021-06-01'),
      experienceYears: 5.0,
      bio: 'Mentor for student ML projects and capstone submissions.',
      officeRoom: 'Block B, Room 313',
    },
    {
      facultyId: 'FAC-CSM-14',
      name: 'Ms. KURNA VANAJA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Discrete Mathematics & Formal Languages',
      email: 'kurna.vanaja@csm.edu',
      phone: '+91 98765 43014',
      joiningDate: new Date('2021-08-15'),
      experienceYears: 5.0,
      bio: 'Specialist in automata theory, formal verification, and graph algorithms.',
      officeRoom: 'Block B, Room 314',
    },
    {
      facultyId: 'FAC-CSM-15',
      name: 'Ms. AMRUTHAM NAGA JYOTHI',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Object Oriented Software Design & Java Platforms',
      email: 'amrutham.nj@csm.edu',
      phone: '+91 98765 43015',
      joiningDate: new Date('2021-10-01'),
      experienceYears: 5.0,
      bio: 'Coordinator for software design patterns and object-oriented paradigms.',
      officeRoom: 'Block B, Room 315',
    },
    {
      facultyId: 'FAC-CSM-16',
      name: 'Mr. ERRA ROSEKUMAR',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Cybersecurity, Ethical Hacking & Digital Forensics',
      email: 'erra.rosekumar@csm.edu',
      phone: '+91 98765 43016',
      joiningDate: new Date('2022-01-15'),
      experienceYears: 4.0,
      bio: 'Lead faculty coordinator for Cybersecurity Club and Capture The Flag (CTF) events.',
      officeRoom: 'Block B, Room 316',
    },
    {
      facultyId: 'FAC-CSM-17',
      name: 'Ms. SAMEENA THASNEEM',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Artificial Intelligence & Neural Networks',
      email: 'sameena.t@csm.edu',
      phone: '+91 98765 43017',
      joiningDate: new Date('2022-03-01'),
      experienceYears: 4.0,
      bio: 'Focusing on supervised learning algorithms and cognitive AI systems.',
      officeRoom: 'Block B, Room 317',
    },
    {
      facultyId: 'FAC-CSM-18',
      name: 'Ms. RAMPELLI SPANDANA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Data Analytics & Business Intelligence',
      email: 'rampelli.spandana@csm.edu',
      phone: '+91 98765 43018',
      joiningDate: new Date('2022-06-15'),
      experienceYears: 4.0,
      bio: 'Specialist in Tableau, PowerBI, and data visualization architectures.',
      officeRoom: 'Block B, Room 318',
    },
    {
      facultyId: 'FAC-CSM-19',
      name: 'Ms. ARUNIMA KALAKOTLA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Cloud Infrastructure & Serverless Computing',
      email: 'arunima.k@csm.edu',
      phone: '+91 98765 43019',
      joiningDate: new Date('2022-08-01'),
      experienceYears: 4.0,
      bio: 'AWS Certified Solutions Architect and cloud lab mentor.',
      officeRoom: 'Block B, Room 319',
    },
    {
      facultyId: 'FAC-CSM-20',
      name: 'Ms. RAMYA VADLURI',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Computer Graphics & Human-Computer Interaction',
      email: 'ramya.vadluri@csm.edu',
      phone: '+91 98765 43020',
      joiningDate: new Date('2022-09-15'),
      experienceYears: 3.0,
      bio: 'Specializing in UI/UX research, interactive rendering, and user experience design.',
      officeRoom: 'Block B, Room 320',
    },
    {
      facultyId: 'FAC-CSM-21',
      name: 'Ms. SUSHRITHA AMBATI',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Information Security & Privacy Enhancing Tech',
      email: 'sushritha.a@csm.edu',
      phone: '+91 98765 43021',
      joiningDate: new Date('2022-11-01'),
      experienceYears: 3.0,
      bio: 'Researching differential privacy and encrypted data query protocols.',
      officeRoom: 'Block B, Room 321',
    },
    {
      facultyId: 'FAC-CSM-22',
      name: 'Mr. MOHD SABDAR ASHMI',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Deep Learning & Computer Vision',
      email: 'mohd.sabdar@csm.edu',
      phone: '+91 98765 43022',
      joiningDate: new Date('2023-01-10'),
      experienceYears: 3.0,
      bio: 'Faculty mentor for object tracking and autonomous perception pipelines.',
      officeRoom: 'Block B, Room 322',
    },
    {
      facultyId: 'FAC-CSM-23',
      name: 'Mr. SURESH KANDI',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Operating Systems & System Architecture',
      email: 'suresh.kandi@csm.edu',
      phone: '+91 98765 43023',
      joiningDate: new Date('2023-02-15'),
      experienceYears: 3.0,
      bio: 'Specialist in memory management, Linux kernel internals, and file systems.',
      officeRoom: 'Block B, Room 323',
    },
    {
      facultyId: 'FAC-CSM-24',
      name: 'Ms. MAINA SHANIGARAM',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Software Testing & Quality Assurance',
      email: 'maina.s@csm.edu',
      phone: '+91 98765 43024',
      joiningDate: new Date('2023-04-01'),
      experienceYears: 3.0,
      bio: 'Coordinator for automated test frameworks and software engineering standards.',
      officeRoom: 'Block B, Room 324',
    },
    {
      facultyId: 'FAC-CSM-25',
      name: 'Mr. RAMAKRISHNA TENETI',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Database Systems & SQL Optimization',
      email: 'ramakrishna.t@csm.edu',
      phone: '+91 98765 43025',
      joiningDate: new Date('2023-06-01'),
      experienceYears: 3.0,
      bio: 'Instructor for relational databases, indexing algorithms, and ACID transactions.',
      officeRoom: 'Block B, Room 325',
    },
    {
      facultyId: 'FAC-CSM-26',
      name: 'Mr. VIDYASAGAR CHIKKULA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Computer Networks & Routing Protocols',
      email: 'vidyasagar.c@csm.edu',
      phone: '+91 98765 43026',
      joiningDate: new Date('2023-07-15'),
      experienceYears: 3.0,
      bio: 'Coordinator for Cisco networking simulations and packet analysis workshops.',
      officeRoom: 'Block B, Room 326',
    },
    {
      facultyId: 'FAC-CSM-27',
      name: 'Ms. MADHAVI ULLENGALA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Data Mining & Knowledge Discovery',
      email: 'madhavi.u@csm.edu',
      phone: '+91 98765 43027',
      joiningDate: new Date('2023-09-01'),
      experienceYears: 2.0,
      bio: 'Focusing on pattern mining and association rule discovery across large datasets.',
      officeRoom: 'Block B, Room 327',
    },
    {
      facultyId: 'FAC-CSM-28',
      name: 'Ms. GOUTHAMI CHANDUPATLA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Artificial Intelligence & Python Platforms',
      email: 'gouthami.c@csm.edu',
      phone: '+91 98765 43028',
      joiningDate: new Date('2023-10-15'),
      experienceYears: 2.0,
      bio: 'Instructor for core Python programming and machine learning libraries.',
      officeRoom: 'Block B, Room 328',
    },
    {
      facultyId: 'FAC-CSM-29',
      name: 'Mr. RAJESH POSHALA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Algorithmic Graph Theory & Combinatorics',
      email: 'rajesh.poshala@csm.edu',
      phone: '+91 98765 43029',
      joiningDate: new Date('2023-11-01'),
      experienceYears: 2.0,
      bio: 'Specialist in discrete mathematics and combinatorial optimization problems.',
      officeRoom: 'Block B, Room 329',
    },
    {
      facultyId: 'FAC-CSM-30',
      name: 'Ms. SRUTHI GODISHALA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Web Applications & Frontend Engineering',
      email: 'sruthi.g@csm.edu',
      phone: '+91 98765 43030',
      joiningDate: new Date('2024-01-10'),
      experienceYears: 2.0,
      bio: 'Coordinator for modern JavaScript, React, and responsive interface development.',
      officeRoom: 'Block B, Room 330',
    },
    {
      facultyId: 'FAC-CSM-31',
      name: 'Ms. PRAVALIKA MODEM',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Cloud Computing & Virtualization',
      email: 'pravalika.m@csm.edu',
      phone: '+91 98765 43031',
      joiningDate: new Date('2024-02-15'),
      experienceYears: 2.0,
      bio: 'Teaching cloud architecture, containers, and deployment automation.',
      officeRoom: 'Block B, Room 331',
    },
    {
      facultyId: 'FAC-CSM-32',
      name: 'Mr. RAJU BOKKA',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Mobile Computing & Android Development',
      email: 'raju.bokka@csm.edu',
      phone: '+91 98765 43032',
      joiningDate: new Date('2024-04-01'),
      experienceYears: 2.0,
      bio: 'Lead mentor for mobile application development and Kotlin labs.',
      officeRoom: 'Block B, Room 332',
    },
    {
      facultyId: 'FAC-CSM-33',
      name: 'Mr. YOGANAND VANAM',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Data Science & Statistical Machine Learning',
      email: 'yoganand.vanam@csm.edu',
      phone: '+91 98765 43033',
      joiningDate: new Date('2024-06-01'),
      experienceYears: 1.0,
      bio: 'Instructor for exploratory data analysis, R, and statistical modeling.',
      officeRoom: 'Block B, Room 333',
    },
  ];

  const createdFaculty = [];
  for (const f of facultyData) {
    const created = await prisma.faculty.create({ data: f });
    createdFaculty.push(created);
  }
  console.log(`👨‍🏫 Seeded ${createdFaculty.length} faculty members.`);

  // 3. Create 100+ Realistic Students (Seniors for Placements & User's 254 students for Batch 2024-2028)
  const firstNames = ['Aarav', 'Ananya', 'Aditya', 'Aditi', 'Rohan', 'Diya', 'Ishaan', 'Sneha', 'Rahul', 'Pooja', 'Varun', 'Kavya', 'Siddharth', 'Meera', 'Gaurav', 'Riya', 'Karan', 'Tanvi', 'Manish', 'Neha', 'Vikas', 'Priyanka', 'Amit', 'Shreya', 'Akash', 'Nikita', 'Abhishek', 'Deepika', 'Kunal', 'Swati'];
  const lastNames = ['Sharma', 'Verma', 'Patel', 'Reddy', 'Iyer', 'Menon', 'Nair', 'Singh', 'Gupta', 'Kumar', 'Sen', 'Rao', 'Chowdhury', 'Deshmukh', 'Joshi', 'Bose', 'Bhatt', 'Mishra', 'Pandey', 'Saxena'];

  const createdStudents = [];
  let studentCounter = 1;

  // Senior batches (Year 3 and Year 4) to support placements and achievements
  const seniorBatches = [
    { year: 4, sem: 8, batch: '2021-2025', count: 28 },
    { year: 3, sem: 6, batch: '2022-2026', count: 28 },
  ];

  for (const b of seniorBatches) {
    for (let i = 0; i < b.count; i++) {
      const fName = firstNames[(studentCounter + i) % firstNames.length];
      const lName = lastNames[(studentCounter * 3 + i) % lastNames.length];
      const rollNum = `${b.batch.slice(2, 4)}CSM${String(i + 1).padStart(3, '0')}`;
      const sec = i % 2 === 0 ? 'A' : 'B';
      const cgpa = Math.round((7.2 + ((i * 7 + studentCounter * 3) % 27) / 10) * 10) / 10;
      const attendance = Math.round((78 + ((i * 5 + studentCounter) % 21)) * 10) / 10;

      let internship = 'NOT_STARTED';
      if (b.year >= 3) {
        internship = i % 3 === 0 ? 'COMPLETED' : i % 3 === 1 ? 'PURSUING' : 'NOT_STARTED';
      }

      let placement = 'NOT_PLACED';
      if (b.year === 4) {
        placement = i < 22 ? 'PLACED' : i === 23 ? 'HIGHER_STUDIES' : 'NOT_PLACED';
      } else if (b.year === 3) {
        placement = i < 8 ? 'PLACED' : 'NOT_PLACED';
      }

      const stu = await prisma.student.create({
        data: {
          studentId: `STU-CSM-${String(studentCounter).padStart(4, '0')}`,
          rollNumber: rollNum,
          name: `${fName} ${lName}`,
          email: `${fName.toLowerCase()}.${lName.toLowerCase()}.${rollNum.toLowerCase()}@csm.edu`,
          phone: `+91 9${String(100000000 + studentCounter * 73921).slice(0, 9)}`,
          year: b.year,
          semester: b.sem,
          section: sec,
          batch: b.batch,
          cgpa: Math.min(9.9, cgpa),
          attendancePct: Math.min(99.0, attendance),
          internshipStatus: internship,
          placementStatus: placement,
        },
      });

      createdStudents.push(stu);
      studentCounter++;
    }
  }

  // Load and seed the user's 254 specific students (Batch 2024-2028, Year 1, Sem 2)
  const fs = require('fs');
  const path = require('path');
  const rawStudents = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'parsed_students.json'), 'utf8'));

  for (const s of rawStudents) {
    const tcName = s.name.replace(/\w\S*/g, (txt: string) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
    const parts = s.name.toLowerCase().split(/\s+/).filter(Boolean);
    const emailPrefix = parts.length > 1 ? `${parts[0]}.${parts[parts.length - 1]}` : parts[0] || 'student';
    const email = `${emailPrefix}.${s.rollNumber.toLowerCase()}@csm.edu`;

    const cgpaHash = (studentCounter * 17) % 30;
    const cgpa = Number((7.0 + (cgpaHash / 10)).toFixed(2));

    const attHash = (studentCounter * 23) % 25;
    const attendancePct = 75 + attHash;

    const stu = await prisma.student.create({
      data: {
        studentId: `STU-2024-${String(studentCounter).padStart(3, '0')}`,
        rollNumber: s.rollNumber,
        name: tcName,
        email: email,
        phone: `+91 9440${String(1000 + studentCounter)}`,
        year: 1,
        semester: 2,
        section: s.section,
        batch: '2024-2028',
        cgpa: cgpa,
        attendancePct: attendancePct,
        internshipStatus: 'NOT_STARTED',
        placementStatus: 'NOT_PLACED',
      },
    });

    createdStudents.push(stu);
    studentCounter++;
  }

  console.log(`🎓 Seeded ${createdStudents.length} students (including 254 students from batch 2024-2028).`);

  // 4. Create 35+ Faculty Activities
  const activityTemplates = [
    { type: 'FDP_ATTENDED', title: 'National FDP on Generative AI & Large Language Models', org: 'IIT Madras', venue: 'Chennai / Hybrid' },
    { type: 'FDP_CONDUCTED', title: 'One-Week Hands-on FDP on Quantum Algorithms with Qiskit', org: 'CSM Dept & IBM Quantum', venue: 'CSM Seminar Hall' },
    { type: 'WORKSHOP', title: 'Deep Learning with PyTorch & GPU Acceleration', org: 'NVIDIA DLI', venue: 'Virtual' },
    { type: 'CONFERENCE', title: 'IEEE International Conference on Advanced Computing (ICAC 2025)', org: 'IEEE Computer Society', venue: 'Bangalore' },
    { type: 'GUEST_LECTURE', title: 'Invited Keynote: Zero Knowledge Cryptography in Blockchain', org: 'BITS Pilani Hyderabad', venue: 'Auditorium' },
    { type: 'CERTIFICATION', title: 'AWS Certified Solutions Architect - Professional', org: 'Amazon Web Services', venue: 'Online' },
    { type: 'MENTORING', title: 'Smart India Hackathon (SIH 2025) Department Mentorship', org: 'Ministry of Education, AICTE', venue: 'CSM Project Lab' },
    { type: 'INDUSTRY_INTERACTION', title: 'Consultancy on Enterprise Distributed Microservices', org: 'Microsoft R&D India', venue: 'Microsoft Campus, Hyd' },
    { type: 'ADMINISTRATIVE', title: 'NBA & NAAC Accreditation Criterion 5 Coordinator', org: 'Institutional IQAC', venue: 'Board Room' },
    { type: 'SEMINAR', title: 'Recent Advances in Spectral Graph Theory and Topological ML', org: 'Indian Mathematical Society', venue: 'Delhi' },
  ];

  for (let i = 0; i < 36; i++) {
    const tmpl = activityTemplates[i % activityTemplates.length];
    const fac = createdFaculty[i % createdFaculty.length];
    const dateOffset = (i * 12) % 180;
    const startDate = new Date(Date.now() - dateOffset * 86400000);

    await prisma.facultyActivity.create({
      data: {
        facultyId: fac.id,
        title: `${tmpl.title} - Session ${Math.floor(i / 10) + 1}`,
        type: tmpl.type,
        role: i % 2 === 0 ? 'Resource Person / Lead' : 'Participant',
        organization: tmpl.org,
        venue: tmpl.venue,
        startDate,
        endDate: new Date(startDate.getTime() + 2 * 86400000),
        academicYear: '2025-26',
        semester: i % 2 === 0 ? 'ODD' : 'EVEN',
        certificateUrl: '/uploads/certificates/faculty-fdp-sample.pdf',
        status: 'COMPLETED',
        description: `Successfully completed active participation and knowledge transfer in ${tmpl.title}.`,
      },
    });
  }
  console.log('📑 Seeded 36 faculty activities.');

  // 5. Create 30+ Student Achievements
  const achievementTemplates = [
    { title: '1st Prize Winner - Smart India Hackathon (SIH)', category: 'HACKATHON', event: 'Smart India Hackathon 2025', level: 'NATIONAL', pos: 'FIRST', org: 'AICTE & MoE' },
    { title: 'Gold Medal - ICPC Asia-West Regional Contest', category: 'CODING', event: 'ACM-ICPC Asia West Final', level: 'INTERNATIONAL', pos: 'FIRST', org: 'ICPC Foundation' },
    { title: 'Best Paper Award - IEEE Student Tech Symposium', category: 'RESEARCH', event: 'IEEE CS TechCon 2025', level: 'NATIONAL', pos: 'FIRST', org: 'IEEE Computer Society' },
    { title: 'Runner-up - Hacktoberfest Global Innovation Challenge', category: 'INNOVATION', event: 'Hacktoberfest 2025', level: 'INTERNATIONAL', pos: 'SECOND', org: 'DigitalOcean & GitHub' },
    { title: 'Winner - National Cyber Shield CTF 2025', category: 'CODING', event: 'National Cyber Shield Contest', level: 'NATIONAL', pos: 'FIRST', org: 'CERT-In' },
    { title: '2nd Place - Inter-University Mathematics Olympiad', category: 'ACADEMIC', event: 'Ramanujan Mathematical Fest', level: 'STATE', pos: 'SECOND', org: 'TIFR & IMS' },
    { title: 'Winner - Google Solution Challenge Track', category: 'INNOVATION', event: 'Google Developer Student Clubs', level: 'INTERNATIONAL', pos: 'FIRST', org: 'Google Developers' },
    { title: '3rd Place - All India University Table Tennis Championship', category: 'SPORTS', event: 'National Inter-University Sports Meet', level: 'NATIONAL', pos: 'THIRD', org: 'AIU Sports' },
    { title: 'Best Startup Pitch - AICTE Startup Fellowship', category: 'ENTREPRENEURSHIP', event: 'National Innovation Conclave', level: 'NATIONAL', pos: 'FIRST', org: 'AICTE Innovation Cell' },
    { title: 'Winner - AWS DeepRacer Autonomous Driving League', category: 'CODING', event: 'AWS DeepRacer Student League', level: 'NATIONAL', pos: 'FIRST', org: 'Amazon Web Services' },
  ];

  for (let i = 0; i < 32; i++) {
    const tmpl = achievementTemplates[i % achievementTemplates.length];
    const stu = createdStudents[i % createdStudents.length];
    const dateOffset = (i * 10) % 200;

    await prisma.achievement.create({
      data: {
        studentId: stu.id,
        title: `${tmpl.title}`,
        category: tmpl.category,
        eventName: tmpl.event,
        date: new Date(Date.now() - dateOffset * 86400000),
        level: tmpl.level,
        position: tmpl.pos,
        organization: tmpl.org,
        certificateUrl: '/uploads/certificates/student-achievement.pdf',
        description: `Recognized for outstanding performance and innovation representing CSM Department.`,
        academicYear: '2025-26',
        verified: true,
      },
    });
  }
  console.log('🏆 Seeded 32 student achievements.');

  // 6. Create 25+ Publications
  const pubTitles = [
    { title: 'Deep Generative Adversarial Networks for Synthetic Medical Image Augmentation', type: 'JOURNAL', venue: 'IEEE Transactions on Medical Imaging', indexing: 'SCOPUS', doi: '10.1109/TMI.2025.3401129', cites: 34, year: 2025 },
    { title: 'Post-Quantum Lattice-Based Key Exchange Protocols: Performance & Benchmarking', type: 'CONFERENCE', venue: 'ACM Conference on Computer and Communications Security (CCS)', indexing: 'WEB_OF_SCIENCE', doi: '10.1145/3576915.3623120', cites: 28, year: 2024 },
    { title: 'Graph Neural Networks for Large-Scale Fraud Detection in Financial Streams', type: 'JOURNAL', venue: 'Elsevier Information Sciences', indexing: 'SCOPUS', doi: '10.1016/j.ins.2024.120489', cites: 45, year: 2024 },
    { title: 'Quantum Circuit Optimization Using Reinforcement Learning with Topological Constraints', type: 'JOURNAL', venue: 'Nature Quantum Information', indexing: 'SCOPUS', doi: '10.1038/s41534-025-00812-4', cites: 52, year: 2025 },
    { title: 'Multilingual Indic-LLM: Low-Resource Fine-Tuning with Parameter Efficient Adapters', type: 'CONFERENCE', venue: 'Annual Meeting of the Association for Computational Linguistics (ACL)', indexing: 'SCOPUS', doi: '10.18653/v1/2024.acl-long.89', cites: 67, year: 2024 },
    { title: 'Edge-AI Vision Framework for Real-Time Autonomous Agricultural Crop Disease Detection', type: 'JOURNAL', venue: 'IEEE Internet of Things Journal', indexing: 'IEEE', doi: '10.1109/JIOT.2024.3389012', cites: 38, year: 2024 },
    { title: 'Spectral Graph Wavelets for High-Dimensional Manifold Learning', type: 'JOURNAL', venue: 'SIAM Journal on Mathematics of Data Science', indexing: 'WEB_OF_SCIENCE', doi: '10.1137/23M1589023', cites: 19, year: 2025 },
    { title: 'Serverless Edge Microservices: Latency Bounds and Autoscaling under Extreme Bursts', type: 'CONFERENCE', venue: 'IEEE INFOCOM 2025', indexing: 'IEEE', doi: '10.1109/INFOCOM52458.2025.10129034', cites: 14, year: 2025 },
    { title: 'Zero-Knowledge Proofs for Privacy-Preserving Decentralized Identity Verification', type: 'JOURNAL', venue: 'IEEE Security & Privacy', indexing: 'SCOPUS', doi: '10.1109/MSEC.2024.3371902', cites: 22, year: 2024 },
    { title: 'Stochastic Optimization Algorithms for Training Deep Overparameterized Models', type: 'JOURNAL', venue: 'Journal of Machine Learning Research (JMLR)', indexing: 'SCOPUS', doi: '10.5555/3648699.3648712', cites: 81, year: 2024 },
    { title: 'System and Method for Adaptive Cryptographic Key Rotation in Distributed Cloud Networks', type: 'PATENT', venue: 'Indian Patent Office (Granted)', indexing: 'OTHER', doi: 'IN-PAT-2024-41098231', cites: 5, year: 2024 },
    { title: 'Advanced Mathematical Foundations of Machine Learning (Book Chapter)', type: 'BOOK_CHAPTER', venue: 'Springer Series in Computational Mathematics', indexing: 'SCOPUS', doi: '10.1007/978-3-031-49021-3_7', cites: 12, year: 2025 },
  ];

  for (let i = 0; i < 26; i++) {
    const p = pubTitles[i % pubTitles.length];
    const fac = createdFaculty[i % createdFaculty.length];
    const stu = createdStudents[i % createdStudents.length];

    await prisma.publication.create({
      data: {
        paperTitle: `${p.title}${i > 11 ? ` (Part ${Math.floor(i / 10) + 1})` : ''}`,
        authors: `${fac.name}, ${stu.name}, et al.`,
        facultyId: fac.id,
        studentId: stu.id,
        journalOrConference: p.venue,
        publicationType: p.type,
        publicationYear: p.year,
        academicYear: '2025-26',
        doi: p.doi,
        publisher: p.venue.includes('IEEE') ? 'IEEE' : p.venue.includes('ACM') ? 'ACM' : p.venue.includes('Elsevier') ? 'Elsevier' : 'Springer',
        indexing: p.indexing,
        citationCount: p.cites + (i % 7) * 3,
        publicationUrl: `https://doi.org/${p.doi}`,
        documentUrl: '/uploads/publications/sample-paper.pdf',
      },
    });
  }
  console.log('📚 Seeded 26 research publications.');

  // 7. Create 12+ Research Projects
  const researchProjects = [
    { title: 'AI-Driven Automated Vulnerability Assessment & Patch Synthesis in Smart Contracts', domain: 'AI & Cyber Security', agency: 'DST - SERB', amount: 48.5, status: 'ACTIVE' },
    { title: 'Quantum Circuit Simulator on Distributed GPU Clusters for NISQ Architectures', domain: 'Quantum Computing', agency: 'AICTE - RPS', amount: 28.0, status: 'ACTIVE' },
    { title: 'Multilingual Indic Health Dialogue Agent for Rural Diagnostic Support', domain: 'NLP & Healthcare', agency: 'ICMR & MeitY', amount: 38.0, status: 'ACTIVE' },
    { title: 'Real-Time Edge-AI Vision for Autonomous Drone Navigational Safety', domain: 'Computer Vision', agency: 'DRDO', amount: 55.0, status: 'ACTIVE' },
    { title: 'Topological Data Analysis and High-Dimensional Graph Spectral Clustering', domain: 'Applied Mathematics', agency: 'National Board for Higher Mathematics (NBHM)', amount: 18.5, status: 'ACTIVE' },
    { title: 'Zero Knowledge Verifiable Computation for Privacy-Preserving Cloud Storage', domain: 'Cryptography', agency: 'MeitY & Industry', amount: 32.0, status: 'ACTIVE' },
    { title: 'Energy-Efficient Neuromorphic Computing Architectures for IoT Sensor Hubs', domain: 'IoT & Embedded', agency: 'DST', amount: 42.0, status: 'COMPLETED' },
    { title: 'Distributed Machine Learning over Unreliable Heterogeneous Wireless Networks', domain: 'Distributed Systems', agency: 'AICTE', amount: 22.5, status: 'COMPLETED' },
    { title: 'Next-Generation High-Speed Algorithmic Trading with Low-Latency FPGA Accelerators', domain: 'Financial Computing', agency: 'Industry Sponsored (HFT Labs)', amount: 60.0, status: 'ACTIVE' },
    { title: 'Automated Theorem Proving via Deep Reinforcement Learning in Lean 4', domain: 'Mathematical Logic & AI', agency: 'SERB CRG', amount: 35.0, status: 'ACTIVE' },
    { title: 'Bioinformatics Pipeline for Variant Calling in Rare Genetic Disorders', domain: 'Bioinformatics', agency: 'DBT India', amount: 26.0, status: 'ACTIVE' },
    { title: 'Privacy-First Federated Learning for Multi-Hospital Clinical Data Analytics', domain: 'Data Science', agency: 'DST & MeitY', amount: 44.0, status: 'PROPOSED' },
  ];

  for (let i = 0; i < researchProjects.length; i++) {
    const pr = researchProjects[i];
    const fac = createdFaculty[i % createdFaculty.length];

    await prisma.researchProject.create({
      data: {
        projectTitle: pr.title,
        piFacultyId: fac.id,
        coPiNames: `${createdFaculty[(i + 1) % createdFaculty.length].name}, ${createdFaculty[(i + 2) % createdFaculty.length].name}`,
        domain: pr.domain,
        fundingAgency: pr.agency,
        grantAmount: pr.amount,
        startDate: new Date(Date.now() - (i * 90 + 30) * 86400000),
        endDate: pr.status === 'COMPLETED' ? new Date(Date.now() - 10 * 86400000) : new Date(Date.now() + 365 * 86400000),
        academicYear: '2025-26',
        status: pr.status,
        description: `High-impact sponsored project advancing state of the art in ${pr.domain}.`,
        documentUrl: '/uploads/research/grant-sanction-letter.pdf',
      },
    });
  }
  console.log('🔬 Seeded 12 sponsored research projects.');

  // 8. Create 40+ Placements
  const placementData = [
    { company: 'Google', role: 'Software Engineer L3', pkg: 44.5 },
    { company: 'Google', role: 'Site Reliability Engineer', pkg: 42.0 },
    { company: 'Amazon', role: 'SDE-1 (AWS Cloud)', pkg: 38.5 },
    { company: 'Amazon', role: 'Software Development Engineer', pkg: 36.0 },
    { company: 'Amazon', role: 'SDE-1 (Amazon.com)', pkg: 34.0 },
    { company: 'Flipkart', role: 'Software Development Engineer', pkg: 28.0 },
    { company: 'Flipkart', role: 'Data Engineer', pkg: 24.0 },
    { company: 'Flipkart', role: 'Backend Engineer', pkg: 22.0 },
    { company: 'TCS', role: 'Digital Specialist Engineer', pkg: 9.5 },
    { company: 'TCS', role: 'Assistant System Engineer', pkg: 7.5 },
    { company: 'TCS', role: 'System Engineer', pkg: 8.0 },
    { company: 'TCS', role: 'Digital Systems Engineer', pkg: 7.0 },
    { company: 'RealPage', role: 'Software Engineer', pkg: 18.0 },
    { company: 'RealPage', role: 'Associate Software Engineer', pkg: 14.5 },
    { company: 'Microsoft', role: 'Software Development Engineer', pkg: 42.0 },
    { company: 'Cisco Systems', role: 'Network Software Engineer', pkg: 24.0 },
    { company: 'Qualcomm', role: 'Embedded Systems Engineer', pkg: 22.5 },
    { company: 'Goldman Sachs', role: 'Quantitative Analyst & SDE', pkg: 28.0 },
    { company: 'Oracle', role: 'Cloud Platform Engineer', pkg: 19.5 },
    { company: 'Adobe', role: 'Computer Scientist I', pkg: 32.0 },
    { company: 'Morgan Stanley', role: 'Technology Analyst', pkg: 25.0 },
    { company: 'Salesforce', role: 'Member of Technical Staff', pkg: 30.0 },
    { company: 'JPMorgan Chase', role: 'Software Engineer', pkg: 18.0 },
    { company: 'Samsung R&D', role: 'AI / ML Engineer', pkg: 20.0 },
    { company: 'Texas Instruments', role: 'Software Design Engineer', pkg: 21.0 },
    { company: 'Intel Corporation', role: 'Graphics Software Engineer', pkg: 19.0 },
    { company: 'Accenture', role: 'Associate Software Engineer', pkg: 6.5 },
    { company: 'Infosys', role: 'Specialist Programmer', pkg: 9.5 },
    { company: 'Cognizant', role: 'GenC Next Engineer', pkg: 6.75 },
    { company: 'Capgemini', role: 'Senior Analyst', pkg: 7.0 },
    { company: 'Wipro', role: 'Project Engineer', pkg: 6.5 },
  ];

  // Placed students from 4th and 3rd year
  const eligiblePlacedStudents = createdStudents.filter(s => s.placementStatus === 'PLACED');
  for (let i = 0; i < eligiblePlacedStudents.length; i++) {
    const p = placementData[i % placementData.length];
    const stu = eligiblePlacedStudents[i];

    await prisma.placement.create({
      data: {
        studentId: stu.id,
        companyName: p.company,
        jobRole: p.role,
        packageLpa: p.pkg,
        placementDate: new Date(Date.now() - (i * 8 + 5) * 86400000),
        academicYear: '2025-26',
        offerLetterUrl: '/uploads/placements/offer-letter-sample.pdf',
        isInternshipIncluded: p.pkg > 15,
      },
    });
  }
  console.log(`💼 Seeded ${eligiblePlacedStudents.length} placement records.`);

  // 9. Create 6 Specialized Laboratories
  const labs = [
    {
      code: 'CSM-LAB-01',
      name: 'AI & Data Science Supercomputing Lab',
      location: 'Block-B, Room 302',
      capacity: 65,
      workstations: 65,
      hours: 45,
      facultyId: createdFaculty[0].id,
      equipment: '65x Dell Precision Workstations with NVIDIA RTX 4090 GPUs, 2x NVIDIA DGX A100 Server Racks, Gigabit Optical Backbone',
    },
    {
      code: 'CSM-LAB-02',
      name: 'Advanced Programming & Algorithms Lab',
      location: 'Block-B, Room 305',
      capacity: 60,
      workstations: 60,
      hours: 40,
      facultyId: createdFaculty[1].id,
      equipment: '60x Intel Core i7 13th Gen Systems, Ubuntu Linux 24.04 LTS, Clang/GCC/Rust Toolchains, LeetCode Institutional Portal',
    },
    {
      code: 'CSM-LAB-03',
      name: 'Cyber Security & Cryptography Lab',
      location: 'Block-B, Room 309',
      capacity: 55,
      workstations: 55,
      hours: 40,
      facultyId: createdFaculty[1].id,
      equipment: '55x Hardware-Isolated Workstations, Hardware Security Modules (HSM), Wireshark Packet Analyzers, Kali Linux Suite',
    },
    {
      code: 'CSM-LAB-04',
      name: 'Computational Mathematics & Simulation Lab',
      location: 'Block-B, Room 311',
      capacity: 50,
      workstations: 50,
      hours: 40,
      facultyId: createdFaculty[4].id,
      equipment: '50x Workstations with MATLAB Campus License, Wolfram Mathematica, Maple, Octave, SageMath Clusters',
    },
    {
      code: 'CSM-LAB-05',
      name: 'IoT & Embedded Systems Prototyping Lab',
      location: 'Block-B, Room 315',
      capacity: 45,
      workstations: 45,
      hours: 35,
      facultyId: createdFaculty[14].id,
      equipment: '45x Raspberry Pi 5 & Jetson Orin Nano Kits, ESP32 Microcontrollers, Digital Storage Oscilloscopes, 3D Printers',
    },
    {
      code: 'CSM-LAB-06',
      name: 'Project & Innovation Incubation Centre',
      location: 'Block-B, Room 319',
      capacity: 70,
      workstations: 70,
      hours: 50,
      facultyId: createdFaculty[2].id,
      equipment: '70x Collaborative Workstations, VR/AR Headsets (Meta Quest 3), High-Definition Interactive Smart Boards',
    },
  ];

  const createdLabs = [];
  for (const l of labs) {
    const created = await prisma.laboratory.create({
      data: {
        labCode: l.code,
        labName: l.name,
        location: l.location,
        capacity: l.capacity,
        totalWorkstations: l.workstations,
        availableHoursPerWeek: l.hours,
        responsibleFacultyId: l.facultyId,
        equipmentList: l.equipment,
        status: 'OPERATIONAL',
      },
    });
    createdLabs.push(created);

    // Create realistic usage logs
    for (let u = 1; u <= 6; u++) {
      await prisma.labUsage.create({
        data: {
          labId: created.id,
          facultyId: l.facultyId,
          subjectName: u % 2 === 0 ? 'Machine Learning Lab (CSM302)' : 'Data Structures & Algorithms Lab (CSM201)',
          studentBatch: `CSM ${u % 2 === 0 ? '3rd' : '2nd'} Year Sec-${u % 2 === 0 ? 'A' : 'B'}`,
          scheduledDate: new Date(Date.now() - u * 4 * 86400000),
          startTime: '09:30 AM',
          endTime: '12:30 PM',
          actualHoursUsed: 3.5,
          academicYear: '2025-26',
          remarks: 'Conducted regular laboratory practical session with 98% attendance.',
        },
      });
    }

    // Add 1 sample maintenance ticket for Lab 3 and Lab 5
    if (l.code === 'CSM-LAB-03' || l.code === 'CSM-LAB-05') {
      await prisma.labMaintenance.create({
        data: {
          labId: created.id,
          issueTitle: l.code === 'CSM-LAB-03' ? 'Network Switch Port 12 Packet Drop' : 'Soldering Station Heating Element Replacement',
          description: 'Scheduled preventive maintenance and firmware update.',
          reportedBy: 'Lab Technician R. Suresh',
          priority: 'MEDIUM',
          status: 'OPEN',
        },
      });
    }
  }
  console.log(`🖥️ Seeded ${createdLabs.length} laboratories with usage logs and maintenance tickets.`);

  // 10. Create 15+ Department Events
  const events = [
    { name: 'CSM Innovate 2025 - National 36-Hour Hackathon', type: 'HACKATHON', participants: 420, ext: 280, venue: 'Central Auditorium & CSM Labs', status: 'COMPLETED' },
    { name: 'International Symposium on Frontier Mathematics in AI', type: 'CONFERENCE', participants: 350, ext: 210, venue: 'CSM Seminar Hall', status: 'COMPLETED' },
    { name: 'National Workshop on Quantum Computing with IBM Qiskit', type: 'WORKSHOP', participants: 180, ext: 95, venue: 'Supercomputing Lab', status: 'COMPLETED' },
    { name: 'Faculty Development Program on LLMs and LangChain', type: 'FDP', participants: 75, ext: 45, venue: 'Block-B Board Room', status: 'COMPLETED' },
    { name: 'Industry Keynote: Google Cloud Scalability Architecture', type: 'GUEST_LECTURE', participants: 250, ext: 60, venue: 'Auditorium A', status: 'COMPLETED' },
    { name: 'Annual Mathematics Day & Ramanujan Colloquium', type: 'TECHNICAL', participants: 300, ext: 120, venue: 'Mathematics Centre', status: 'COMPLETED' },
    { name: 'Cyber Warfare Capture-The-Flag (CTF 2025)', type: 'TECHNICAL', participants: 160, ext: 100, venue: 'Cyber Lab', status: 'COMPLETED' },
    { name: 'CSM Cultural Fest & Student Talent Night', type: 'CULTURAL', participants: 500, ext: 150, venue: 'Open Air Amphitheatre', status: 'COMPLETED' },
    { name: 'Industry Conclave on Data Science & FinTech Opportunities', type: 'INDUSTRY_INTERACTION', participants: 220, ext: 80, venue: 'Executive Hall', status: 'COMPLETED' },
    { name: 'Hands-on Bootcamp: Rust for High-Performance Systems', type: 'WORKSHOP', participants: 140, ext: 50, venue: 'Programming Lab', status: 'COMPLETED' },
    { name: 'Upcoming: National Summit on Post-Quantum Cryptography', type: 'CONFERENCE', participants: 300, ext: 200, venue: 'Convention Centre', status: 'UPCOMING' },
    { name: 'Upcoming: CSM Annual Alumni Leadership Forum 2026', type: 'SEMINAR', participants: 180, ext: 120, venue: 'CSM Seminar Hall', status: 'UPCOMING' },
  ];

  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    const fac = createdFaculty[i % createdFaculty.length];
    const isUpcoming = e.status === 'UPCOMING';
    const startDate = isUpcoming ? new Date(Date.now() + (i * 15 + 10) * 86400000) : new Date(Date.now() - (i * 20 + 5) * 86400000);

    await prisma.departmentEvent.create({
      data: {
        eventName: e.name,
        eventType: e.type,
        startDate,
        endDate: new Date(startDate.getTime() + 2 * 86400000),
        venue: e.venue,
        organizer: 'CSM Department & ACM Student Chapter',
        facultyCoordinatorId: fac.id,
        studentCoordinator: `${createdStudents[i % createdStudents.length].name}`,
        participantsCount: e.participants,
        externalParticipants: e.ext,
        description: `Flagship departmental event focusing on academic excellence, technical skills, and research dissemination.`,
        outcome: `High satisfaction score (4.8/5.0). 15 research collaborations and 4 student internship offers originated from this event.`,
        coverImageUrl: '/uploads/events/event-cover-sample.jpg',
        documentsUrl: '/uploads/events/event-summary-report.pdf',
        academicYear: '2025-26',
        status: e.status,
      },
    });
  }
  console.log(`🎉 Seeded ${events.length} department events.`);

  // 11. Create 12 Accreditation Criteria (NBA / NAAC / NIRF)
  const criteriaData = [
    { num: 'Criterion 1', title: 'Vision, Mission & Program Educational Objectives (PEOs)', cat: 'TEACHING_LEARNING', req: 'Documented departmental vision aligned with institute mission, PEO statements with stakeholder feedback surveys.', reqDocs: 5, uploaded: 5, pct: 100, status: 'COMPLETED' },
    { num: 'Criterion 2', title: 'Program Curriculum & Teaching-Learning Processes', cat: 'TEACHING_LEARNING', req: 'OBE course files, bloom taxonomy mapping, rubric assessments, and ICT pedagogical evidence.', reqDocs: 6, uploaded: 6, pct: 100, status: 'COMPLETED' },
    { num: 'Criterion 3', title: 'Course Outcomes & Program Outcomes (CO-PO) Attainment', cat: 'ACADEMIC_RECORDS', req: 'Direct and indirect attainment calculation sheets, threshold benchmarking, and continuous improvement action logs.', reqDocs: 6, uploaded: 5, pct: 83.3, status: 'IN_PROGRESS' },
    { num: 'Criterion 4', title: 'Students Performance & Graduation Outcomes', cat: 'STUDENTS', req: 'Enrollment stats, transition rates, academic pass percentage, and university rank holders records.', reqDocs: 5, uploaded: 5, pct: 100, status: 'COMPLETED' },
    { num: 'Criterion 5', title: 'Faculty Information, Cadre Ratio & Contributions', cat: 'FACULTY', req: 'Student-to-Faculty Ratio (SFR <= 1:15), Ph.D. retention percentage, FDP certifications, and faculty awards.', reqDocs: 8, uploaded: 7, pct: 87.5, status: 'IN_PROGRESS' },
    { num: 'Criterion 6', title: 'Research Publications, Patents & Sponsored Projects', cat: 'RESEARCH', req: 'Scopus/WoS journal copies, grant sanction orders, patent grant certificates, and citation index proof.', reqDocs: 8, uploaded: 7, pct: 87.5, status: 'IN_PROGRESS' },
    { num: 'Criterion 7', title: 'Student Achievements & Co-Curricular Laurels', cat: 'ACHIEVEMENTS', req: 'Hackathon trophies, certificates of merit, sports achievements, and student club active registers.', reqDocs: 5, uploaded: 4, pct: 80.0, status: 'IN_PROGRESS' },
    { num: 'Criterion 8', title: 'Campus Placements & Higher Education Tracking', cat: 'PLACEMENTS', req: 'Verified appointment letters, median CTC salary records, higher education admit cards (GATE/GRE).', reqDocs: 6, uploaded: 5, pct: 83.3, status: 'IN_PROGRESS' },
    { num: 'Criterion 9', title: 'Continuous Improvement & Action Taken Reports (ATR)', cat: 'ACADEMIC_RECORDS', req: 'IQAC meeting minutes, action taken on feedback from employers, alumni, students, and parents.', reqDocs: 5, uploaded: 4, pct: 80.0, status: 'IN_PROGRESS' },
    { num: 'Criterion 10', title: 'Laboratory Infrastructure, Technical Support & Safety', cat: 'LABORATORIES', req: 'Hardware/Software inventory registers, logbooks, AMC maintenance contracts, and safety audits.', reqDocs: 6, uploaded: 6, pct: 100, status: 'COMPLETED' },
    { num: 'Criterion 11', title: 'Industry Collaboration, MoUs & Consultancy', cat: 'INDUSTRY_INTERACTION', req: 'Active signed MoUs with tech companies, joint hackathons, consultancy revenue vouchers.', reqDocs: 5, uploaded: 3, pct: 60.0, status: 'PENDING' },
    { num: 'Criterion 12', title: 'Department Events, Outreach & Societal Impact', cat: 'EVENTS', req: 'Event proceedings, budget utilization reports, participant feedback forms, and press releases.', reqDocs: 5, uploaded: 4, pct: 80.0, status: 'IN_PROGRESS' },
  ];

  for (let i = 0; i < criteriaData.length; i++) {
    const c = criteriaData[i];
    const fac = createdFaculty[i % createdFaculty.length];

    const createdCriterion = await prisma.accreditationCriterion.create({
      data: {
        criterionNumber: c.num,
        title: c.title,
        category: c.cat,
        requirement: c.req,
        responsibleFacultyId: fac.id,
        requiredEvidenceCount: c.reqDocs,
        uploadedEvidenceCount: c.uploaded,
        dueDate: new Date(Date.now() + (30 + i * 10) * 86400000),
        status: c.status,
        completionPercentage: c.pct,
        remarks: c.pct === 100 ? 'All evidence verified by Department IQAC.' : 'Pending final documentation from 2 faculty coordinators.',
      },
    });

    // Seed sample evidence files
    for (let docIdx = 1; docIdx <= c.uploaded; docIdx++) {
      await prisma.accreditationEvidence.create({
        data: {
          criterionId: createdCriterion.id,
          title: `Evidence Proof ${docIdx} - ${c.title.split(' ')[0]} Verified Documents`,
          documentType: docIdx % 2 === 0 ? 'PDF' : 'EXCEL',
          fileUrl: `/uploads/evidence/criterion-${i + 1}-proof-${docIdx}.pdf`,
          uploadedBy: fac.name,
          verified: true,
        },
      });
    }
  }
  console.log(`📋 Seeded 12 NBA/NAAC Accreditation Criteria with evidence files.`);

  // 12. Create Initial Notifications
  const initialNotifications = [
    { title: 'New Scopus Research Publication', message: 'Dr. Rajeshwari Sharma published a paper in IEEE Transactions on Medical Imaging.', cat: 'PUBLICATION', type: 'SUCCESS' },
    { title: 'Campus Placement Update', message: 'Aarav Sharma secured 44.5 LPA offer at Google as Software Engineer.', cat: 'PLACEMENT', type: 'SUCCESS' },
    { title: 'Hackathon Victory!', message: 'CSM team won 1st Prize in Smart India Hackathon (SIH 2025) with ₹1 Lakh cash prize.', cat: 'ACHIEVEMENT', type: 'SUCCESS' },
    { title: 'NBA Criterion 11 Due Soon', message: 'Industry MoUs & Consultancy evidence deadline approaching in 15 days.', cat: 'ACCREDITATION', type: 'WARNING' },
    { title: 'Lab Maintenance Alert', message: 'Cyber Security Lab network switch reported packet drop issue (Priority: Medium).', cat: 'MAINTENANCE', type: 'WARNING' },
    { title: 'Sponsored Grant Sanctioned', message: 'DST sanctioned ₹48.5 Lakhs project on Smart Contract Vulnerability Assessment.', cat: 'RESEARCH', type: 'SUCCESS' },
  ];

  for (const n of initialNotifications) {
    await prisma.notification.create({
      data: {
        title: n.title,
        message: n.message,
        category: n.cat,
        type: n.type,
        read: false,
      },
    });
  }
  console.log('🔔 Seeded initial live notifications.');

  // 13. Create Initial Audit Logs
  await prisma.auditLog.create({
    data: {
      userName: 'Dr. Rajeshwari Sharma (HOD)',
      role: 'ADMIN_HOD',
      action: 'LOGIN',
      module: 'AUTH',
      details: 'Department HOD signed into Command Center',
      ipAddress: '192.168.1.10',
    },
  });

  await prisma.auditLog.create({
    data: {
      userName: 'System Auto-Seed',
      role: 'ADMIN_HOD',
      action: 'CREATE',
      module: 'SYSTEM',
      details: 'Populated normalized departmental baseline records for 2025-26',
      ipAddress: '127.0.0.1',
    },
  });

  console.log('📜 Seeded initial audit logs.');
  console.log('✨ All seed data created successfully!');
}

main()
  .catch(e => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
