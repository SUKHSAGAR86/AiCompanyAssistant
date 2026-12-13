# AI Company Assistant 🏢🤖

> An enterprise-grade, production-ready AI Assistant web application for multi-department organizations (1,000+ employees). Authorized staff and managers can ask real-time business questions in **English**, **Hindi**, and **Hinglish** via text or voice, and receive accurate, structured answers backed by live **Microsoft SQL Server** records.

---

## 🌟 Key Capabilities

- **Multilingual Natural Language Understanding**: Seamlessly understands English, Hindi, and Hinglish queries (e.g., *"Aaj Ramesh ne kitni sales ki?"*, *"Sales department mein kitne employees hain?"*, *"Who is the manager of the IT department?"*).
- **Voice-Enabled Assistant**:
  - 🎙️ **Microphone / Voice Input**: Native browser Speech Recognition supporting Indian English (`en-IN`) and Hindi (`hi-IN`).
  - 🔊 **Voice Output (Text-to-Speech)**: Speaks concise, natural language answers while rendering detailed tables on screen.
  - 🌊 **Animated Audio Wave**: Real-time listening and speaking pulse indicators.
- **Strict Parameterized Tool Calling (Zero Raw AI SQL)**: The AI agent strictly identifies and invokes approved backend tools (`getEmployeeSales`, `getInvoiceDetails`, `getMonthlyCompanySales`, `getDepartmentManager`, etc.). Raw AI-generated SQL is never executed.
- **Structured Enterprise Responses**: Formats answers with direct summaries, formatted markdown tables, Indian currency formatting (`₹85,000`), bold Grand Totals, date filters, and audit metadata.
- **Role-Based Access Control (RBAC)**: Supports `Super Admin`, `Admin`, `Department Manager`, and `Employee`. AI responses automatically enforce user role and department access boundaries.
- **Dual-Engine Database Architecture**:
  - Primary: Live **Microsoft SQL Server** via connection pooling and stored procedures.
  - High-Availability Engine: Integrated database mirror ensuring 100% functionality even during local development or when SQL Server is offline.

---

## 🏗️ Architecture & Technology Stack

```
Frontend (React 18 + Vite + Tailwind CSS + Lucide + Recharts)
   │
   ▼ HTTP / JWT Bearer
Backend API (Node.js + Express.js + Helmet + CORS + Morgan)
   │
   ├─► Authentication & RBAC Middleware
   │
   ├─► AI Agent Orchestrator (OpenAI Tool Calling / Semantic NLU)
   │      │
   │      ▼ Approved Parameterized Tools
   │   (employee.tools, sales.tools, purchase.tools, hr.tools, accounts.tools, operations.tools)
   │
   └─► Microsoft SQL Server Database (AICompanyDB)
       ├── Core Tables (Departments, Employees, Customers, Vendors, Products, Sales, Purchases)
       ├── Security & Tasks (Users, Roles, Permissions, Tasks, AuditLogs, AIConversations)
       └── Parameterized Stored Procedures & Indexes
```

### Stack Details
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React Icons, Recharts, React Hot Toast, Axios.
- **Backend**: Node.js, Express.js (ES6 Modules), `mssql` (Microsoft Driver), `jsonwebtoken`, `bcryptjs`, `openai`.
- **Database**: Microsoft SQL Server / SQL Server Management Studio (SSMS).
- **AI Integration**: OpenAI Function / Tool Calling API (`gpt-4o-mini`) with pluggable provider architecture and multilingual fallback engine.
- **Voice**: Browser Web Speech API (`SpeechRecognition` & `SpeechSynthesis`) + OpenAI Audio TTS compatibility.

---

## 🗄️ Database Design (`AICompanyDB`)

The database is normalized and indexed for high-volume enterprise querying:

### 1. Database Schema
- **`Departments`**: DepartmentID, DepartmentName, Description, ManagerEmployeeID, IsActive, CreatedAt.
- **`Employees`**: EmployeeID, EmployeeCode (UNIQUE), EmployeeName, Email, Phone, DepartmentID, Designation, JoiningDate, Salary, EmployeeStatus.
- **`Customers`**: CustomerID, CustomerName, Email, Phone, Address, City, State.
- **`Vendors`**: VendorID, VendorName, ContactPerson, Email, Phone, Address, City.
- **`Products`**: ProductID, ProductCode (UNIQUE), ProductName, Category, UnitPrice, StockQuantity, IsActive.
- **`Sales`**: SaleID, InvoiceNumber (UNIQUE), EmployeeID, CustomerID, SaleDate, SubTotal, TaxAmount, DiscountAmount, TotalAmount, SaleStatus, PaymentStatus, Notes.
- **`SaleItems`**: SaleItemID, SaleID, ProductID, Quantity, UnitPrice, LineTotal.
- **`Purchase`**: PurchaseID, InvoiceNumber (UNIQUE), EmployeeID, VendorID, PurchaseDate, SubTotal, TaxAmount, TotalAmount, PurchaseStatus, PaymentStatus, Notes.
- **`PurchaseItems`**: PurchaseItemID, PurchaseID, ProductID, Quantity, UnitPrice, LineTotal.
- **`Users`**: UserID, EmployeeID, Username (UNIQUE), PasswordHash, UserRole, DepartmentID, IsActive, LastLogin.
- **`Roles` & `Permissions`**: Role-based access permission mapping.
- **`Tasks`**: Operational task tracking (Title, DepartmentID, AssignedTo, Priority, DueDate, Status).
- **`AuditLogs` & `AIConversationHistory`**: Auditing and persistent chat memory.

### 2. Migration Scripts (`database/`)
1. [`01_CreateDatabase.sql`](file:///d:/Projects/AiCompanyAssistant/database/01_CreateDatabase.sql): Creates `AICompanyDB`.
2. [`02_CreateTables.sql`](file:///d:/Projects/AiCompanyAssistant/database/02_CreateTables.sql): Normalized schema with keys and constraints.
3. [`03_InsertDepartments.sql`](file:///d:/Projects/AiCompanyAssistant/database/03_InsertDepartments.sql): Seeds IT, Sales, Purchase, HR, Accounts, Operations, Administration.
4. [`04_InsertSampleEmployees.sql`](file:///d:/Projects/AiCompanyAssistant/database/04_InsertSampleEmployees.sql): Seeds employees, managers, and roles.
5. [`05_InsertSampleBusinessData.sql`](file:///d:/Projects/AiCompanyAssistant/database/05_InsertSampleBusinessData.sql): Seeds dynamic relative-date sales (Ramesh Sharma's 3 today invoices), purchases, and tasks.
6. [`06_CreateIndexes.sql`](file:///d:/Projects/AiCompanyAssistant/database/06_CreateIndexes.sql): Performance indexes on foreign keys, dates, and status codes.
7. [`07_CreateStoredProcedures.sql`](file:///d:/Projects/AiCompanyAssistant/database/07_CreateStoredProcedures.sql): Parameterized procedures (`sp_GetEmployeeSales`, `sp_GetDashboardSummary`, `sp_GetInvoiceDetails`, etc.).

All scripts are idempotent and safe to execute multiple times.

---

## ⚡ Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v20.15.0)
- **Microsoft SQL Server** (2019/2022 or SQL Server Express) *(Optional for offline mirror testing)*

### 2. Configure Backend
Copy `.env.example` to `.env` in `backend/`:
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development

# SQL Server Configuration
DB_SERVER=localhost
DB_PORT=1433
DB_DATABASE=AICompanyDB
DB_USER=sa
DB_PASSWORD=YourPassword123!
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true

# AI Provider (Optional - Intelligent fallback active if empty)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

# JWT Secret
JWT_SECRET=company_assistant_secure_jwt_secret_key_2026_prod
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

### 3. Run Database Migration (Against SQL Server)
If you have SQL Server running locally:
```bash
cd backend
npm run db:init
```
*Or open SQL Server Management Studio (SSMS) and execute scripts `01_` through `07_` in the `database/` folder.*

### 4. Start the Application

#### Start Backend (Port 5000)
```bash
cd backend
npm start
```

#### Start Frontend (Port 3000)
```bash
cd frontend
npm run dev
```

Open your browser at: **`http://localhost:3000`**

---

## 🔐 Default Test Accounts & RBAC

| Username | Password | Role | Department | Description |
|:---|:---|:---|:---:|:---|
| `admin` | `Admin@123` | **Super Admin** | Enterprise | Full company-wide access to all modules, financial P&L, and system settings. |
| `ramesh.sales` | `Password@123` | **Employee** | Sales | Sales representative. Can view own sales & assigned tasks. |
| `vikram.manager` | `Password@123` | **Department Manager** | Sales | Sales Director. Access to department performance, invoices, and sales reports. |
| `anita.hr` | `Password@123` | **Department Manager** | HR | HR Director. Access to employee directories, recruitment reports, and staff matrix. |
| `deepa.accounts` | `Password@123` | **Department Manager** | Accounts | Chief Financial Controller. Access to financial summaries, receivables, and payables. |
| `priya.it` | `Password@123` | **Department Manager** | IT | IT Lead. Access to infrastructure, databases, and IT tasks. |

*Quick test account buttons are available directly on the login screen.*

---

## 💬 Sample Prompts & Verification

The assistant handles diverse natural language phrasing:

### 1. Sales & Revenue
- **"Aaj Ramesh ne kitni sales ki?"** (Hinglish)
  - *Response*: Ramesh Sharma ne today total 3 invoices generate kiye hain (INV-1001, INV-1002, INV-1003) jinki kul bikri **₹85,000** hai.
- **"Show Ramesh's invoices for today."** (English)
- **"Show invoice details for INV-1001"**
- **"What is the total sales amount of the company this month?"**
- **"Compare this month's sales with last month."**
- **"Show department-wise monthly sales."**

### 2. Employees & HR
- **"Sales department mein kitne employees hain?"**
- **"Who is the manager of the IT department?"**
- **"Ramesh ka designation kya hai?"**
- **"Show all active employees."**
- **"Show employees who joined in the last 30 days."**
- **"Show department-wise employee count."**

### 3. Purchase & Procurement
- **"How much purchase was made this month?"**
- **"Show vendor-wise purchases."**
- **"Aaj Purchase department ne kya-kya purchase kiya?"**

### 4. Accounts & Operations
- **"Show total sales and purchases for this month."**
- **"Show pending invoices."**
- **"Show pending tasks."**
- **"Show today's operational activities."**

---

## 📡 API Reference

### Authentication
- `POST /api/auth/login`: Authenticate user and issue JWT token.
- `POST /api/auth/logout`: Invalidate session and record audit log.
- `GET /api/auth/me`: Get current authenticated profile.

### AI Assistant & Voice
- `POST /api/assistant/chat`: Natural language query processing with tool calling.
- `POST /api/assistant/speech`: Voice synthesis and speech sanitation.
- `GET /api/assistant/conversations`: User conversation history.
- `GET /api/assistant/conversations/:id`: Message thread details.
- `DELETE /api/assistant/conversations/:id`: Clear conversation.

### Executive Dashboard
- `GET /api/dashboard/summary`: Summary KPIs, charts, and system status.

### Departments & Employees
- `GET /api/departments`: All departments with manager and headcount.
- `GET /api/employees`: Filterable employee directory (`?departmentId=`, `?search=`).
- `GET /api/employees/:id`: Single employee profile.

### Sales & Purchases
- `GET /api/sales`: Sales invoices (`?range=today|yesterday|this month`).
- `GET /api/sales/invoice/:invoiceNumber`: Full invoice breakdown.
- `GET /api/purchases`: Procurement orders and vendor invoices.

### Operations & Reports
- `GET /api/operations/tasks`: Operational tasks board.
- `POST /api/operations/tasks`: Create new operational task.
- `PATCH /api/operations/tasks/:id`: Update task status.
- `GET /api/reports/monthly-sales`: Period-over-period comparative analysis.
- `GET /api/reports/financial`: Monthly financial P&L overview.

---

## 🧪 Verification & Automated Testing

Run the included end-to-end verification suite:
```bash
cd backend
node scripts/testSuite.js
```
Runs 14 automated tests verifying tool planning, parameterized query execution, multi-lingual response generation, and grand total calculations.

---

## 🛡️ Security Features

1. **Parameterization**: 100% of SQL queries use parameterized bindings. Direct AI execution of SQL is prevented.
2. **Password Security**: Passwords hashed with Bcrypt (salt rounds: 10).
3. **Session Tokens**: Signed JWTs with configurable expiration (`7d`).
4. **Header Protection**: Helmet configured for security headers.
5. **Auditing**: Audit logging for authentication and key actions in `[dbo].[AuditLogs]`.





<!-- ================================================ -->
1. 🏢 विभाग (Departments) से जुड़े सवाल

company mein kitne department hai	
show department table	
who is the manager of IT department? 
sales department mein kitne employee hai?
IT mein kitne log hain?	IT


2. 👤 कर्मचारी (Employees) से जुड़े सवाल

Ramesh kis department ka h? 
Priya kis department ki hai?	
Ramesh ka designation kya hai?	
Show all active employees / Total employees kitne hain?	
Show employees who joined in the last 30 days	


3. 📊 सेल्स (Sales) - आज, हफ्ता, 15 दिन, महीना या साल


Aaj Ramesh ne kitna sale kiya? 
Ramesh ne is week kitni sales ki?	
Ramesh ne pichle 15 din mein kitna sale kiya?	
Ramesh ne is saal kitna sale kiya?	
Sunita ne is week kitna sale kiya?
Show Ramesh's invoices for today	
Show invoice details for INV-1001
What is the total sales amount of the company this month?
Compare this month's sales with last month	


4. 📦 खरीद (Purchase & Procurement)
आप क्या पूछ सकते हैं (सवाल)	AI क्या उत्तर देगा
How much purchase was made this month?	इस महीने कुल कितने रुपये का सामान खरीदा गया
Aaj Purchase department ne kya-kya purchase kiya?	आज खरीदे गए प्रोडक्ट्स, वेंडर्स और कुल खर्च
Show vendor-wise purchases	किस वेंडर (सप्लायर) से कितने रुपये की खरीद हुई

5. 💰 एकाउंट्स और फाइनेंस (Accounts & Finance)
Show financial summary	इस महीने की कुल सेल्स, कुल खरीद खर्च और Net Margin
Show pending invoices	कौन-कौन से इनवॉइस का पेमेंट अभी बकाया (Unpaid/Pending) है
Monthly financial report	वित्तीय सारांश रिपोर्ट

6. 📋 ऑपरेशंस और टास्क (Operations & Tasks)
Show pending tasks	
Show completed tasks	
Department-wise task report

7. 💬 आम बातचीत (Chit-Chat & Help)
hello how are you / 
Aap kaun ho? / Who are you?	
Aap kya kar sakte ho? / Help
Thank you 