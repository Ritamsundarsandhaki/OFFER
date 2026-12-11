const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Set Pug as the template engine
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Middleware for parsing form/JSON data and serving static assets
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));

// Helper to compute stipend breakdown automatically from monthly stipend
function buildOfferData(input = {}) {
  const name = (input.name || 'Mr. Rishi Bisen').trim();
  const cleanName = name.replace(/^(Mr\.|Ms\.|Mrs\.)\s*/i, '');
  const address = (input.address || 'Sector A Sonagiri, Bhopal, Madhya Pradesh').trim();
  const phone = (input.phone || '+91 9302683269').trim();
  const role = (input.role || 'Software Engineering Intern').trim();
  const workMode = (input.workMode || 'Remote + Hybrid (Bhopal)').trim();

  // Timeline details
  const durationMonths = parseInt(input.durationMonths, 10) || 4;
  const startDate = (input.startDate || '01 November 2026').trim();
  const endDate = (input.endDate || '30 January 2027').trim();
  const issueDate = (input.issueDate || '09/12/2026').trim();
  const refNo = (input.refNo || 'CW/INT/2026/SEI-009').trim();

  // Stipend calculations
  const monthlyStipend = parseFloat(input.monthlyStipend) || 2000;
  const totalStipend = monthlyStipend * durationMonths;

  // Proportional Annexure breakdown (50%, 20%, 12.5%, 10%, 7.5%)
  const basic = Math.round(monthlyStipend * 0.50);
  const learning = Math.round(monthlyStipend * 0.20);
  const performance = Math.round(monthlyStipend * 0.125);
  const internet = Math.round(monthlyStipend * 0.10);
  const resource = monthlyStipend - (basic + learning + performance + internet);

  // Build month-by-month timeline rows
  const milestones = [
    'Initial Training & Real-world Project Contribution',
    'Project Development & Technical Contribution',
    'Advanced Engineering Work & Feature Development',
    'Final Project Contribution & Internship Completion'
  ];

  const timelineRows = Array.from({ length: durationMonths }, (_, idx) => ({
    label: `Month ${idx + 1}`,
    stipend: monthlyStipend.toLocaleString('en-IN'),
    milestone: milestones[idx] || 'Project Execution & Technical Contribution'
  }));

  return {
    name,
    cleanName,
    address,
    phone,
    role,
    workMode,
    durationMonths,
    startDate,
    endDate,
    issueDate,
    refNo,
    monthlyStipendFormatted: monthlyStipend.toLocaleString('en-IN'),
    totalStipendFormatted: totalStipend.toLocaleString('en-IN'),
    timelineRows,
    annexure: [
      { component: 'Basic Stipend', monthly: basic, total: basic * durationMonths },
      { component: 'Learning Allowance', monthly: learning, total: learning * durationMonths },
      { component: 'Performance Support Allowance', monthly: performance, total: performance * durationMonths },
      { component: 'Communication / Internet Allowance', monthly: internet, total: internet * durationMonths },
      { component: 'Technical Resource Allowance', monthly: resource, total: resource * durationMonths }
    ]
  };
}

// 1. Form page to enter Name, Timeline, and Stipend
app.get('/', (req, res) => {
  res.render('form');
});

// 2. Render Offer Letter via GET query params
// Example: /offer?name=Rishi%20Bisen&durationMonths=3&startDate=01%20November%202026&endDate=30%20January%202027&monthlyStipend=2000
app.get('/offer', (req, res) => {
  const data = buildOfferData(req.query);
  res.render('offer-letter', data);
});

// 3. Render Offer Letter via POST form submission
app.post('/offer', (req, res) => {
  const data = buildOfferData(req.body);
  res.render('offer-letter', data);
});

app.listen(PORT, () => {
  console.log(`CloudWent Offer Server running at http://localhost:${PORT}`);
});