import * as XLSX from 'xlsx';
import PDFDocument from 'pdfkit';
import { Response } from 'express';

export const generateExcelReport = (sheetName: string, data: any[], res: Response, fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.substring(0, 31));

  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}.xlsx"`);
  res.send(buffer);
};

export const generateCSVReport = (data: any[], res: Response, fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(worksheet);

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}.csv"`);
  res.send(csv);
};

export const generatePDFReport = (
  title: string,
  subtitle: string,
  headers: string[],
  rows: string[][],
  res: Response,
  fileName: string
) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}.pdf"`);

  doc.pipe(res);

  // Header Banner
  doc.rect(40, 40, 515, 60).fill('#1e293b');
  doc.fillColor('#ffffff').fontSize(16).text('CSM DEPARTMENT COMMAND CENTER', 55, 52);
  doc.fontSize(10).fillColor('#94a3b8').text('Computer Science & Mathematics Department — Official Report', 55, 74);

  doc.moveDown(3);
  doc.fillColor('#0f172a').fontSize(14).text(title, 40, 120);
  doc.fontSize(9).fillColor('#64748b').text(`${subtitle} | Generated on: ${new Date().toLocaleString()}`, 40, 138);

  // Draw Table
  let y = 165;
  doc.rect(40, y, 515, 20).fill('#f1f5f9');
  doc.fillColor('#334155').fontSize(8);

  const colWidth = Math.floor(515 / headers.length);
  headers.forEach((h, i) => {
    doc.text(h, 45 + i * colWidth, y + 6, { width: colWidth - 5 });
  });

  y += 24;
  doc.fillColor('#1e293b');

  rows.slice(0, 35).forEach((row, rowIndex) => {
    if (y > 750) {
      doc.addPage();
      y = 40;
    }

    if (rowIndex % 2 === 1) {
      doc.rect(40, y - 2, 515, 18).fill('#f8fafc');
    }

    doc.fillColor('#1e293b').fontSize(8);
    row.forEach((cell, cellIndex) => {
      doc.text(String(cell || '').substring(0, 35), 45 + cellIndex * colWidth, y + 2, {
        width: colWidth - 5,
        ellipsis: true,
      });
    });

    y += 18;
  });

  // Footer
  doc.fontSize(8).fillColor('#94a3b8').text(
    `Page 1 of 1 — Real-Time CSM Department Analytics System — Confidential & Accreditation Ready`,
    40,
    790,
    { align: 'center', width: 515 }
  );

  doc.end();
};
