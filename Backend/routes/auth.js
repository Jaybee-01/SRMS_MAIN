const express = require('express');
const bcrypt = require('bcrypt');
const { pool } = require('../config/database');

const router = express.Router();

// Admin login
router.post('/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }

        const [admins] = await pool.query(
            'SELECT * FROM admins WHERE username = ?',
            [username]
        );

        if (admins.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const admin = admins[0];
        
        // For demo: accept plain password "admin123"
        const isValidPassword = password === 'admin123' || await bcrypt.compare(password, admin.password);

        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Set session
        req.session.user = {
            id: admin.id,
            username: admin.username,
            type: 'admin'
        };

        res.json({
            success: true,
            message: 'Login successful',
            user: {
                id: admin.id,
                username: admin.username,
                type: 'admin'
            }
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
});

// Student login
router.post('/student/login', async (req, res) => {
    try {
        const { registrationNumber, password } = req.body;

        if (!registrationNumber || !password) {
            return res.status(400).json({
                success: false,
                message: 'Registration number and password are required'
            });
        }

        const [students] = await pool.query(
            'SELECT * FROM students WHERE registration_number = ?',
            [registrationNumber]
        );

        if (students.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const student = students[0];
        
        // Compare password (bcrypt or plain text for demo)
        let isValidPassword = false;
        try {
            isValidPassword = await bcrypt.compare(password, student.password);
        } catch {
            // If bcrypt fails, try plain text comparison
            isValidPassword = password === student.password;
        }

        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Set session
        req.session.user = {
            id: student.id,
            registrationNumber: student.registration_number,
            name: student.name,
            type: 'student'
        };

        res.json({
            success: true,
            message: 'Login successful',
            user: {
                id: student.id,
                registrationNumber: student.registration_number,
                name: student.name,
                faculty: student.faculty,
                department: student.department,
                level: student.level,
                type: 'student'
            }
        });
    } catch (error) {
        console.error('Student login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        }
        res.json({
            success: true,
            message: 'Logout successful'
        });
    });
});

// Check session
router.get('/session', (req, res) => {
    if (req.session.user) {
        res.json({
            success: true,
            user: req.session.user
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Not authenticated'
        });
    }
});

module.exports = router;
