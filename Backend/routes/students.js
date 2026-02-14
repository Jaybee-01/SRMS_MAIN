const express = require('express');
const bcrypt = require('bcrypt');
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

// Get all students (admin only)
router.get('/', requireAdmin, async (req, res) => {
    try {
        const [students] = await pool.query(
            'SELECT id, registration_number, name, faculty, department, level, email, phone, created_at FROM students ORDER BY created_at DESC'
        );

        res.json({
            success: true,
            students
        });
    } catch (error) {
        console.error('Get students error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch students',
            error: error.message
        });
    }
});

// Get single student by ID
router.get('/:id', requireAdmin, async (req, res) => {
    try {
        const [students] = await pool.query(
            'SELECT id, registration_number, name, faculty, department, level, email, phone FROM students WHERE id = ?',
            [req.params.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.json({
            success: true,
            student: students[0]
        });
    } catch (error) {
        console.error('Get student error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch student',
            error: error.message
        });
    }
});

// Add new student (admin only)
router.post('/', requireAdmin, async (req, res) => {
    try {
        const { 
            registrationNumber, 
            name, 
            faculty, 
            department, 
            level, 
            password,
            email,
            phone 
        } = req.body;

        // Validation
        if (!registrationNumber || !name || !faculty || !department || !level || !password) {
            return res.status(400).json({
                success: false,
                message: 'All required fields must be provided'
            });
        }

        // Check if registration number already exists
        const [existing] = await pool.query(
            'SELECT id FROM students WHERE registration_number = ?',
            [registrationNumber]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Registration number already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert student
        const [result] = await pool.query(
            'INSERT INTO students (registration_number, name, faculty, department, level, password, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [registrationNumber, name, faculty, department, level, hashedPassword, email, phone]
        );

        res.status(201).json({
            success: true,
            message: 'Student added successfully',
            studentId: result.insertId
        });
    } catch (error) {
        console.error('Add student error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add student',
            error: error.message
        });
    }
});

// Update student (admin only)
router.put('/:id', requireAdmin, async (req, res) => {
    try {
        const { name, faculty, department, level, email, phone } = req.body;
        const studentId = req.params.id;

        const [result] = await pool.query(
            'UPDATE students SET name = ?, faculty = ?, department = ?, level = ?, email = ?, phone = ? WHERE id = ?',
            [name, faculty, department, level, email, phone, studentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.json({
            success: true,
            message: 'Student updated successfully'
        });
    } catch (error) {
        console.error('Update student error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update student',
            error: error.message
        });
    }
});

// Delete student (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        const [result] = await pool.query(
            'DELETE FROM students WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.json({
            success: true,
            message: 'Student deleted successfully'
        });
    } catch (error) {
        console.error('Delete student error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete student',
            error: error.message
        });
    }
});

// Get student statistics
router.get('/stats/overview', requireAdmin, async (req, res) => {
    try {
        const [stats] = await pool.query(`
            SELECT 
                COUNT(DISTINCT s.id) as total_students,
                COUNT(DISTINCT CASE WHEN sr.id IS NOT NULL THEN s.id END) as students_with_results,
                COUNT(sr.id) as total_results
            FROM students s
            LEFT JOIN semester_results sr ON s.id = sr.student_id
        `);

        res.json({
            success: true,
            stats: stats[0]
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch statistics',
            error: error.message
        });
    }
});

module.exports = router;
