const XLSX = require('xlsx');
const workbook = XLSX.readFile('d:/work/yijing/demo/caiwu/mobile_v1.1/model2/class.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];

// Extract range G13:R25
// G is column 6 (0-indexed), R is column 17
// 13 is row 12, 25 is row 24
const range = { s: { c: 6, r: 12 }, e: { c: 17, r: 24 } };

const data = [];
for (let r = range.s.r; r <= range.e.r; r++) {
    const row = {};
    for (let c = range.s.c; c <= range.e.c; c++) {
        const cellAddress = XLSX.utils.encode_cell({ c: c, r: r });
        const cell = worksheet[cellAddress];
        const headerAddress = XLSX.utils.encode_cell({ c: c, r: range.s.r });
        const header = worksheet[headerAddress] ? worksheet[headerAddress].v : `Col_${c}`;

        if (r === range.s.r) continue; // Skip header row in data collection

        row[header] = cell ? cell.v : null;
        if (cell && cell.f) {
            row[header + '_formula'] = cell.f;
        }
    }
    if (Object.keys(row).length > 0) data.push(row);
}

const result = {
    headers: [],
    rows: data
};

for (let c = range.s.c; c <= range.e.c; c++) {
    const headerAddress = XLSX.utils.encode_cell({ c: c, r: range.s.r });
    result.headers.push(worksheet[headerAddress] ? worksheet[headerAddress].v : `Col_${c}`);
}

console.log(JSON.stringify(result, null, 2));
