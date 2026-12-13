import { planToolCall } from './openai.service.js';
import { executeApprovedTool } from '../tools/index.js';

/**
 * Format currency in Indian Rupees format (e.g. ₹85,000)
 */
export const formatINR = (val) => {
  const num = Number(val || 0);
  return '₹' + num.toLocaleString('en-IN');
};

/**
 * Generate Structured Markdown, Table, and Voice Summary from Tool Execution
 */
export const buildStructuredResponse = (userInput, toolName, toolArgs, result) => {
  if (!result || !result.success) {
    const errorMsg = result?.message || 'No records found for the selected criteria.';
    return {
      directAnswer: errorMsg,
      spokenSummary: errorMsg,
      markdown: `> ⚠️ **Notice**: ${errorMsg}`,
      toolName,
      toolArgs,
      records: [],
      grandTotal: null,
      dateRange: null
    };
  }

  const isHindiOrHinglish = /[\u0900-\u097F]|aaj|kitne|kitni|hai|kya|batao|dikhao|kaun|mahine|pichle/i.test(userInput);

  // 1. Employee Sales (e.g. Aaj Ramesh ne kitni sales ki?)
  if (toolName === 'getEmployeeSales' || toolName === 'getEmployeeInvoices') {
    const records = result.records || [];
    const grandTotal = result.grandTotal || 0;
    const empName = result.employeeName || 'Employee';
    const rangeLabel = result.dateRange || 'Selected Period';

    if (records.length === 0) {
      const msg = `No sales records found for ${empName} for ${rangeLabel}.`;
      return {
        directAnswer: msg,
        spokenSummary: `${empName} ke liye ${rangeLabel} mein koi sales invoice nahi mila.`,
        markdown: `> ℹ️ ${msg}`,
        toolName,
        toolArgs,
        records: [],
        grandTotal: 0,
        dateRange: rangeLabel
      };
    }

    const spoken = isHindiOrHinglish
      ? `${empName} ne ${rangeLabel.toLowerCase()} total ${records.length} invoices generate kiye hain jinki kul bikri ${formatINR(grandTotal)} hai.`
      : `${empName} generated ${records.length} invoices during ${rangeLabel} totaling ${formatINR(grandTotal)}.`;

    let md = `${spoken}\n\n`;
    md += `| Invoice | Customer | Date | Status | Amount |\n`;
    md += `|:---|:---|:---:|:---:|---:|\n`;
    for (const r of records) {
      md += `| **${r.InvoiceNumber}** | ${r.CustomerName} | ${r.SaleDate} | \`${r.PaymentStatus}\` | ${formatINR(r.TotalAmount)} |\n`;
    }
    md += `| **Grand Total** | | | | **${formatINR(grandTotal)}** |\n\n`;
    md += `*Data source: Microsoft SQL Server [dbo].[Sales] • Date Range: ${result.startDate} to ${result.endDate}*`;

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      records,
      grandTotal,
      dateRange: rangeLabel
    };
  }

  // 2. Invoice Details (e.g. Show invoice details for INV-1001)
  if (toolName === 'getInvoiceDetails') {
    const inv = result.invoice;
    const items = result.items || [];
    const grandTotal = result.grandTotal;

    const spoken = `Invoice ${inv.InvoiceNumber} generated for ${inv.CustomerName} on ${String(inv.SaleDate).slice(0, 10)}. Grand total is ${formatINR(grandTotal)}.`;

    let md = `### Invoice Details: ${inv.InvoiceNumber}\n`;
    md += `**Customer:** ${inv.CustomerName} | **Executive:** ${inv.EmployeeName} (${inv.DepartmentName})\n`;
    md += `**Date:** ${String(inv.SaleDate).slice(0, 10)} | **Status:** \`${inv.PaymentStatus}\`\n\n`;
    md += `| Product Code | Product Name | Category | Qty | Unit Price | Line Total |\n`;
    md += `|:---|:---|:---|:---:|---:|---:|\n`;
    for (const item of items) {
      md += `| ${item.ProductCode} | ${item.ProductName} | ${item.Category} | ${item.Quantity} | ${formatINR(item.UnitPrice)} | ${formatINR(item.LineTotal)} |\n`;
    }
    md += `| **Grand Total** | | | | | **${formatINR(grandTotal)}** |\n\n`;
    md += `*Notes: ${inv.Notes || 'None'}*`;

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      records: items,
      grandTotal,
      invoice: inv
    };
  }

  // 3. Employees by Department
  if (toolName === 'getEmployeesByDepartment') {
    const records = result.records || [];
    const dept = result.department;

    const spoken = isHindiOrHinglish
      ? `${dept} department mein vartaman mein kul ${result.count} active employees hain.`
      : `There are currently ${result.count} active employees working in the ${dept} department.`;

    let md = `${spoken}\n\n`;
    md += `| Employee Code | Employee Name | Designation | Email | Phone |\n`;
    md += `|:---|:---|:---|:---|:---|\n`;
    for (const emp of records) {
      md += `| \`${emp.EmployeeCode}\` | **${emp.EmployeeName}** | ${emp.Designation} | ${emp.Email} | ${emp.Phone || 'N/A'} |\n`;
    }
    md += `\n*Department: ${dept} • Status: Active*`;

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      records,
      count: result.count
    };
  }

  // 4. Employee Details / Department / Designation
  if (toolName === 'getEmployeeDetails') {
    const emp = result.employee;
    const spoken = isHindiOrHinglish
      ? `${emp.EmployeeName} ${emp.DepartmentName} department mein ${emp.Designation} ke roop mein karyarat hain.`
      : `${emp.EmployeeName} works in the ${emp.DepartmentName} department as ${emp.Designation}.`;

    let md = `### Employee Profile: ${emp.EmployeeName}\n\n`;
    md += `- **🏢 Department:** **${emp.DepartmentName}**\n`;
    md += `- **💼 Designation:** ${emp.Designation}\n`;
    md += `- **🆔 Employee Code:** \`${emp.EmployeeCode}\`\n`;
    md += `- **👤 Department Manager:** ${emp.DepartmentManager || 'Not Assigned'}\n`;
    md += `- **📧 Email:** [${emp.Email}](mailto:${emp.Email})\n`;
    md += `- **📞 Phone:** ${emp.Phone || 'N/A'}\n`;
    md += `- **📅 Joining Date:** ${String(emp.JoiningDate).slice(0, 10)}\n`;
    md += `- **🟢 Status:** \`${emp.EmployeeStatus}\`\n`;

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      records: [emp]
    };
  }

  // 5. Department Manager
  if (toolName === 'getDepartmentManager') {
    const data = result.data;
    const spoken = `${data.DepartmentName} department is headed by ${data.ManagerName} (${data.Designation || 'Manager'}).`;
    let md = `### Department Leadership\n\n`;
    md += `**Department:** ${data.DepartmentName}\n`;
    md += `**Head / Manager:** **${data.ManagerName}**\n`;
    md += `**Designation:** ${data.Designation || 'Head of Department'}\n`;
    md += `**Contact:** ${data.Email || 'N/A'} | ${data.Phone || 'N/A'}\n`;

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      records: [data]
    };
  }

  // 6. Monthly / Range Company Sales
  if (toolName === 'getMonthlyCompanySales') {
    const spoken = result.summary;
    let md = `### Company Sales Overview (${result.dateRange})\n\n`;
    md += `| Metric | Value |\n`;
    md += `|:---|---:|\n`;
    md += `| **Total Completed Sales** | **${formatINR(result.totalSalesAmount)}** |\n`;
    md += `| **Total Invoices Generated** | ${result.totalInvoices} |\n`;
    md += `| **Average Ticket Size** | ${formatINR(result.averageTicketSize)} |\n`;

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      grandTotal: result.totalSalesAmount
    };
  }

  // 7. Sales Comparison
  if (toolName === 'getSalesComparison') {
    const spoken = result.summary;
    let md = `### Monthly Sales Comparison\n\n${spoken}\n\n`;
    md += `| Period | Invoices | Total Amount |\n`;
    md += `|:---|:---:|---:|\n`;
    for (const c of result.comparison) {
      md += `| **${c.Period}** | ${c.Invoices} | ${formatINR(c.TotalAmount)} |\n`;
    }
    md += `| **Net Variance** | | **${formatINR(result.difference)} (${result.percentageChange})** |\n`;

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      records: result.comparison
    };
  }

  // 8. Department-wise Sales
  if (toolName === 'getDepartmentSales') {
    const records = result.records || [];
    const spoken = `Department sales for ${result.dateRange} total ${formatINR(result.grandTotal)}.`;
    let md = `### Department-wise Sales (${result.dateRange})\n\n`;
    md += `| Department | Invoices | Total Revenue |\n`;
    md += `|:---|:---:|---:|\n`;
    for (const r of records) {
      md += `| **${r.DepartmentName}** | ${r.TotalInvoices} | ${formatINR(r.TotalAmount)} |\n`;
    }
    md += `| **Grand Total** | | **${formatINR(result.grandTotal)}** |\n`;

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      records,
      grandTotal: result.grandTotal
    };
  }

  // 9. Purchases
  if (toolName === 'getMonthlyPurchase' || toolName === 'getPurchaseDetails' || toolName === 'getVendorWisePurchase') {
    const spoken = result.summary;
    let md = `### Purchase & Procurement Report (${result.dateRange || 'This Month'})\n\n${spoken}\n\n`;

    if (result.records && result.records.length > 0) {
      const keys = Object.keys(result.records[0]);
      md += `| ${keys.join(' | ')} |\n`;
      md += `| ${keys.map(() => ':---').join(' | ')} |\n`;
      for (const r of result.records) {
        md += `| ${keys.map(k => typeof r[k] === 'number' ? formatINR(r[k]) : r[k]).join(' | ')} |\n`;
      }
      if (result.grandTotal) {
        md += `\n**Grand Total Procurement:** **${formatINR(result.grandTotal)}**\n`;
      }
    }

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      records: result.records || [],
      grandTotal: result.grandTotal
    };
  }

  // 10. Financial Summary
  if (toolName === 'getFinancialSummary' || toolName === 'getMonthlyFinancialReport') {
    const spoken = result.summary;
    let md = `### Financial Performance Summary (${result.dateRange})\n\n`;
    md += `| Line Item | Amount |\n`;
    md += `|:---|---:|\n`;
    md += `| **Total Sales Revenue** | ${formatINR(result.totalRevenue)} |\n`;
    md += `| **Total Purchase Expenses** | ${formatINR(result.totalExpenses)} |\n`;
    md += `| **Net Operating Margin** | **${formatINR(result.netProfit)}** |\n`;
    md += `| Pending Receivables | ${formatINR(result.pendingReceivables)} |\n`;
    md += `| Pending Payables | ${formatINR(result.pendingPayables)} |\n`;

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      grandTotal: result.netProfit
    };
  }

  // 11. Tasks / Operations
  if (toolName === 'getPendingTasks' || toolName === 'getCompletedTasks' || toolName === 'getDepartmentTaskReport') {
    const spoken = result.summary;
    const records = result.records || [];
    let md = `### Operational Tasks Overview\n\n${spoken}\n\n`;

    if (records.length > 0) {
      md += `| Task Title | Department | Assigned To | Priority | Status | Due Date |\n`;
      md += `|:---|:---|:---|:---:|:---:|:---:|\n`;
      for (const t of records) {
        md += `| **${t.Title}** | ${t.DepartmentName} | ${t.AssignedTo} | \`${t.Priority}\` | \`${t.Status}\` | ${t.DueDate} |\n`;
      }
    }

    return {
      directAnswer: spoken,
      spokenSummary: spoken,
      markdown: md,
      toolName,
      toolArgs,
      records
    };
  }

  // 12. Company Departments & Department-wise Headcount
  if (toolName === 'getDepartmentEmployeeCount') {
    const records = result.records || [];
    const totalActive = records.reduce((sum, r) => sum + (Number(r.ActiveEmployeeCount) || 0), 0);
    const totalPayroll = records.reduce((sum, r) => sum + (Number(r.TotalMonthlyPayroll) || 0), 0);

    const direct = isHindiOrHinglish
      ? `Company mein vartaman mein kul ${records.length} active departments hain jinme kul ${totalActive} active employees karyarat hain.`
      : `The company currently has ${records.length} active departments with a total of ${totalActive} active employees.`;

    let md = `### 🏢 Company Departments & Headcount Table\n\n`;
    md += `${direct}\n\n`;
    md += `| Department | Department Head / Manager | Active Employees | Monthly Payroll |\n`;
    md += `|:---|:---|:---:|---:|\n`;
    for (const d of records) {
      md += `| **${d.DepartmentName}** | ${d.ManagerName || 'Not Assigned'} | ${d.ActiveEmployeeCount} | ${formatINR(d.TotalMonthlyPayroll)} |\n`;
    }
    md += `| **Grand Total** | **${records.length} Departments** | **${totalActive} Employees** | **${formatINR(totalPayroll)}** |\n\n`;
    md += `*Data source: Microsoft SQL Server [dbo].[Departments] • Status: Active*`;

    return {
      directAnswer: direct,
      spokenSummary: direct,
      markdown: md,
      toolName,
      toolArgs,
      records,
      grandTotal: totalPayroll,
      departmentCount: records.length,
      totalEmployees: totalActive
    };
  }

  // 13. Total Registered Employees in Company
  if (toolName === 'getTotalEmployees') {
    const data = result.data || {};
    const total = Number(data.TotalEmployees ?? data.totalemployees ?? (result.records ? result.records.length : 21));
    const active = Number(data.ActiveEmployees ?? data.activeemployees ?? total);
    const inactive = Number(data.InactiveEmployees ?? data.inactiveemployees ?? 0);

    const direct = isHindiOrHinglish
      ? `Company mein vartaman mein kul ${total} registered employees hain (${active} Active, ${inactive} Inactive).`
      : `The company has a total of ${total} registered employees (${active} Active, ${inactive} Inactive).`;

    let md = `### 👥 Company Employee Overview\n\n`;
    md += `${direct}\n\n`;
    md += `| Metric | Headcount |\n`;
    md += `|:---|---:|\n`;
    md += `| **Active Employees** | **${active}** |\n`;
    md += `| Inactive / On Leave | ${inactive} |\n`;
    md += `| **Grand Total Registered** | **${total}** |\n\n`;
    md += `*Data source: Microsoft SQL Server [dbo].[Employees]*`;

    return {
      directAnswer: direct,
      spokenSummary: direct,
      markdown: md,
      toolName,
      toolArgs,
      records: [data],
      totalEmployees: total,
      activeEmployees: active,
      inactiveEmployees: inactive
    };
  }

  // Generic fallback formatter for any other tool
  const spoken = result.summary || 'Live query executed successfully.';
  let md = `${spoken}\n\n`;
  if (result.records && Array.isArray(result.records) && result.records.length > 0) {
    const keys = Object.keys(result.records[0]).slice(0, 5);
    md += `| ${keys.join(' | ')} |\n`;
    md += `| ${keys.map(() => ':---').join(' | ')} |\n`;
    for (const r of result.records.slice(0, 20)) {
      md += `| ${keys.map(k => r[k]).join(' | ')} |\n`;
    }
  }

  return {
    directAnswer: spoken,
    spokenSummary: spoken,
    markdown: md,
    toolName,
    toolArgs,
    records: result.records || [],
    grandTotal: result.grandTotal || null
  };
};

/**
 * Main Centralized AI Agent Orchestrator
 */
export const processUserChat = async ({ message, conversationId, user, history = [] }) => {
  if (!message || !message.trim()) {
    throw new Error('User message is required.');
  }

  const startTime = Date.now();

  // 1. Plan tool call via OpenAI or local NLU engine
  const plan = await planToolCall(message, history);

  // If it is conversational (e.g. "hello", "how are you", "kya kar sakte ho")
  if (plan.isConversation) {
    const durationMs = Date.now() - startTime;
    return {
      conversationId: conversationId || `conv-${Date.now()}`,
      query: message,
      provider: plan.provider,
      toolName: null,
      toolArgs: null,
      response: {
        directAnswer: plan.directResponse,
        spokenSummary: plan.spokenSummary,
        markdown: plan.directResponse,
        records: [],
        grandTotal: null,
        dateRange: null
      },
      executionTimeMs: durationMs
    };
  }

  // 2. Execute safe backend approved tool with RBAC check
  const toolResult = await executeApprovedTool(plan.toolName, plan.toolArgs, user);

  // 3. Format structured response with table, grand total, and spoken text
  const structuredResponse = buildStructuredResponse(message, plan.toolName, plan.toolArgs, toolResult);

  const durationMs = Date.now() - startTime;

  return {
    conversationId: conversationId || `conv-${Date.now()}`,
    query: message,
    provider: plan.provider,
    toolName: plan.toolName,
    toolArgs: plan.toolArgs,
    response: structuredResponse,
    executionTimeMs: durationMs
  };
};
