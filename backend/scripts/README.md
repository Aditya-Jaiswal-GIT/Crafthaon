# 🛠️ Scripts Folder

Utility scripts for PlanSphere.AI administration and maintenance.

## 📜 Available Scripts

### create_user.py
**Purpose:** Create new users for the application

**Usage:**
```bash
.\Roshanenv\Scripts\python.exe scripts\create_user.py
```

**Interactive prompts:**
- Email address
- Full name
- Password
- Admin status (y/n)

**Example:**
```bash
> .\Roshanenv\Scripts\python.exe scripts\create_user.py
Enter email: admin@plansphere.ai
Enter full name: Admin User
Enter password: ********
Is this an admin account? (y/n): y
✅ Admin created successfully!
```

---

### inspect_db.py
**Purpose:** Inspect database structure and contents

**Usage:**
```bash
.\Roshanenv\Scripts\python.exe scripts\inspect_db.py
```

**Shows:**
- Database tables
- Table schemas
- Row counts
- Sample data

---

### security-check.ps1
**Purpose:** PowerShell script to check for security issues

**Usage:**
```powershell
.\scripts\security-check.ps1
```

**Checks:**
- Environment file security
- API key exposure
- Git ignored files
- Common vulnerabilities

---

### security-check.sh
**Purpose:** Bash script for security checks (Linux/Mac)

**Usage:**
```bash
bash scripts/security-check.sh
```

Same functionality as security-check.ps1 but for Unix-based systems.

---

## 🎯 Common Use Cases

### Creating Your First Admin User
```bash
.\Roshanenv\Scripts\python.exe scripts\create_user.py
# Follow prompts, answer 'y' for admin
```

### Adding a Regular User
```bash
.\Roshanenv\Scripts\python.exe scripts\create_user.py
# Follow prompts, answer 'n' for admin
```

### Checking Database Health
```bash
.\Roshanenv\Scripts\python.exe scripts\inspect_db.py
```

### Running Security Audit
```powershell
.\scripts\security-check.ps1
```

---

## 📝 Notes

- All Python scripts should be run using the Roshanenv Python interpreter
- Scripts assume the database is running (start with `run.bat` first)
- Security check scripts can be run without starting the server

---

## 🔗 Related Documentation

- [Fresh Database Setup](../docs/FRESH_DATABASE_SETUP.md) - Database configuration
- [Quick Reference](../docs/QUICK_REFERENCE.md) - Common commands
- [Security](../docs/SECURITY_FIX_SUMMARY.md) - Security best practices

---

Return to [Main README](../README.md) | View [All Documentation](../docs/README.md)
