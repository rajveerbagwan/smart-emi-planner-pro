// EMI Calculation Engine
export const calculateEMI = (principal, rate, tenureMonths) => {
  if (!principal || !rate || !tenureMonths) return 0;
  const monthlyRate = rate / 12 / 100;
  if (monthlyRate === 0) return principal / tenureMonths;
  return (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1);
};

export const calculateLoanSummary = (principal, rate, tenureMonths, processingFee = 0, extraPayment = 0) => {
  const emi = calculateEMI(principal, rate, tenureMonths);
  const totalPayment = emi * tenureMonths;
  const totalInterest = totalPayment - principal;
  const processingFeeAmount = (principal * processingFee) / 100;
  const effectiveCost = totalPayment + processingFeeAmount;

  // Prepayment calculation
  let prepayMonths = tenureMonths;
  let prepayInterest = totalInterest;
  if (extraPayment > 0) {
    let balance = principal;
    const monthlyRate = rate / 12 / 100;
    let months = 0;
    let totalInt = 0;
    while (balance > 0 && months < tenureMonths * 2) {
      const interestThisMonth = balance * monthlyRate;
      const principalThisMonth = emi - interestThisMonth + extraPayment;
      totalInt += interestThisMonth;
      balance -= principalThisMonth;
      months++;
      if (balance <= 0) break;
    }
    prepayMonths = months;
    prepayInterest = totalInt;
  }

  return {
    emi: Math.round(emi),
    totalInterest: Math.round(totalInterest),
    totalPayment: Math.round(totalPayment),
    principal,
    processingFeeAmount: Math.round(processingFeeAmount),
    effectiveCost: Math.round(effectiveCost),
    prepayMonths,
    prepayInterest: Math.round(prepayInterest),
    interestSaved: Math.round(totalInterest - prepayInterest),
    timeSaved: tenureMonths - prepayMonths,
  };
};

export const generateAmortization = (principal, rate, tenureMonths, extraPayment = 0) => {
  const monthlyRate = rate / 12 / 100;
  const emi = calculateEMI(principal, rate, tenureMonths);
  const schedule = [];
  let balance = principal;

  for (let month = 1; month <= tenureMonths; month++) {
    if (balance <= 0) break;
    const interestComponent = balance * monthlyRate;
    let principalComponent = emi - interestComponent + extraPayment;
    if (principalComponent > balance) principalComponent = balance;
    balance -= principalComponent;
    if (balance < 0) balance = 0;

    schedule.push({
      month,
      emi: Math.round(emi + extraPayment),
      principal: Math.round(principalComponent),
      interest: Math.round(interestComponent),
      balance: Math.round(balance),
    });
    if (balance === 0) break;
  }
  return schedule;
};

export const checkAffordability = (salary, existingEMI, expenses, loanAmount, rate, tenure) => {
  const disposable = salary - existingEMI - expenses;
  const maxEMI = disposable * 0.5;
  const emi = calculateEMI(loanAmount, rate, tenure * 12);
  const emiCapacity = maxEMI;
  const recommendedAmount = Math.round(
    (maxEMI * (Math.pow(1 + rate / 12 / 100, tenure * 12) - 1)) /
    ((rate / 12 / 100) * Math.pow(1 + rate / 12 / 100, tenure * 12))
  );

  let riskLevel = 'safe';
  const ratio = emi / disposable;
  if (ratio > 0.6) riskLevel = 'risky';
  else if (ratio > 0.4) riskLevel = 'moderate';

  return { emi: Math.round(emi), emiCapacity: Math.round(emiCapacity), recommendedAmount, riskLevel, ratio };
};

export const estimateEligibility = (salary, age, existingLoans, employmentType) => {
  let multiplier = 60;
  if (employmentType === 'salaried') multiplier = 60;
  else if (employmentType === 'self-employed') multiplier = 50;
  else if (employmentType === 'business') multiplier = 70;
  else multiplier = 40;

  if (age < 25) multiplier -= 10;
  else if (age > 55) multiplier -= 15;

  const existingDeduction = existingLoans * 12;
  const netSalary = salary - existingDeduction;
  const eligibleAmount = Math.max(0, netSalary * multiplier);
  const minEMI = Math.round(eligibleAmount / 240);
  const maxEMI = Math.round(eligibleAmount / 120);

  return { eligibleAmount: Math.round(eligibleAmount), minEMI, maxEMI };
};

export const formatCurrency = (amount, currency = 'INR') => {
  const symbols = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };
  const locales = { INR: 'en-IN', USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB' };
  const symbol = symbols[currency] || '₹';
  const locale = locales[currency] || 'en-IN';
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN').format(num);
};

export const exportToCSV = (data, filename = 'amortization.csv') => {
  const headers = ['Month', 'EMI', 'Principal', 'Interest', 'Balance'];
  const rows = data.map(row => [row.month, row.emi, row.principal, row.interest, row.balance]);
  const csvContent = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
