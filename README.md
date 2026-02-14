# Bayero University Kano - Result Management System

A complete full-stack web application for managing student records, calculating GPA/CGPA, and generating printable result statements with MariaDB/MySQL database backend.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![MariaDB](https://img.shields.io/badge/MariaDB-10.3+-blue.svg)

## 🎯 Features

### For Administrators
- **Dashboard**: Real-time statistics and overview
- **Student Management**: Add, view, and manage student records
- **Result Management**: Input semester results with automatic GPA calculation
- **Grading System**: Automated grade assignment based on scores
- **Multi-semester Support**: Track results across multiple semesters

### For Students
- **Secure Login**: Access results with registration number and password
- **View Results**: See all semester results with detailed breakdowns
- **CGPA Calculation**: Automatic cumulative GPA across all semesters
- **PDF Export**: Download and print official result statements
- **Mobile Responsive**: Access from any device

### Grading Scale
```
A (70-100) = 5 points
B (60-69)  = 4 points
C (50-59)  = 3 points
D (45-49)  = 2 points
E (40-44)  = 1 point
F (0-39)   = 0 points
```

## 📁 Project Structure

```
buk-result-system/
├── backend/
│   ├── config/
│   │   └── database.js          # Database connection
│   ├── database/
│   │   └── schema.sql            # Database schema
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   ├── students.js           # Student management routes
│   │   ├── results.js            # Results management routes
│   │   └── admin.js              # Admin dashboard routes
│   ├── public/
│   │   ├── index.html            # Frontend HTML
│   │   ├── styles.css            # Styling
│   │   └── app.js                # React frontend app
│   ├── server.js                 # Express server
│   ├── package.json              # Dependencies
│   ├── .env.example              # Environment template
│   ├── start.bat                 # Windows quick start
│   ├── start.sh                  # Linux/Mac quick start
│   ├── SETUP_GUIDE.md            # Detailed setup instructions
│   └── README.md                 # This file
└── [original-simple-version]/    # Browser-only version (no database)
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16.x or higher
- MariaDB 10.3+ or MySQL 8.0+
- Modern web browser

### Installation

1. **Clone or download the project**

2. **Install MariaDB** (if not installed)
   - Windows: [Download MariaDB](https://mariadb.org/download/)
   - Mac: `brew install mariadb`
   - Linux: `sudo apt install mariadb-server`

3. **Setup the database**
   ```bash
   # Login to MariaDB
   mysql -u root -p
   
   # Run the schema file
   source /path/to/backend/database/schema.sql
   
   # Exit
   EXIT;
   ```

4. **Configure the application**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your database credentials
   ```

5. **Install dependencies and start**
   
   **Windows:**
   ```bash
   # Double-click start.bat
   # OR from command prompt:
   start.bat
   ```
   
   **Mac/Linux:**
   ```bash
   chmod +x start.sh
   ./start.sh
   ```
   
   **Manual start:**
   ```bash
   npm install
   npm start
   ```

6. **Access the application**
   - Open browser: http://localhost:5000
   - Login: `admin` / `admin123`

## 📖 Documentation

- **[Complete Setup Guide](backend/SETUP_GUIDE.md)** - Detailed installation and configuration
- **[API Documentation](backend/SETUP_GUIDE.md#api-documentation)** - REST API endpoints
- **[Troubleshooting](backend/SETUP_GUIDE.md#troubleshooting)** - Common issues and solutions

## 🔧 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MariaDB/MySQL** - Database
- **bcrypt** - Password hashing
- **express-session** - Session management

### Frontend
- **React 18** - UI library
- **HTML5/CSS3** - Markup and styling
- **html2pdf.js** - PDF generation

## 💾 Database Schema

### Tables
- **admins** - Administrator accounts
- **students** - Student records
- **semester_results** - Semester-wise results
- **courses** - Individual course records

### Views
- **student_results_overview** - Student statistics with CGPA
- **detailed_result_sheet** - Complete result breakdown

## 🔐 Security Features

- Password hashing with bcrypt
- Session-based authentication
- SQL injection protection with parameterized queries
- CORS configuration for API security
- Input validation on both frontend and backend

## 📊 System Requirements

- **RAM**: 2GB minimum, 4GB recommended
- **Storage**: 500MB minimum
- **OS**: Windows 10+, macOS 10.14+, Ubuntu 18.04+
- **Browser**: Chrome, Firefox, Edge, Safari (latest versions)

## 🎓 Usage Examples

### Adding a Student
```javascript
// Admin logs in and navigates to Student Management
// Clicks "Add Student" and fills in:
{
  "name": "Ibrahim Musa",
  "registrationNumber": "BUK/SCI/CSC/20/0001",
  "faculty": "Science",
  "department": "Computer Science",
  "level": "300",
  "password": "student123"
}
```

### Adding Results
```javascript
// Admin selects student and adds semester result:
{
  "semester": "First Semester",
  "session": "2023/2024",
  "courses": [
    {
      "code": "CSC301",
      "title": "Data Structures",
      "creditUnit": "3",
      "score": "75"  // Grade A, 15 points
    },
    {
      "code": "CSC302",
      "title": "Database Systems",
      "creditUnit": "3",
      "score": "68"  // Grade B, 12 points
    }
  ]
}
// GPA calculated automatically: (15+12)/(3+3) = 4.5
```

## 🔄 Backup and Maintenance

### Backup Database
```bash
mysqldump -u root -p buk_result_system > backup_$(date +%Y%m%d).sql
```

### Restore Database
```bash
mysql -u root -p buk_result_system < backup_20240209.sql
```

### Regular Maintenance
- Schedule weekly database backups
- Monitor disk space usage
- Review server logs regularly
- Update dependencies monthly

## 🐛 Troubleshooting

### Database Connection Failed
```bash
# Check MariaDB is running
# Windows: Check Services
# Linux/Mac:
sudo systemctl status mariadb

# Verify credentials in .env file
cat .env
```

### Port Already in Use
```bash
# Change port in .env
PORT=5001

# Or kill process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID [PID] /F

# Linux/Mac:
lsof -ti:5000 | xargs kill
```

## 📝 Default Credentials

**Administrator:**
- Username: `admin`
- Password: `admin123`

**Students:**
- Must be registered by administrator
- Login with registration number and assigned password

⚠️ **Important:** Change default admin password in production!

## 🚀 Production Deployment

1. Update `.env` for production:
   ```
   NODE_ENV=production
   SESSION_SECRET=[strong-random-string]
   ```

2. Use process manager:
   ```bash
   npm install -g pm2
   pm2 start server.js --name buk-result-system
   ```

3. Setup reverse proxy (nginx/Apache)
4. Enable HTTPS with SSL certificate
5. Configure firewall rules
6. Setup automated backups

## 🤝 Contributing

This is a case study project for Bayero University Kano. For improvements:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - Feel free to use for educational purposes

## 👨‍💻 Support

For issues or questions:
1. Check [SETUP_GUIDE.md](backend/SETUP_GUIDE.md)
2. Review server logs
3. Verify database connection
4. Check browser console (F12)

## 🎯 Future Enhancements

- [ ] Email notifications for result publication
- [ ] Bulk student import via CSV
- [ ] Academic transcript generation
- [ ] Course registration module
- [ ] Advanced analytics dashboard
- [ ] Mobile app version
- [ ] SMS notifications
- [ ] Multi-language support

## 📞 Contact

**Developed for:** Bayero University Kano  
**Version:** 2.0 (Database Edition)  
**Last Updated:** February 2026

---

**Note:** This system is designed for educational/demonstration purposes. For production use in a real university environment, additional security measures, scalability considerations, and compliance with data protection regulations should be implemented.
