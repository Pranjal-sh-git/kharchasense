import { validateTransaction, normalizeTransaction } from './validators';

export function parseCSV(csvText, { delimiter = ',' } = {}) {
    const result = { transactions: [], skipped: [] };

    if (typeof csvText !== 'string' || csvText.trim() === '') {
        return result;
    }

    const lines = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    if (lines.length < 2) return result;

    const headerLine = lines[0];
    const headers = splitCSVLine(headerLine, delimiter).map((h) => h.toLowerCase().trim());

    const colIndex = {
        title: headers.indexOf('title'),
        amount: headers.indexOf('amount'),
        category: headers.indexOf('category'),
        date: headers.indexOf('date'),
        recurring: headers.indexOf('recurring'),
    };

    const requiredCols = ['title', 'amount', 'category', 'date'];
    const missingCols = requiredCols.filter((col) => colIndex[col] === -1);
    if (missingCols.length > 0) {
        console.warn(`dataService.parseCSV: missing required column(s): ${missingCols.join(', ')}`);
    }

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const rowNumber = i + 1;
        const cells = splitCSVLine(line, delimiter);

        const raw = {
            title: colIndex.title >= 0 ? cells[colIndex.title]?.trim() ?? '' : '',
            amount: colIndex.amount >= 0 ? cells[colIndex.amount]?.trim() ?? '' : '',
            category: colIndex.category >= 0 ? cells[colIndex.category]?.trim() ?? '' : '',
            date: colIndex.date >= 0 ? cells[colIndex.date]?.trim() ?? '' : '',
            recurring: colIndex.recurring >= 0 ? cells[colIndex.recurring]?.trim().toLowerCase() : 'false',
        };

        const recurringBool = raw.recurring === 'true' || raw.recurring === '1' || raw.recurring === 'yes';

        const candidate = {
            title: raw.title,
            amount: raw.amount,
            category: raw.category,
            date: raw.date,
            recurring: recurringBool,
        };

        const { isValid, errors } = validateTransaction(candidate);
        if (!isValid) {
            const reason = Object.values(errors).join('; ');
            result.skipped.push({ row: rowNumber, reason });
            continue;
        }

        try {
            result.transactions.push(normalizeTransaction(candidate));
        } catch (err) {
            result.skipped.push({ row: rowNumber, reason: err.message });
        }
    }

    return result;
}

function splitCSVLine(line, delimiter) {
    const fields = [];
    let current = '';
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (insideQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        } else if (char === delimiter && !insideQuotes) {
            fields.push(current);
            current = '';
        } else {
            current += char;
        }
    }

    fields.push(current);
    return fields;
}

export const SAMPLE_CSV_CONTENT = `title,amount,category,date,recurring
Netflix Premium 4K,649,Subscriptions,2026-08-01,true
Fresh Supermarket Groceries,3240,Groceries,2026-08-03,false
Apartment Monthly Rent,18000,Rent,2026-08-01,true
Electricity Utility Bill,1680,Utilities,2026-08-05,true
Fine Dining Dinner,2150,Dining,2026-08-08,false
Fuel & Highway Toll,1400,Transport,2026-08-11,false
Health Pharmacy Prescriptions,850,Healthcare,2026-08-14,false
Amazon Electronics Purchase,6500,Shopping,2026-08-15,false`;
