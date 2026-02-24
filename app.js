// API Configuration
// const API_BASE_URL = 'http://localhost:5500/api';
const API_BASE_URL = 'http://localhost:8080/api';
// Global State
let currentUser = null;
let currentStudentId = null;

// API Helper Functions
const api = {
    loginAdmin: async (username, password) => {
        const response = await fetch(`${API_BASE_URL}/auth/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });
        return response.json();
    },

    loginStudent: async (registrationNumber, password) => {
        const response = await fetch(`${API_BASE_URL}/auth/student/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ registrationNumber, password })
        });
        return response.json();
    },

    logout: async () => {
        const response = await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        return response.json();
    },

    getStudents: async () => {
        const response = await fetch(`${API_BASE_URL}/students`, {
            credentials: 'include'
        });
        return response.json();
    },

    addStudent: async (studentData) => {
        const response = await fetch(`${API_BASE_URL}/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(studentData)
        });
        return response.json();
    },

    deleteStudent: async (id) => {
        const response = await fetch(`${API_BASE_URL}/students/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        return response.json();
    },

    getStats: async () => {
        const response = await fetch(`${API_BASE_URL}/students/stats/overview`, {
            credentials: 'include'
        });
        return response.json();
    },

    getStudentResults: async (studentId) => {
        const response = await fetch(`${API_BASE_URL}/results/student/${studentId}`, {
            credentials: 'include'
        });
        return response.json();
    },

    getSemesterResult: async (semesterResultId) => {
        const response = await fetch(`${API_BASE_URL}/results/semester/${semesterResultId}`, {
            credentials: 'include'
        });
        return response.json();
    },

    addResult: async (resultData) => {
        const response = await fetch(`${API_BASE_URL}/results`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(resultData)
        });
        return response.json();
    },

    deleteResult: async (semesterResultId) => {
        const response = await fetch(`${API_BASE_URL}/results/${semesterResultId}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        return response.json();
    },

    getCGPA: async (studentId) => {
        const response = await fetch(`${API_BASE_URL}/results/cgpa/${studentId}`, {
            credentials: 'include'
        });
        return response.json();
    }
};

// Utility Functions
function showMessage(message, type = 'success') {
    const messageArea = document.getElementById('messageArea');
    if (!messageArea) return;

    messageArea.innerHTML = `
        <div class="alert ${type === 'error' ? 'alert-error' : 'alert-success'}">
            ${message}
        </div>
    `;

    setTimeout(() => {
        messageArea.innerHTML = '';
    }, 3000);
}

function showModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    // Reset form if exists
    const form = document.querySelector(`#${modalId} form`);
    if (form) form.reset();
}

function showSection(sectionId) {
    // Hide all admin sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.style.display = 'none';
    });

    // Show selected section
    document.getElementById(sectionId).style.display = 'block';

    // Load data based on section
    if (sectionId === 'adminHome') {
        loadDashboardStats();
    } else if (sectionId === 'adminStudents') {
        loadStudents();
    } else if (sectionId === 'adminResults') {
        loadStudentsForResults();
    }
}

async function logout() {
    try {
        await api.logout();
    } catch (error) {
        console.error('Logout error:', error);
    }

    currentUser = null;

    // Hide all dashboards
    document.getElementById('adminDashboard').style.display = 'none';
    document.getElementById('studentDashboard').style.display = 'none';

    // Show login
    document.getElementById('loginSection').style.display = 'block';

    // Reset login form
    document.getElementById('loginForm').reset();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Login form handler
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', handleLogin);

    // User type change handler
    const userTypeSelect = document.getElementById('userType');
    userTypeSelect.addEventListener('change', (e) => {
        const label = document.getElementById('usernameLabel');
        label.textContent = e.target.value === 'admin' ? 'Username:' : 'Registration Number:';
    });

    // Add Student form handler
    const addStudentForm = document.getElementById('addStudentForm');
    addStudentForm.addEventListener('submit', handleAddStudent);

    // Add Result form handler
    const addResultForm = document.getElementById('addResultForm');
    addResultForm.addEventListener('submit', handleAddResult);
});

// Login Handler
async function handleLogin(e) {
    e.preventDefault();

    const userType = document.getElementById('userType').value;
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        let result;
        if (userType === 'admin') {
            result = await api.loginAdmin(username, password);
        } else {
            result = await api.loginStudent(username, password);
        }

        if (result.success) {
            currentUser = result.user;

            // Hide login
            document.getElementById('loginSection').style.display = 'none';

            if (currentUser.type === 'admin') {
                // Show admin dashboard
                document.getElementById('adminDashboard').style.display = 'block';
                showSection('adminHome');
            } else {
                // Show student dashboard
                document.getElementById('studentDashboard').style.display = 'block';
                loadStudentDashboard();
            }
        } else {
            alert(result.message || 'Login failed');
        }
    } catch (error) {
        alert('Network error. Make sure the server is running.');
        console.error('Login error:', error);
    }
}

// Admin Dashboard Functions
async function loadDashboardStats() {
    try {
        const result = await api.getStats();
        if (result.success) {
            document.getElementById('totalStudents').textContent = result.stats.total_students || 0;
            document.getElementById('studentsWithResults').textContent = result.stats.students_with_results || 0;
            document.getElementById('totalResults').textContent = result.stats.total_results || 0;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadStudents() {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px;">Loading...</td></tr>';

    try {
        const result = await api.getStudents();
        if (result.success) {
            const students = result.students;

            if (students.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #666;">No students registered yet.</td></tr>';
                return;
            }

            tbody.innerHTML = '';
            students.forEach(student => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${student.registration_number}</td>
                    <td>${student.name}</td>
                    <td>${student.faculty}</td>
                    <td>${student.department}</td>
                    <td>${student.level}</td>
                    <td>
                        <button class="btn btn-small btn-danger" onclick="deleteStudent(${student.id})">Delete</button>
                    </td>
                `;
            });
        }
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: red;">Error loading students</td></tr>';
        console.error('Error loading students:', error);
    }
}

async function handleAddStudent(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const studentData = {
        name: formData.get('name'),
        registrationNumber: formData.get('registrationNumber'),
        faculty: formData.get('faculty'),
        department: formData.get('department'),
        level: formData.get('level'),
        password: formData.get('password'),
        email: formData.get('email'),
        phone: formData.get('phone')
    };

    try {
        const result = await api.addStudent(studentData);
        if (result.success) {
            showMessage('Student added successfully!');
            closeModal('addStudentModal');
            loadStudents();
        } else {
            alert(result.message || 'Failed to add student');
        }
    } catch (error) {
        alert('Network error');
        console.error('Add student error:', error);
    }
}

async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
        const result = await api.deleteStudent(id);
        if (result.success) {
            showMessage('Student deleted successfully!');
            loadStudents();
        } else {
            alert(result.message || 'Failed to delete student');
        }
    } catch (error) {
        alert('Network error');
        console.error('Delete student error:', error);
    }
}

// Result Management Functions
async function loadStudentsForResults() {
    const select = document.getElementById('studentSelectForResults');
    select.innerHTML = '<option value="">-- Select a student --</option>';

    try {
        const result = await api.getStudents();
        if (result.success) {
            result.students.forEach(student => {
                const option = document.createElement('option');
                option.value = student.id;
                option.textContent = `${student.name} (${student.registration_number})`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

async function loadStudentResults(studentId) {
    if (!studentId) {
        document.getElementById('selectedStudentResults').style.display = 'none';
        return;
    }

    currentStudentId = studentId;
    document.getElementById('selectedStudentResults').style.display = 'block';

    const tbody = document.getElementById('resultsTableBody');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px;">Loading...</td></tr>';

    try {
        const result = await api.getStudentResults(studentId);
        if (result.success) {
            const results = result.results;

            if (results.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #666;">No results for this student yet.</td></tr>';
                return;
            }

            tbody.innerHTML = '';
            results.forEach(res => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${res.semester}</td>
                    <td>${res.session}</td>
                    <td>${res.total_credit_units}</td>
                    <td>${parseFloat(res.gpa).toFixed(3)}</td>
                    <td>
                        <button class="btn btn-small btn-danger" onclick="deleteResult(${res.id})">Delete</button>
                    </td>
                `;
            });
        }
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px; color: red;">Error loading results</td></tr>';
        console.error('Error loading results:', error);
    }
}

function addCourseField() {
    const container = document.getElementById('coursesContainer');
    const courseEntry = document.createElement('div');
    courseEntry.className = 'course-entry';
    courseEntry.style.cssText = 'border: 1px solid #e0e0e0; padding: 15px; margin-bottom: 10px; border-radius: 5px;';
    courseEntry.innerHTML = `
        <div class="input-group">
            <input type="text" class="courseCode" placeholder="Course Code" required>
            <input type="text" class="courseTitle" placeholder="Course Title" required>
        </div>
        <div class="input-group">
            <input type="number" class="creditUnit" placeholder="Credit Unit" min="1" max="6" required>
            <input type="number" class="score" placeholder="Score (0-100)" min="0" max="100" required>
            <button type="button" class="btn btn-small btn-danger" onclick="this.closest('.course-entry').remove()">Remove</button>
        </div>
    `;
    container.appendChild(courseEntry);
}

async function handleAddResult(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const semester = formData.get('semester');
    const session = formData.get('session');

    const courseEntries = document.querySelectorAll('#coursesContainer .course-entry');
    const courses = [];

    courseEntries.forEach(entry => {
        courses.push({
            code: entry.querySelector('.courseCode').value,
            title: entry.querySelector('.courseTitle').value,
            creditUnit: entry.querySelector('.creditUnit').value,
            score: entry.querySelector('.score').value
        });
    });

    const resultData = {
        studentId: parseInt(currentStudentId),
        semester,
        session,
        courses
    };

    try {
        const result = await api.addResult(resultData);
        if (result.success) {
            showMessage('Result added successfully!');
            closeModal('addResultModal');
            loadStudentResults(currentStudentId);

            // Reset courses to just one field
            document.getElementById('coursesContainer').innerHTML = `
                <div class="course-entry" style="border: 1px solid #e0e0e0; padding: 15px; margin-bottom: 10px; border-radius: 5px;">
                    <div class="input-group">
                        <input type="text" class="courseCode" placeholder="Course Code" required>
                        <input type="text" class="courseTitle" placeholder="Course Title" required>
                    </div>
                    <div class="input-group">
                        <input type="number" class="creditUnit" placeholder="Credit Unit" min="1" max="6" required>
                        <input type="number" class="score" placeholder="Score (0-100)" min="0" max="100" required>
                    </div>
                </div>
            `;
        } else {
            alert(result.message || 'Failed to add result');
        }
    } catch (error) {
        alert('Network error');
        console.error('Add result error:', error);
    }
}

async function deleteResult(resultId) {
    if (!confirm('Delete this result?')) return;

    try {
        const result = await api.deleteResult(resultId);
        if (result.success) {
            showMessage('Result deleted!');
            loadStudentResults(currentStudentId);
        } else {
            alert(result.message || 'Failed to delete result');
        }
    } catch (error) {
        alert('Network error');
        console.error('Delete result error:', error);
    }
}

// Student Dashboard Functions
async function loadStudentDashboard() {
    // Update welcome message
    document.getElementById('studentWelcome').textContent = `Welcome, ${currentUser.name}`;
    document.getElementById('studentInfo').textContent =
        `${currentUser.registrationNumber} | ${currentUser.department} | ${currentUser.level} Level`;

    try {
        // Load results
        const resultsData = await api.getStudentResults(currentUser.id);
        const cgpaData = await api.getCGPA(currentUser.id);

        if (resultsData.success) {
            const results = resultsData.results;

            // Update stats
            document.getElementById('semestersCompleted').textContent = results.length;

            if (cgpaData.success) {
                document.getElementById('studentCGPA').textContent =
                    parseFloat(cgpaData.cgpa.cgpa).toFixed(3);
            }

            // Populate results table
            const tbody = document.getElementById('studentResultsTableBody');

            if (results.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px; color: #666;">No results available yet. Please contact the administrator.</td></tr>';
                return;
            }

            tbody.innerHTML = '';
            results.forEach(result => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${result.semester}</td>
                    <td>${result.session}</td>
                    <td>${result.total_credit_units}</td>
                    <td><strong>${parseFloat(result.gpa).toFixed(3)}</strong></td>
                    <td>
                        <button class="btn btn-small" onclick="viewResultDetail(${result.id})">View Details</button>
                    </td>
                `;
            });
        }
    } catch (error) {
        console.error('Error loading student dashboard:', error);
    }
}

async function viewResultDetail(resultId) {
    try {
        const resultData = await api.getSemesterResult(resultId);

        if (!resultData.success) {
            alert('Failed to load result');
            return;
        }

        const result = resultData.result;
        const cgpaData = await api.getCGPA(currentUser.id);
        const cgpa = cgpaData.success ? parseFloat(cgpaData.cgpa.cgpa).toFixed(3) : '0.000';

        // Hide results list, show detail
        document.getElementById('studentResultsList').style.display = 'none';

        let html = `
            <button class="btn btn-small btn-secondary" onclick="backToResultsList()">
                &larr; Back to Results List
            </button>
            
            <div id="result-print-area" class="result-card">
                <div class="result-header">
                    <h2>BAYERO UNIVERSITY KANO</h2>
                    <p style="font-size: 14px; color: #666;">STUDENT RESULT STATEMENT</p>
                </div>
                
                <div class="student-info">
                    <div class="info-item">
                        <span class="info-label">Name:</span>
                        <span class="info-value">${result.name}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Reg. Number:</span>
                        <span class="info-value">${result.registration_number}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Faculty:</span>
                        <span class="info-value">${result.faculty}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Department:</span>
                        <span class="info-value">${result.department}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Level:</span>
                        <span class="info-value">${result.level}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Session:</span>
                        <span class="info-value">${result.session}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Semester:</span>
                        <span class="info-value">${result.semester}</span>
                    </div>
                </div>
                
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Course Code</th>
                                <th>Course Title</th>
                                <th>Credit Unit</th>
                                <th>Score</th>
                                <th>Grade</th>
                                <th>Point</th>
                                <th>Earned Points</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

        result.courses.forEach(course => {
            html += `
                <tr>
                    <td>${course.course_code}</td>
                    <td>${course.course_title}</td>
                    <td>${course.credit_unit}</td>
                    <td>${parseFloat(course.score).toFixed(2)}</td>
                    <td><strong>${course.grade}</strong></td>
                    <td>${course.point}</td>
                    <td>${course.earned_points}</td>
                </tr>
            `;
        });

        html += `
                        </tbody>
                    </table>
                </div>
                
                <div class="result-summary">
                    <div class="summary-item">
                        <div class="summary-label">Total Credit Units</div>
                        <div class="summary-value">${result.total_credit_units}</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-label">Total Points Earned</div>
                        <div class="summary-value">${parseFloat(result.total_points).toFixed(2)}</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-label">Semester GPA</div>
                        <div class="summary-value">${parseFloat(result.gpa).toFixed(3)}</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-label">Cumulative GPA</div>
                        <div class="summary-value">${cgpa}</div>
                    </div>
                </div>
                
                <div class="grade-scale">
                    <h4>Grading Scale</h4>
                    <p>
                        A (70-100) = 5 points | B (60-69) = 4 points | C (50-59) = 3 points | 
                        D (45-49) = 2 points | E (40-44) = 1 point | F (0-39) = 0 points
                    </p>
                </div>
                
                <div style="margin-top: 40px; font-size: 12px; color: #666; text-align: center;">
                    <p>This is a computer-generated result statement and does not require a signature.</p>
                    <p>Generated on: ${new Date().toLocaleDateString()}</p>
                </div>
            </div>
            
            <div class="print-section">
                <button class="btn" onclick="printResult()">Download as PDF</button>
            </div>
        `;

        document.getElementById('studentResultDetail').innerHTML = html;
        document.getElementById('studentResultDetail').style.display = 'block';

    } catch (error) {
        alert('Error loading result detail');
        console.error('Error:', error);
    }
}

function backToResultsList() {
    document.getElementById('studentResultDetail').style.display = 'none';
    document.getElementById('studentResultsList').style.display = 'block';
}



async function printResult() {
    const button = event ? event.target : null;
    if (button) {
        button.textContent = 'Generating PDF...';
        button.disabled = true;
    }
    
    try {
        const element = document.getElementById('result-print-area');
        
        // Capture the element
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
            width: element.scrollWidth,
            height: element.scrollHeight
        });
        
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        
        // Create PDF
        const { jsPDF } = window.jspdf || window;
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
            compress: true
        });
        
        // A4 dimensions
        const pdfWidth = 210;
        const pdfHeight = 297;
        
        // Small margins
        const marginX = 8;  // Left/right margin
        const marginY = 8;  // Top/bottom margin
        
        // Fill the page with content
        const finalWidth = pdfWidth - (marginX * 2);   // 194mm
        const finalHeight = pdfHeight - (marginY * 2); // 281mm
        
        pdf.addImage(imgData, 'JPEG', marginX, marginY, finalWidth, finalHeight);
        pdf.save(`BUK_Result_${new Date().getTime()}.pdf`);
        
        console.log('PDF generated successfully!');
        
    } catch (error) {
        console.error('PDF generation error:', error);
        alert('Error generating PDF. Please check console for details.');
    } finally {
        if (button) {
            button.textContent = 'Download as PDF';
            button.disabled = false;
        }
    }
}