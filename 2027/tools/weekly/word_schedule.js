const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, AlignmentType } = require('docx');
const rows = JSON.parse(fs.readFileSync(__dirname + '/word_schedule_rows.json', 'utf8'));
const W = [900, 2650, 3500, 2000]; const TOTAL = W.reduce((a, b) => a + b, 0);
const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: border, bottom: border, left: border, right: border };
const margins = { top: 60, bottom: 60, left: 100, right: 100 };
// 'ENV306 <a>; ENV506 <b>' in a row text -> <a> or <b> when the unit (2nd argument) is ENV306 or ENV506; both otherwise.
const UNIT = process.argv[3] || '';
function lvl(t) { return t.replace(/ENV306 ([^;()]+?); ENV506 ([^;()]+?)(?=\))/g, (m, a, b) => UNIT === 'ENV306' ? a : (UNIT === 'ENV506' ? b : m)); }
function para(text, opts = {}) {
  return new Paragraph({ spacing: { after: 0 }, alignment: opts.align, children: (Array.isArray(text) ? text : [text]).map(t =>
    typeof t === 'string' ? new TextRun({ text: lvl(t), font: 'Calibri', size: 22, bold: opts.bold, color: opts.color }) : t) });
}
function cell(children, i, shade) {
  return new TableCell({ width: { size: W[i], type: WidthType.DXA }, borders, margins,
    shading: shade ? { type: ShadingType.CLEAR, color: 'auto', fill: 'D9D9D9' } : undefined, children });
}
const head = new TableRow({ tableHeader: true, children: ['Weeks', 'Topic/Lecture', 'Tutorial/Laboratory/Other Learning Activities', 'Assessments Submission']
  .map((t, i) => cell([para(t, { bold: true })], i, true)) });
const body = rows.map(r => {
  if (r.break) return new TableRow({ children: [new TableCell({ columnSpan: 4, width: { size: TOTAL, type: WidthType.DXA }, borders, margins,
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'D9D9D9' }, children: [para(r.break, { bold: true, align: AlignmentType.CENTER })] })] });
  return new TableRow({ cantSplit: true, children: [
    cell([para(r.week), new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: r.date, font: 'Calibri', size: 22, bold: true, underline: {} })] })], 0),
    cell(r.lecture.map(t => para(t)), 1),
    cell(r.lab.map(t => para(t, { color: '595959' })), 2),
    cell(r.due.map(t => para(t)), 3)] });
});
const doc = new Document({ styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } },
    children: [
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: 'Learning Schedule: 2027', font: 'Calibri', size: 40, bold: true })] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: (process.argv[3] || 'ENV306/506') + ' Environmental Monitoring and Modelling · Semester 2, 2027 · Wednesdays 9:00 am – 1:00 pm Darwin time (lecture 9–10 am; laboratory 10 am – 1 pm)', font: 'Calibri', size: 22 })] }),
      new Table({ width: { size: TOTAL, type: WidthType.DXA }, columnWidths: W, rows: [head, ...body] }),
      new Paragraph({ spacing: { before: 160, after: 0 }, children: [new TextRun({ text: 'Dates follow the CDU Semester 2, 2027 calendar: teaching 19 July – 15 October; semester break 23–27 August; teaching runs in Weeks 1–11; Weeks 12 and 13 (13 and 20 October, 9:00 am – 1:30 pm) hold only the AT4 oral examinations. Week dates are the Wednesday class. Assessment weights (both units): AT1 10 %, AT2 20 %, AT3 20 %, AT4 50 %. Full details, with the rubrics, are in the assessment details in Learnline.', font: 'Calibri', size: 18, color: '595959' })] }),
    ] }] });
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('written'); });
