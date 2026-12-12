import { processUserChat } from '../src/services/aiAgent.service.js';
import { executeQuery, connectDB } from '../src/config/db.js';

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Starting AI Company Assistant Verification Tests');
  console.log('====================================================\n');

  await connectDB();

  const mockUser = {
    userId: 1,
    username: 'admin',
    role: 'Super Admin',
    name: 'Administrator'
  };

  const testPrompts = [
    // 1. The exact query from user screenshot in pure Devanagari Hindi!
    {
      name: 'User Screenshot Query: "आज रमेश ने कितना सेल किया"',
      prompt: 'आज रमेश ने कितना सेल किया',
      expectedTool: 'getEmployeeSales'
    },
    // 2. Chit-chat & Greetings (as requested by user: "hello how are you ye hindi me bhi ho skta h")
    {
      name: 'English Chit-Chat: "Hello how are you"',
      prompt: 'Hello how are you',
      expectedTool: null
    },
    {
      name: 'Hindi Chit-Chat: "नमस्ते आप कौन हैं"',
      prompt: 'नमस्ते आप कौन हैं',
      expectedTool: null
    },
    {
      name: 'Help / Capabilities: "Aap kya kar sakte ho?"',
      prompt: 'Aap kya kar sakte ho?',
      expectedTool: null
    },
    // 3. User's Requirement 1: Any employee's department ("ramesh kis department ka h")
    {
      name: 'Employee Dept Query: "Ramesh kis department ka h"',
      prompt: 'Ramesh kis department ka h',
      expectedTool: 'getEmployeeDetails'
    },
    {
      name: 'Employee Dept Query: "Priya kis department ki hai"',
      prompt: 'Priya kis department ki hai',
      expectedTool: 'getEmployeeDetails'
    },
    {
      name: 'Employee Dept Query: "Amit kis vibhag mein hai"',
      prompt: 'Amit kis vibhag mein hai',
      expectedTool: 'getEmployeeDetails'
    },
    {
      name: 'Devanagari Employee Dept: "रमेश किस डिपार्टमेंट का है"',
      prompt: 'रमेश किस डिपार्टमेंट का है',
      expectedTool: 'getEmployeeDetails'
    },
    // 4. User's Requirement 2: Any department employee count ("sales department mein kitne employee hai")
    {
      name: 'Sales Dept Count: "sales department mein kitne employee hai"',
      prompt: 'sales department mein kitne employee hai',
      expectedTool: 'getEmployeesByDepartment'
    },
    {
      name: 'IT Dept Count: "IT department mein kitne employee hai"',
      prompt: 'IT department mein kitne employee hai',
      expectedTool: 'getEmployeesByDepartment'
    },
    {
      name: 'IT Staff Count: "IT mein kitne log hain"',
      prompt: 'IT mein kitne log hain',
      expectedTool: 'getEmployeesByDepartment'
    },
    {
      name: 'Purchase Dept Count: "Purchase department mein kitne employee hai"',
      prompt: 'Purchase department mein kitne employee hai',
      expectedTool: 'getEmployeesByDepartment'
    },
    {
      name: 'HR Dept Count: "HR department mein kitne employee hai"',
      prompt: 'HR department mein kitne employee hai',
      expectedTool: 'getEmployeesByDepartment'
    },
    {
      name: 'Accounts Dept Count: "Accounts department mein kitne employee hai"',
      prompt: 'Accounts department mein kitne employee hai',
      expectedTool: 'getEmployeesByDepartment'
    },
    {
      name: 'Operations Dept Count: "Operations department mein kitne employee hai"',
      prompt: 'Operations department mein kitne employee hai',
      expectedTool: 'getEmployeesByDepartment'
    },
    {
      name: 'Administration Dept Count: "Administration department mein kitne employee hai"',
      prompt: 'Administration department mein kitne employee hai',
      expectedTool: 'getEmployeesByDepartment'
    },
    {
      name: 'Devanagari Dept Count: "सेल्स डिपार्टमेंट में कितने कर्मचारी हैं"',
      prompt: 'सेल्स डिपार्टमेंट में कितने कर्मचारी हैं',
      expectedTool: 'getEmployeesByDepartment'
    },
    // 5. User's Requirement 3: Employee sales across dynamic time periods (today, week, 15day, month, year)
    {
      name: 'Ramesh Today Sales: "Aaj Ramesh ne kitni sales ki?"',
      prompt: 'Aaj Ramesh ne kitni sales ki?',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Ramesh Week Sales: "Ramesh ne is week kitni sales ki"',
      prompt: 'Ramesh ne is week kitni sales ki',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Ramesh 15 Din Sales: "Ramesh ne pichle 15 din mein kitna sale kiya"',
      prompt: 'Ramesh ne pichle 15 din mein kitna sale kiya',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Ramesh 15day Sales: "Ramesh ne 15day mein kitni sales ki"',
      prompt: 'Ramesh ne 15day mein kitni sales ki',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Ramesh Month Sales: "Ramesh ne is mahine kitna sale kiya"',
      prompt: 'Ramesh ne is mahine kitna sale kiya',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Ramesh Year Sales: "Ramesh ne is saal kitna sale kiya"',
      prompt: 'Ramesh ne is saal kitna sale kiya',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Sunita Week Sales: "Sunita ne is week kitna sale kiya"',
      prompt: 'Sunita ne is week kitna sale kiya',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Rajesh 15 Din Sales: "Rajesh ne pichle 15 din mein kitna sale kiya"',
      prompt: 'Rajesh ne pichle 15 din mein kitna sale kiya',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Vikram Year Sales: "Vikram ne is saal kitna sale kiya"',
      prompt: 'Vikram ne is saal kitna sale kiya',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Devanagari 15 Din: "रमेश ने पिछले 15 दिन में कितना सेल किया"',
      prompt: 'रमेश ने पिछले 15 दिन में कितना सेल किया',
      expectedTool: 'getEmployeeSales'
    },
    {
      name: 'Devanagari Year: "रमेश ने इस साल कितना सेल किया"',
      prompt: 'रमेश ने इस साल कितना सेल किया',
      expectedTool: 'getEmployeeSales'
    },
    // 6. Original core Master Prompt test cases
    {
      name: 'Ramesh Invoices English',
      prompt: "Show Ramesh's invoices for today.",
      expectedTool: 'getEmployeeInvoices'
    },
    {
      name: 'IT Manager (English)',
      prompt: 'Who is the manager of the IT department?',
      expectedTool: 'getDepartmentManager'
    },
    {
      name: 'Ramesh Designation (Hinglish)',
      prompt: 'Ramesh ka designation kya hai?',
      expectedTool: 'getEmployeeDetails'
    },
    {
      name: 'Monthly Company Sales',
      prompt: 'What is the total sales amount of the company this month?',
      expectedTool: 'getMonthlyCompanySales'
    },
    {
      name: 'Sales Comparison',
      prompt: "Compare this month's sales with last month.",
      expectedTool: 'getSalesComparison'
    },
    {
      name: 'Monthly Purchase',
      prompt: 'How much purchase was made this month?',
      expectedTool: 'getMonthlyPurchase'
    },
    {
      name: 'Today Purchase (Hinglish)',
      prompt: 'Aaj Purchase department ne kya-kya purchase kiya?',
      expectedTool: 'getPurchaseDetails'
    },
    {
      name: 'Pending Tasks',
      prompt: 'Show pending tasks.',
      expectedTool: 'getPendingTasks'
    },
    {
      name: 'Pending Invoices',
      prompt: 'Show pending invoices.',
      expectedTool: 'getPendingInvoices'
    },
    {
      name: 'Total Active Employees Count',
      prompt: 'Show all active employees count',
      expectedTool: 'getTotalEmployees'
    },
    // 7. Department Count & Department Table
    {
      name: 'Company Departments Count (Hinglish): "company mein kitne department hai"',
      prompt: 'company mein kitne department hai',
      expectedTool: 'getDepartmentEmployeeCount'
    },
    {
      name: 'Show Department Table (English): "show department table"',
      prompt: 'show department table',
      expectedTool: 'getDepartmentEmployeeCount'
    },
    {
      name: 'Company Vibhag Count (Hinglish): "company mein kitne vibhag hain"',
      prompt: 'company mein kitne vibhag hain',
      expectedTool: 'getDepartmentEmployeeCount'
    },
    {
      name: 'How Many Departments (English): "how many departments in the company"',
      prompt: 'how many departments in the company',
      expectedTool: 'getDepartmentEmployeeCount'
    },
    {
      name: 'Devanagari Departments Count: "कंपनी में कितने विभाग हैं"',
      prompt: 'कंपनी में कितने विभाग हैं',
      expectedTool: 'getDepartmentEmployeeCount'
    }
  ];

  let passed = 0;

  for (const t of testPrompts) {
    try {
      const res = await processUserChat({
        message: t.prompt,
        user: mockUser
      });

      if (t.expectedTool !== undefined) {
        const actualTool = res.toolName || null;
        if (actualTool !== t.expectedTool) {
          throw new Error(`Expected tool "${t.expectedTool}" but got "${actualTool}"`);
        }
      }

      console.log(`✅ [PASS] ${t.name}`);
      console.log(`   Query: "${t.prompt}"`);
      console.log(`   Type: ${res.toolName ? `MSSQL Tool: ${res.toolName}` : 'Conversational Response'}`);
      console.log(`   Answer Preview: ${res.response.directAnswer.slice(0, 100).replace(/\n/g, ' ')}...`);
      if (res.response.grandTotal) {
        console.log(`   Grand Total: ₹${Number(res.response.grandTotal).toLocaleString('en-IN')}`);
      }
      console.log(`   Spoken Summary: "${res.response.spokenSummary}"`);
      console.log('----------------------------------------------------');
      passed++;
    } catch (err) {
      console.error(`❌ [FAIL] ${t.name}:`, err.message);
    }
  }

  console.log(`\n====================================================`);
  console.log(`🎯 Test Results: ${passed} / ${testPrompts.length} Passed!`);
  console.log(`====================================================\n`);
  process.exit(passed === testPrompts.length ? 0 : 1);
}

runTests();
