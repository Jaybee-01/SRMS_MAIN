const express = require('express');
const { pool } = require('../config/database');

const router = express.Router();

// Middleware to check admin authentication
const requireAdmin = (req, res, next) => {
    if (!req.session.user || req.session.user.type !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admin access required'
        });
    }
    next();
};

// Get dashboard statistics
router.get('/dashboard/stats', requireAdmin, async (req, res) => {
    try {
        // Get overall statistics
        const [stats] = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM students) as total_students,
                (SELECT COUNT(DISTINCT student_id) FROM semester_results) as students_with_results,
                (SELECT COUNT(*) FROM semester_results) as total_results,
                (SELECT COUNT(*) FROM courses) as total_courses
        `);

        // Get students by level
        const [levelStats] = await pool.query(`
            SELECT level, COUNT(*) as count
            FROM students
            GROUP BY level
            ORDER BY level
        `);

        // Get students by department
        const [departmentStats] = await pool.query(`
            SELECT department, COUNT(*) as count
            FROM students
            GROUP BY department
            ORDER BY count DESC
            LIMIT 10
        `);

        res.json({
            success: true,
            stats: {
                overview: stats[0],
                byLevel: levelStats,
                byDepartment: departmentStats
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch statistics',
            error: error.message
        });
    }
});

// Get recent activities
router.get('/dashboard/recent', requireAdmin, async (req, res) => {
    try {
        const [recentResults] = await pool.query(`
            SELECT 
                sr.id,
                sr.semester,
                sr.session,
                sr.gpa,
                sr.created_at,
                s.name as student_name,
                s.registration_number
            FROM semester_results sr
            JOIN students s ON sr.student_id = s.id
            ORDER BY sr.created_at DESC
            LIMIT 10
        `);

        const [recentStudents] = await pool.query(`
            SELECT 
                id,
                name,
                registration_number,
                department,
                level,
                created_at
            FROM students
            ORDER BY created_at DESC
            LIMIT 10
        `);

        res.json({
            success: true,
            recent: {
                results: recentResults,
                students: recentStudents
            }
        });
    } catch (error) {
        console.error('Get recent activities error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch recent activities',
            error: error.message
        });
    }
});

// Get top performing students
router.get('/dashboard/top-students', requireAdmin, async (req, res) => {
    try {
        const [topStudents] = await pool.query(`
            SELECT 
                s.id,
                s.name,
                s.registration_number,
                s.department,
                s.level,
                ROUND(SUM(sr.total_points) / SUM(sr.total_credit_units), 3) as cgpa,
                COUNT(sr.id) as semesters_completed
            FROM students s
            JOIN semester_results sr ON s.id = sr.student_id
            GROUP BY s.id, s.name, s.registration_number, s.department, s.level
            HAVING cgpa IS NOT NULL
            ORDER BY cgpa DESC
            LIMIT 20
        `);

        res.json({
            success: true,
            topStudents
        });
    } catch (error) {
        console.error('Get top students error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch top students',
            error: error.message
        });
    }
});

module.exports = router;
