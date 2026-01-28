const XLSX = require('d:/work/yijing/demo/caiwu/mobile_v1.1/model2/Database/node_modules/xlsx');
const workbook = XLSX.readFile('d:/work/yijing/demo/caiwu/mobile_v1.1/model3/Database/模型3.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];

// Extract range B5:O39
// B is 1, O is 14
// 5 is 4, 39 is 38
const range = { s: { c: 1, r: 4 }, e: { c: 14, r: 38 } };

const data = [];
for (let r = range.s.r; r <= range.e.r; r++) {
    const row = { rowNum: r + 1 };
    for (let c = range.s.c; c <= range.e.c; c++) {
        const cellAddress = XLSX.utils.encode_cell({ c: c, r: r });
        const cell = worksheet[cellAddress];
        const colLetter = XLSX.utils.encode_col(c);

        row[colLetter] = cell ? { v: cell.v, f: cell.f, t: cell.t } : null;
    }
    data.push(row);
}

console.log(JSON.stringify(data, null, 2));
