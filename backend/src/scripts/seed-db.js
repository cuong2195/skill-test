const { Pool } = require('pg');
const argon2 = require('argon2');
require('dotenv').config();

console.log('🌱 [DATABASE SEEDING] Starting database seeding process...\n');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

/**
 * Comprehensive database seeding script
 * Creates initial data for testing and development
 */
async function seedDatabase() {
    const client = await pool.connect();
    
    try {
        console.log('📂 Starting transaction...');
        await client.query('BEGIN');
        
        // 1. Seed Roles
        console.log('👑 Seeding roles...');
        await seedRoles(client);
        
        // 2. Seed Admin User
        console.log('👤 Seeding admin user...');
        await seedAdminUser(client);
        
        // 3. Seed Classes and Sections
        console.log('🏫 Seeding classes and sections...');
        await seedClassesAndSections(client);
        
        // 4. Seed Departments
        console.log('🏢 Seeding departments...');
        await seedDepartments(client);
        
        // 5. Seed Teacher/Staff Users
        console.log('👨‍🏫 Seeding teachers and staff...');
        await seedTeachersAndStaff(client);
        
        // 6. Seed Class Teachers (assign teachers to classes)
        console.log('📚 Assigning class teachers...');
        await seedClassTeachers(client);
        
        // 7. Seed Student Users
        console.log('👨‍🎓 Seeding students...');
        await seedStudents(client);
        
        // 8. Seed Permissions and Role Permissions
        console.log('🔐 Seeding permissions...');
        await seedPermissions(client);
        
        // 9. Seed Leave Policies
        console.log('📋 Seeding leave policies...');
        await seedLeavePolicies(client);
        
        // 10. Seed Sample Notices
        console.log('📢 Seeding notices...');
        await seedNotices(client);
        
        await client.query('COMMIT');
        console.log('\n✅ Database seeding completed successfully!');
        
        // Display summary
        await displaySummary(client);
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Database seeding failed:', error.message);
        console.error('📋 Full error:', error);
        throw error;
    } finally {
        client.release();
    }
}

async function seedRoles(client) {
    const roles = [
        { id: 1, name: 'admin', description: 'System Administrator' },
        { id: 2, name: 'teacher', description: 'Teacher/Staff Member' },
        { id: 3, name: 'student', description: 'Student' },
        { id: 4, name: 'parent', description: 'Parent/Guardian' }
    ];
    
    for (const role of roles) {
        await client.query(`
            INSERT INTO roles (id, name, description, is_active, created_dt)
            VALUES ($1, $2, $3, true, NOW())
            ON CONFLICT (id) DO UPDATE SET
                name = EXCLUDED.name,
                description = EXCLUDED.description,
                updated_dt = NOW()
        `, [role.id, role.name, role.description]);
    }
    
    console.log(`   ✅ Seeded ${roles.length} roles`);
}

async function seedAdminUser(client) {
    const hashedPassword = await argon2.hash('3OU4zn3q6Zh9');
    
    await client.query(`
        INSERT INTO users (id, name, email, password, role_id, is_active, is_email_verified, created_dt)
        VALUES (1, 'John Doe', 'admin@school-admin.com', $1, 1, true, true, NOW())
        ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name,
            email = EXCLUDED.email,
            password = EXCLUDED.password,
            updated_dt = NOW()
    `, [hashedPassword]);
    
    // Admin profile
    await client.query(`
        INSERT INTO user_profiles (user_id, phone, gender, created_dt)
        VALUES (1, '+1-555-0001', 'Male', NOW())
        ON CONFLICT (user_id) DO UPDATE SET
            phone = EXCLUDED.phone,
            gender = EXCLUDED.gender,
            updated_dt = NOW()
    `);
    
    console.log('   ✅ Seeded admin user: admin@school-admin.com');
}

async function seedClassesAndSections(client) {
    const classes = [
        { id: 1, name: 'Grade 1', description: 'First Grade' },
        { id: 2, name: 'Grade 2', description: 'Second Grade' },
        { id: 3, name: 'Grade 3', description: 'Third Grade' },
        { id: 4, name: 'Grade 4', description: 'Fourth Grade' },
        { id: 5, name: 'Grade 5', description: 'Fifth Grade' },
        { id: 6, name: 'Grade 6', description: 'Sixth Grade' },
        { id: 7, name: 'Grade 7', description: 'Seventh Grade' },
        { id: 8, name: 'Grade 8', description: 'Eighth Grade' },
        { id: 9, name: 'Grade 9', description: 'Ninth Grade' },
        { id: 10, name: 'Grade 10', description: 'Tenth Grade' }
    ];
    
    for (const cls of classes) {
        await client.query(`
            INSERT INTO classes (id, name, description, is_active, created_dt, reporter_id)
            VALUES ($1, $2, $3, true, NOW(), 1)
            ON CONFLICT (id) DO UPDATE SET
                name = EXCLUDED.name,
                description = EXCLUDED.description,
                updated_dt = NOW()
        `, [cls.id, cls.name, cls.description]);
    }
    
    // Sections
    const sections = ['A', 'B', 'C'];
    let sectionId = 1;
    
    for (const cls of classes) {
        for (const sectionName of sections) {
            await client.query(`
                INSERT INTO sections (id, name, class_id, capacity, is_active, created_dt, reporter_id)
                VALUES ($1, $2, $3, 30, true, NOW(), 1)
                ON CONFLICT (id) DO UPDATE SET
                    name = EXCLUDED.name,
                    class_id = EXCLUDED.class_id,
                    capacity = EXCLUDED.capacity,
                    updated_dt = NOW()
            `, [sectionId, sectionName, cls.id]);
            sectionId++;
        }
    }
    
    console.log(`   ✅ Seeded ${classes.length} classes and ${classes.length * sections.length} sections`);
}

async function seedDepartments(client) {
    const departments = [
        { id: 1, name: 'Mathematics', description: 'Mathematics Department' },
        { id: 2, name: 'Science', description: 'Science Department' },
        { id: 3, name: 'English', description: 'English Department' },
        { id: 4, name: 'Social Studies', description: 'Social Studies Department' },
        { id: 5, name: 'Physical Education', description: 'Physical Education Department' },
        { id: 6, name: 'Arts', description: 'Arts Department' },
        { id: 7, name: 'Administration', description: 'Administration Department' }
    ];
    
    for (const dept of departments) {
        await client.query(`
            INSERT INTO departments (id, name, description, is_active, created_dt, reporter_id)
            VALUES ($1, $2, $3, true, NOW(), 1)
            ON CONFLICT (id) DO UPDATE SET
                name = EXCLUDED.name,
                description = EXCLUDED.description,
                updated_dt = NOW()
        `, [dept.id, dept.name, dept.description]);
    }
    
    console.log(`   ✅ Seeded ${departments.length} departments`);
}

async function seedTeachersAndStaff(client) {
    const teachers = [
        { id: 2, name: 'Sarah Johnson', email: 'sarah.johnson@school.edu', department_id: 1, phone: '+1-555-0101' },
        { id: 6, name: 'Michael Brown', email: 'michael.brown@school.edu', department_id: 2, phone: '+1-555-0102' },
        { id: 7, name: 'Emily Davis', email: 'emily.davis@school.edu', department_id: 3, phone: '+1-555-0103' },
        { id: 8, name: 'David Wilson', email: 'david.wilson@school.edu', department_id: 4, phone: '+1-555-0104' },
        { id: 9, name: 'Lisa Anderson', email: 'lisa.anderson@school.edu', department_id: 5, phone: '+1-555-0105' },
        { id: 10, name: 'James Taylor', email: 'james.taylor@school.edu', department_id: 6, phone: '+1-555-0106' }
    ];
    
    const defaultPassword = await argon2.hash('teacher123');
    
    for (const teacher of teachers) {
        await client.query(`
            INSERT INTO users (id, name, email, password, role_id, is_active, is_email_verified, created_dt, reporter_id)
            VALUES ($1, $2, $3, $4, 2, true, true, NOW(), 1)
            ON CONFLICT (id) DO UPDATE SET
                name = EXCLUDED.name,
                email = EXCLUDED.email,
                updated_dt = NOW()
        `, [teacher.id, teacher.name, teacher.email, defaultPassword]);
        
        await client.query(`
            INSERT INTO user_profiles (user_id, phone, gender, department_id, created_dt)
            VALUES ($1, $2, 'Male', $3, NOW())
            ON CONFLICT (user_id) DO UPDATE SET
                phone = EXCLUDED.phone,
                department_id = EXCLUDED.department_id,
                updated_dt = NOW()
        `, [teacher.id, teacher.phone, teacher.department_id]);
    }
    
    console.log(`   ✅ Seeded ${teachers.length} teachers`);
}

async function seedClassTeachers(client) {
    const classTeacherAssignments = [
        { class_name: 'Grade 10', section_name: 'A', teacher_id: 2 },
        { class_name: 'Grade 9', section_name: 'A', teacher_id: 6 },
        { class_name: 'Grade 8', section_name: 'A', teacher_id: 7 },
        { class_name: 'Grade 7', section_name: 'A', teacher_id: 8 },
        { class_name: 'Grade 6', section_name: 'A', teacher_id: 9 }
    ];
    
    for (const assignment of classTeacherAssignments) {
        await client.query(`
            INSERT INTO class_teachers (class_name, section_name, teacher_id, is_active, created_dt, reporter_id)
            VALUES ($1, $2, $3, true, NOW(), 1)
            ON CONFLICT (class_name, section_name) DO UPDATE SET
                teacher_id = EXCLUDED.teacher_id,
                updated_dt = NOW()
        `, [assignment.class_name, assignment.section_name, assignment.teacher_id]);
    }
    
    console.log(`   ✅ Assigned ${classTeacherAssignments.length} class teachers`);
}

async function seedStudents(client) {
    const students = [
        {
            id: 3,
            name: 'Alice Johnson',
            email: 'alice@student.com',
            phone: '+1-555-1001',
            gender: 'Female',
            dob: '2008-03-15',
            class_name: 'Grade 10',
            section_name: 'A',
            roll: 1,
            father_name: 'Robert Johnson',
            father_phone: '+1-555-2001',
            mother_name: 'Maria Johnson',
            mother_phone: '+1-555-2002',
            current_address: '123 Oak Street, Springfield, IL 62701',
            permanent_address: '123 Oak Street, Springfield, IL 62701',
            admission_dt: '2023-08-15'
        },
        {
            id: 4,
            name: 'Bob Smith',
            email: 'bob@student.com',
            phone: '+1-555-1002',
            gender: 'Male',
            dob: '2008-07-22',
            class_name: 'Grade 10',
            section_name: 'A',
            roll: 2,
            father_name: 'John Smith',
            father_phone: '+1-555-2003',
            mother_name: 'Susan Smith',
            mother_phone: '+1-555-2004',
            current_address: '456 Pine Avenue, Springfield, IL 62702',
            permanent_address: '456 Pine Avenue, Springfield, IL 62702',
            admission_dt: '2023-08-15'
        },
        {
            id: 5,
            name: 'Carol Davis',
            email: 'carol@student.com',
            phone: '+1-555-1003',
            gender: 'Female',
            dob: '2008-11-08',
            class_name: 'Grade 10',
            section_name: 'A',
            roll: 3,
            father_name: 'William Davis',
            father_phone: '+1-555-2005',
            mother_name: 'Patricia Davis',
            mother_phone: '+1-555-2006',
            current_address: '789 Elm Drive, Springfield, IL 62703',
            permanent_address: '789 Elm Drive, Springfield, IL 62703',
            admission_dt: '2023-08-15'
        }
    ];
    
    const defaultPassword = await argon2.hash('student123');
    
    for (const student of students) {
        // Get teacher ID for this class/section
        const teacherResult = await client.query(
            'SELECT teacher_id FROM class_teachers WHERE class_name = $1 AND section_name = $2',
            [student.class_name, student.section_name]
        );
        const reporterId = teacherResult.rows[0]?.teacher_id || 1;
        
        await client.query(`
            INSERT INTO users (id, name, email, password, role_id, is_active, is_email_verified, created_dt, reporter_id)
            VALUES ($1, $2, $3, $4, 3, true, false, NOW(), $5)
            ON CONFLICT (id) DO UPDATE SET
                name = EXCLUDED.name,
                email = EXCLUDED.email,
                updated_dt = NOW()
        `, [student.id, student.name, student.email, defaultPassword, reporterId]);
        
        await client.query(`
            INSERT INTO user_profiles (
                user_id, phone, gender, dob, class_name, section_name, roll,
                father_name, father_phone, mother_name, mother_phone,
                current_address, permanent_address, admission_dt, created_dt
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW())
            ON CONFLICT (user_id) DO UPDATE SET
                phone = EXCLUDED.phone,
                gender = EXCLUDED.gender,
                dob = EXCLUDED.dob,
                class_name = EXCLUDED.class_name,
                section_name = EXCLUDED.section_name,
                roll = EXCLUDED.roll,
                father_name = EXCLUDED.father_name,
                father_phone = EXCLUDED.father_phone,
                mother_name = EXCLUDED.mother_name,
                mother_phone = EXCLUDED.mother_phone,
                current_address = EXCLUDED.current_address,
                permanent_address = EXCLUDED.permanent_address,
                admission_dt = EXCLUDED.admission_dt,
                updated_dt = NOW()
        `, [
            student.id, student.phone, student.gender, student.dob,
            student.class_name, student.section_name, student.roll,
            student.father_name, student.father_phone,
            student.mother_name, student.mother_phone,
            student.current_address, student.permanent_address, student.admission_dt
        ]);
    }
    
    console.log(`   ✅ Seeded ${students.length} students`);
}

async function seedPermissions(client) {
    // This would be a more complex seeding based on your actual permissions structure
    console.log('   ✅ Permissions seeding skipped (implement based on your permissions table structure)');
}

async function seedLeavePolicies(client) {
    // Sample leave policies
    console.log('   ✅ Leave policies seeding skipped (implement based on your leave policies structure)');
}

async function seedNotices(client) {
    // Sample notices
    console.log('   ✅ Notices seeding skipped (implement based on your notices structure)');
}

async function displaySummary(client) {
    console.log('\n📊 DATABASE SEEDING SUMMARY:');
    console.log('============================');
    
    const tables = [
        { name: 'roles', query: 'SELECT COUNT(*) FROM roles' },
        { name: 'users', query: 'SELECT COUNT(*) FROM users' },
        { name: 'user_profiles', query: 'SELECT COUNT(*) FROM user_profiles' },
        { name: 'classes', query: 'SELECT COUNT(*) FROM classes' },
        { name: 'sections', query: 'SELECT COUNT(*) FROM sections' },
        { name: 'departments', query: 'SELECT COUNT(*) FROM departments' },
        { name: 'class_teachers', query: 'SELECT COUNT(*) FROM class_teachers' }
    ];
    
    for (const table of tables) {
        try {
            const result = await client.query(table.query);
            const count = result.rows[0].count;
            console.log(`📋 ${table.name.padEnd(15)}: ${count} records`);
        } catch (error) {
            console.log(`❌ ${table.name.padEnd(15)}: Error getting count`);
        }
    }
    
    console.log('\n👤 USER ACCOUNTS:');
    console.log('================');
    console.log('Admin: admin@school-admin.com / 3OU4zn3q6Zh9');
    console.log('Teachers: teacher123 (for all teacher accounts)');
    console.log('Students: student123 (for all student accounts)');
    
    console.log('\n🎓 STUDENTS VIEW:');
    try {
        const studentsResult = await client.query('SELECT COUNT(*) FROM students');
        console.log(`📚 Students in view: ${studentsResult.rows[0].count}`);
    } catch (error) {
        console.log('❌ Students view not available (create with: CREATE VIEW students AS SELECT * FROM users WHERE role_id = 3)');
    }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n📴 Shutting down seeding process...');
    await pool.end();
    process.exit(0);
});

// Run seeding
if (require.main === module) {
    seedDatabase()
        .then(() => {
            console.log('\n🎉 Seeding completed successfully!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n💥 Seeding failed:', error.message);
            process.exit(1);
        })
        .finally(() => {
            pool.end();
        });
}

module.exports = {
    seedDatabase,
    seedRoles,
    seedAdminUser,
    seedClassesAndSections,
    seedDepartments,
    seedTeachersAndStaff,
    seedClassTeachers,
    seedStudents
};
