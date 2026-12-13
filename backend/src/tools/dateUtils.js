/**
 * Date Range Helper for Enterprise AI Tools
 * Handles dynamic resolution of "today", "yesterday", "week", "15 days", "month", "year", custom days, etc.
 */

export const resolveDateRange = (rangeName, customStart = null, customEnd = null) => {
  const now = new Date();
  const format = (d) => d.toISOString().split('T')[0];
  const todayStr = format(now);

  if (customStart && customEnd) {
    return { startDate: customStart, endDate: customEnd, label: `${customStart} to ${customEnd}` };
  }

  const normalized = (rangeName || 'today').toLowerCase().trim();

  // 1. Check for N days / N din (e.g. 15 days, 15 din, 15day, 7 days, 10 days, 30 days, 90 days)
  const daysMatch = normalized.match(/(\d+)\s*(?:days?|din|day|dino)/i);
  if (daysMatch) {
    const numDays = parseInt(daysMatch[1], 10);
    const past = new Date(now);
    past.setDate(past.getDate() - numDays);
    return {
      startDate: format(past),
      endDate: todayStr,
      label: `Last ${numDays} Days`
    };
  }

  // 2. Check for week / hafte
  if (normalized.includes('last week') || normalized.includes('pichle hafte') || normalized.includes('pichle week')) {
    const d = new Date(now);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1) - 7;
    const lastMonday = new Date(d.setDate(diff));
    const lastSunday = new Date(lastMonday);
    lastSunday.setDate(lastMonday.getDate() + 6);
    return { startDate: format(lastMonday), endDate: format(lastSunday), label: 'Last Week' };
  }

  if (normalized.includes('week') || normalized.includes('hafte') || normalized.includes('hafta')) {
    const d = new Date(now);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday
    const monday = new Date(d.setDate(diff));
    return { startDate: format(monday), endDate: todayStr, label: 'This Week' };
  }

  // 3. Check for year / saal / annual / fy
  if (normalized.includes('last year') || normalized.includes('pichle saal') || normalized.includes('pichle varsh')) {
    const start = new Date(now.getFullYear() - 1, 0, 1);
    const end = new Date(now.getFullYear() - 1, 11, 31);
    return { startDate: format(start), endDate: format(end), label: `Last Year (${now.getFullYear() - 1})` };
  }

  if (normalized.includes('financial year') || normalized === 'fy' || normalized === 'current_fy') {
    const currentYear = now.getFullYear();
    const startYear = now.getMonth() >= 3 ? currentYear : currentYear - 1;
    const start = new Date(startYear, 3, 1);
    const end = new Date(startYear + 1, 2, 31);
    return { startDate: format(start), endDate: format(end), label: `FY ${startYear}-${startYear + 1}` };
  }

  if (normalized.includes('year') || normalized.includes('saal') || normalized.includes('annual') || normalized.includes('varsh')) {
    const start = new Date(now.getFullYear(), 0, 1);
    return { startDate: format(start), endDate: todayStr, label: `This Year (${now.getFullYear()})` };
  }

  // 4. Check for month / mahine
  if (normalized.includes('last month') || normalized.includes('pichle mahine') || normalized.includes('pichle maah')) {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    return { startDate: format(start), endDate: format(end), label: 'Last Month' };
  }

  if (normalized.includes('month') || normalized.includes('mahine') || normalized.includes('maah')) {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { startDate: format(start), endDate: todayStr, label: 'This Month' };
  }

  // 5. Yesterday
  if (normalized.includes('yesterday') || normalized.includes('kal')) {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    const yStr = format(y);
    return { startDate: yStr, endDate: yStr, label: 'Yesterday' };
  }

  // 6. Default: Today
  return { startDate: todayStr, endDate: todayStr, label: 'Today' };
};
