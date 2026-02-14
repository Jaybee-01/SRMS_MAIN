-- Bayero University Kano Result Management System Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS srms;
USE srms;

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    registration_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    faculty VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    level ENUM('100', '200', '300', '400', '500') NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_reg_number (registration_number),
    INDEX idx_department (department),
    INDEX idx_level (level)
);

-- Semesters/Sessions table
CREATE TABLE IF NOT EXISTS semester_results (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    semester ENUM('First Semester', 'Second Semester') NOT NULL,
    session VARCHAR(20) NOT NULL,
    total_credit_units INT NOT NULL,
    total_points DECIMAL(10, 2) NOT NULL,
    gpa DECIMAL(4, 3) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_student (student_id),
    INDEX idx_semester (semester),
    UNIQUE KEY unique_semester_session (student_id, semester, session)
);

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    semester_result_id INT NOT NULL,
    course_code VARCHAR(20) NOT NULL,
    course_title VARCHAR(200) NOT NULL,
    credit_unit INT NOT NULL,
    score DECIMAL(5, 2) NOT NULL,
    grade CHAR(1) NOT NULL,
    point INT NOT NULL,
    earned_points INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (semester_result_id) REFERENCES semester_results(id) ON DELETE CASCADE,
    INDEX idx_semester_result (semester_result_id),
    INDEX idx_course_code (course_code)
);

-- Insert default admin (password: admin123)
-- Password hash for 'admin123' using bcrypt
INSERT INTO admins (username, password, full_name, email) 
VALUES ('admin', '$2b$10$rQZ5ZqJQX0xGqX0vE0GZxOYLHYJXK5y8pQF5ZqJQX0xGqX0vE0GZxO', 'System Administrator', 'admin@buk.edu.ng')
ON DUPLICATE KEY UPDATE username=username;

-- Create views for better querying

-- View: Student Results Overview
CREATE OR REPLACE VIEW student_results_overview AS
SELECT 
    s.id,
    s.registration_number,
    s.name,
    s.faculty,
    s.department,
    s.level,
    COUNT(DISTINCT sr.id) as total_semesters,
    CASE 
        WHEN SUM(sr.total_credit_units) > 0 
        THEN ROUND(SUM(sr.total_points) / SUM(sr.total_credit_units), 3)
        ELSE 0 
    END as cgpa
FROM students s
LEFT JOIN semester_results sr ON s.id = sr.student_id
GROUP BY s.id, s.registration_number, s.name, s.faculty, s.department, s.level;

-- View: Detailed Result Sheet
CREATE OR REPLACE VIEW detailed_result_sheet AS
SELECT 
    sr.id as semester_result_id,
    s.registration_number,
    s.name as student_name,
    s.faculty,
    s.department,
    s.level,
    sr.semester,
    sr.session,
    c.course_code,
    c.course_title,
    c.credit_unit,
    c.score,
    c.grade,
    c.point,
    c.earned_points,
    sr.total_credit_units,
    sr.total_points,
    sr.gpa
FROM semester_results sr
JOIN students s ON sr.student_id = s.id
JOIN courses c ON sr.id = c.semester_result_id
ORDER BY sr.id, c.course_code;

-- Stored Procedure: Calculate Student CGPA
DELIMITER //

CREATE PROCEDURE calculate_cgpa(IN student_reg_number VARCHAR(50))
BEGIN
    SELECT 
        s.registration_number,
        s.name,
        CASE 
            WHEN SUM(sr.total_credit_units) > 0 
            THEN ROUND(SUM(sr.total_points) / SUM(sr.total_credit_units), 3)
            ELSE 0 
        END as cgpa,
        SUM(sr.total_credit_units) as total_credits,
        SUM(sr.total_points) as total_points,
        COUNT(sr.id) as semesters_completed
    FROM students s
    LEFT JOIN semester_results sr ON s.id = sr.student_id
    WHERE s.registration_number = student_reg_number
    GROUP BY s.id, s.registration_number, s.name;
END //

DELIMITER ;

-- Indexes for performance
CREATE INDEX idx_student_session ON semester_results(student_id, session);
CREATE INDEX idx_created_at ON semester_results(created_at);
CREATE INDEX idx_student_level ON students(level);

-- Sample data (optional - remove if not needed)
-- Uncomment below to insert sample student

/*
-- Sample student (password: student123)
INSERT INTO students (registration_number, name, faculty, department, level, password) 
VALUES 
('BUK/SCI/CSC/20/0001', 'Ibrahim Musa', 'Science', 'Computer Science', '300', '$2b$10$rQZ5ZqJQX0xGqX0vE0GZxOYLHYJXK5y8pQF5ZqJQX0xGqX0vE0GZxO');

-- Sample result
INSERT INTO semester_results (student_id, semester, session, total_credit_units, total_points, gpa)
VALUES (1, 'First Semester', '2023/2024', 13, 56, 4.308);

-- Sample courses
INSERT INTO courses (semester_result_id, course_code, course_title, credit_unit, score, grade, point, earned_points)
VALUES 
(1, 'CSC301', 'Data Structures', 3, 75, 'A', 5, 15),
(1, 'CSC302', 'Database Systems', 3, 68, 'B', 4, 12),
(1, 'MTH301', 'Linear Algebra', 3, 55, 'C', 3, 9),
(1, 'CSC303', 'Computer Networks', 4, 82, 'A', 5, 20);
*/
