const express = require('express');
const { pool } = require('../config/database');

const router = express.Router();

// Middleware to check authentication
const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }
    next();
};

// Grade calculation function
function calculateGrade(score) {
    if (score >= 70) return { grade: 'A', point: 5 };
    if (score >= 60) return { grade: 'B', point: 4 };
    if (score >= 50) return { grade: 'C', point: 3 };
    if (score >= 45) return { grade: 'D', point: 2 };
    if (score >= 40) return { grade: 'E', point: 1 };
    return { grade: 'F', point: 0 };
}

// Get all results for a student
router.get('/student/:studentId', requireAuth, async (req, res) => {
    try {
        const studentId = req.params.studentId;

        // Check authorization
        if (req.session.user.type === 'student' && req.session.user.id !== parseInt(studentId)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const [results] = await pool.query(
            'SELECT * FROM semester_results WHERE student_id = ? ORDER BY created_at DESC',
            [studentId]
        );

        res.json({
            success: true,
            results
        });
    } catch (error) {
        console.error('Get results error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch results',
            error: error.message
        });
    }
});

// Get detailed result for a specific semester
router.get('/semester/:semesterResultId', requireAuth, async (req, res) => {
    try {
        const semesterResultId = req.params.semesterResultId;

        // Get semester result
        const [semesterResults] = await pool.query(
            'SELECT sr.*, s.registration_number, s.name, s.faculty, s.department, s.level FROM semester_results sr JOIN students s ON sr.student_id = s.id WHERE sr.id = ?',
            [semesterResultId]
        );

        if (semesterResults.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Result not found'
            });
        }

        const semesterResult = semesterResults[0];

        // Check authorization for students
        if (req.session.user.type === 'student' && req.session.user.id !== semesterResult.student_id) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Get courses
        const [courses] = await pool.query(
            'SELECT * FROM courses WHERE semester_result_id = ? ORDER BY course_code',
            [semesterResultId]
        );

        res.json({
            success: true,
            result: {
                ...semesterResult,
                courses
            }
        });
    } catch (error) {
        console.error('Get semester result error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch result details',
            error: error.message
        });
    }
});

// Add new result (admin only)
router.post('/', requireAuth, async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        if (req.session.user.type !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }

        const { studentId, semester, session, courses } = req.body;

        // Validation
        if (!studentId || !semester || !session || !courses || courses.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        await connection.beginTransaction();

        // Calculate totals
        let totalCreditUnits = 0;
        let totalPoints = 0;
        const processedCourses = [];

        for (const course of courses) {
            const { code, title, creditUnit, score } = course;
            const { grade, point } = calculateGrade(parseFloat(score));
            const earnedPoints = point * parseInt(creditUnit);

            totalCreditUnits += parseInt(creditUnit);
            totalPoints += earnedPoints;

            processedCourses.push({
                code,
                title,
                creditUnit: parseInt(creditUnit),
                score: parseFloat(score),
                grade,
                point,
                earnedPoints
            });
        }

        const gpa = totalCreditUnits > 0 ? (totalPoints / totalCreditUnits).toFixed(3) : '0.000';

        // Insert semester result
        const [semesterResult] = await connection.query(
            'INSERT INTO semester_results (student_id, semester, session, total_credit_units, total_points, gpa) VALUES (?, ?, ?, ?, ?, ?)',
            [studentId, semester, session, totalCreditUnits, totalPoints, gpa]
        );

        const semesterResultId = semesterResult.insertId;

        // Insert courses
        for (const course of processedCourses) {
            await connection.query(
                'INSERT INTO courses (semester_result_id, course_code, course_title, credit_unit, score, grade, point, earned_points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    semesterResultId,
                    course.code,
                    course.title,
                    course.creditUnit,
                    course.score,
                    course.grade,
                    course.point,
                    course.earnedPoints
                ]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Result added successfully',
            semesterResultId,
            gpa
        });
    } catch (error) {
        await connection.rollback();
        console.error('Add result error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add result',
            error: error.message
        });
    } finally {
        connection.release();
    }
});

// Delete result (admin only)
router.delete('/:semesterResultId', requireAuth, async (req, res) => {
    try {
        if (req.session.user.type !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }

        const [result] = await pool.query(
            'DELETE FROM semester_results WHERE id = ?',
            [req.params.semesterResultId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Result not found'
            });
        }

        res.json({
            success: true,
            message: 'Result deleted successfully'
        });
    } catch (error) {
        console.error('Delete result error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete result',
            error: error.message
        });
    }
});

// Calculate CGPA for a student
router.get('/cgpa/:studentId', requireAuth, async (req, res) => {
    try {
        const studentId = req.params.studentId;

        // Check authorization
        if (req.session.user.type === 'student' && req.session.user.id !== parseInt(studentId)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const [results] = await pool.query(`
            SELECT 
                SUM(total_credit_units) as total_credits,
                SUM(total_points) as total_points,
                COUNT(id) as semesters_completed,
                CASE 
                    WHEN SUM(total_credit_units) > 0 
                    THEN ROUND(SUM(total_points) / SUM(total_credit_units), 3)
                    ELSE 0 
                END as cgpa
            FROM semester_results
            WHERE student_id = ?
        `, [studentId]);

        res.json({
            success: true,
            cgpa: results[0]
        });
    } catch (error) {
        console.error('Calculate CGPA error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to calculate CGPA',
            error: error.message
        });
    }
});

module.exports = router;
