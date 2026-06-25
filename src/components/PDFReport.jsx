import React from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatCurrency, generateAmortization } from '../utils/calculations';

export default function PDFReport({ result, currency = 'INR' }) {
  const fmt = n => formatCurrency(n, currency);

  const handleDownload = async () => {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 20;
    let y = 20;

    const addText = (text, x, fontSize = 12, style = 'normal', color = [30, 30, 60]) => {
      pdf.setFontSize(fontSize);
      pdf.setFont('helvetica', style);
      pdf.setTextColor(...color);
      pdf.text(text, x, y);
    };

    const nextLine = (h = 8) => { y += h; };

    // Header
    pdf.setFillColor(108, 99, 255);
    pdf.rect(0, 0, pageWidth, 40, 'F');
    pdf.setFontSize(22);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(255, 255, 255);
    pdf.text('Smart EMI & Loan Planner Pro', margin, 18);
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Professional Loan Analysis Report', margin, 28);
    pdf.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - margin - 70, 28);
    y = 52;

    // Loan Details Section
    pdf.setFillColor(245, 247, 255);
    pdf.rect(margin, y - 5, pageWidth - 2 * margin, 8, 'F');
    addText('LOAN DETAILS', margin, 11, 'bold', [108, 99, 255]);
    nextLine(10);

    const details = [
      ['Loan Amount', fmt(result.principal)],
      ['Interest Rate', `${result.form?.interestRate || 'N/A'}% per annum`],
      ['Loan Tenure', `${result.form?.tenureMonths || 0} months`],
      ['Processing Fee', fmt(result.processingFeeAmount)],
    ];
    details.forEach(([label, value]) => {
      addText(label + ':', margin, 10, 'normal', [100, 100, 130]);
      addText(value, 80, 10, 'bold', [30, 30, 60]);
      nextLine(7);
    });

    nextLine(6);

    // EMI Summary
    pdf.setFillColor(245, 247, 255);
    pdf.rect(margin, y - 5, pageWidth - 2 * margin, 8, 'F');
    addText('EMI SUMMARY', margin, 11, 'bold', [108, 99, 255]);
    nextLine(10);

    const summary = [
      ['Monthly EMI', fmt(result.emi)],
      ['Total Principal', fmt(result.principal)],
      ['Total Interest', fmt(result.totalInterest)],
      ['Total Repayment', fmt(result.totalPayment)],
      ['Effective Loan Cost', fmt(result.effectiveCost)],
    ];
    summary.forEach(([label, value]) => {
      addText(label + ':', margin, 10, 'normal', [100, 100, 130]);
      addText(value, 80, 10, 'bold', [30, 30, 60]);
      nextLine(7);
    });

    nextLine(6);

    // Savings Analysis (Prepayment)
    if (result.interestSaved > 0) {
      pdf.setFillColor(240, 255, 247);
      pdf.rect(margin, y - 5, pageWidth - 2 * margin, 8, 'F');
      addText('PREPAYMENT SAVINGS', margin, 11, 'bold', [67, 233, 123]);
      nextLine(10);
      addText('Interest Saved:', margin, 10, 'normal', [100, 100, 130]);
      addText(fmt(result.interestSaved), 80, 10, 'bold', [67, 150, 80]);
      nextLine(7);
      addText('Time Saved:', margin, 10, 'normal', [100, 100, 130]);
      addText(`${result.timeSaved} months`, 80, 10, 'bold', [67, 150, 80]);
      nextLine(12);
    }

    // Amortization Table (first 12 months)
    pdf.setFillColor(245, 247, 255);
    pdf.rect(margin, y - 5, pageWidth - 2 * margin, 8, 'F');
    addText('AMORTIZATION SCHEDULE (First 12 Months)', margin, 11, 'bold', [108, 99, 255]);
    nextLine(12);

    const schedule = generateAmortization(result.principal, parseFloat(result.form?.interestRate || 0), result.form?.tenureMonths || 0);
    const headers = ['Month', 'EMI', 'Principal', 'Interest', 'Balance'];
    const colWidths = [20, 38, 38, 38, 38];
    const colX = [margin, margin + 20, margin + 58, margin + 96, margin + 134];

    // Table header
    pdf.setFillColor(108, 99, 255);
    pdf.rect(margin, y - 5, pageWidth - 2 * margin, 8, 'F');
    headers.forEach((h, i) => {
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(255, 255, 255);
      pdf.text(h, colX[i], y);
    });
    nextLine(8);

    schedule.slice(0, 12).forEach((row, idx) => {
      if (idx % 2 === 0) {
        pdf.setFillColor(248, 249, 255);
        pdf.rect(margin, y - 5, pageWidth - 2 * margin, 7, 'F');
      }
      const rowData = [row.month.toString(), fmt(row.emi), fmt(row.principal), fmt(row.interest), fmt(row.balance)];
      rowData.forEach((d, i) => {
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(50, 50, 80);
        pdf.text(d, colX[i], y);
      });
      nextLine(7);
      if (y > 265) { pdf.addPage(); y = 20; }
    });

    nextLine(10);

    // Footer
    pdf.setFillColor(108, 99, 255);
    pdf.rect(0, pageHeight - 20, pageWidth, 20, 'F');
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(255, 255, 255);
    pdf.text('Smart EMI & Loan Planner Pro | Rajveer Bagwan | bagwanrajveer@gmail.com', margin, pageHeight - 8);
    pdf.text('digitalheroesco.com', pageWidth - margin - 30, pageHeight - 8);

    pdf.save('loan-report.pdf');
  };

  return (
    <button onClick={handleDownload} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }} id="download-pdf-btn">
      📄 Download PDF Report
    </button>
  );
}
