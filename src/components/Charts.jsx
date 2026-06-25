import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
} from 'chart.js';
import { Pie, Line, Bar, Doughnut } from 'react-chartjs-2';
import { generateAmortization } from '../utils/calculations';
import { useApp } from '../context/AppContext';

ChartJS.register(
  ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler
);

const CHART_COLORS = {
  purple: '#6c63ff',
  pink: '#ff6584',
  green: '#43e97b',
  orange: '#f7971e',
  cyan: '#00d2ff',
  yellow: '#ffd200',
};

const baseChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: '#9fa8da', padding: 20, font: { size: 13 } }
    },
    tooltip: {
      backgroundColor: 'rgba(22, 33, 62, 0.95)',
      borderColor: '#2d3561',
      borderWidth: 1,
      padding: 12,
      titleColor: '#e8eaf6',
      bodyColor: '#9fa8da',
    }
  },
};

export default function Charts({ result }) {
  const { currency, theme } = useApp();
  const textColor = theme === 'light' ? '#3d4a8c' : '#9fa8da';
  const gridColor = theme === 'light' ? 'rgba(108,99,255,0.1)' : 'rgba(255,255,255,0.05)';

  const schedule = useMemo(() =>
    generateAmortization(
      result.principal,
      parseFloat(result.form?.interestRate || 0),
      result.form?.tenureMonths || 0,
      parseFloat(result.form?.extraPayment || 0)
    ), [result]);

  // Pie: Principal vs Interest
  const pieData = {
    labels: ['Principal', 'Total Interest', 'Processing Fee'],
    datasets: [{
      data: [result.principal, result.totalInterest, result.processingFeeAmount],
      backgroundColor: [CHART_COLORS.green + 'cc', CHART_COLORS.pink + 'cc', CHART_COLORS.orange + 'cc'],
      borderColor: [CHART_COLORS.green, CHART_COLORS.pink, CHART_COLORS.orange],
      borderWidth: 2,
    }]
  };

  // Line: Outstanding Balance
  const lineLabels = schedule.filter((_, i) => i % Math.ceil(schedule.length / 24) === 0 || i === schedule.length - 1)
    .map(r => `M${r.month}`);
  const lineBalances = schedule.filter((_, i) => i % Math.ceil(schedule.length / 24) === 0 || i === schedule.length - 1)
    .map(r => r.balance);

  const lineData = {
    labels: lineLabels,
    datasets: [{
      label: 'Outstanding Balance',
      data: lineBalances,
      borderColor: CHART_COLORS.purple,
      backgroundColor: CHART_COLORS.purple + '20',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: CHART_COLORS.purple,
    }]
  };

  // Bar: Year-wise Interest Paid
  const yearlyInterest = {};
  schedule.forEach(r => {
    const yr = Math.ceil(r.month / 12);
    yearlyInterest[yr] = (yearlyInterest[yr] || 0) + r.interest;
  });

  const barData = {
    labels: Object.keys(yearlyInterest).map(y => `Year ${y}`),
    datasets: [{
      label: 'Interest Paid',
      data: Object.values(yearlyInterest),
      backgroundColor: Object.keys(yearlyInterest).map((_, i) =>
        `hsl(${250 + i * 15}, 70%, 65%)`
      ),
      borderRadius: 8,
      borderSkipped: false,
    }]
  };

  // Doughnut: Loan Cost Breakdown
  const doughnutData = {
    labels: ['Principal', 'Interest', 'Processing Fee'],
    datasets: [{
      data: [result.principal, result.totalInterest, result.processingFeeAmount || 1],
      backgroundColor: [CHART_COLORS.cyan + 'bb', CHART_COLORS.purple + 'bb', CHART_COLORS.yellow + 'bb'],
      borderColor: [CHART_COLORS.cyan, CHART_COLORS.purple, CHART_COLORS.yellow],
      borderWidth: 2,
      hoverOffset: 12,
    }]
  };

  const axisOptions = {
    scales: {
      x: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } },
      y: {
        ticks: {
          color: textColor, font: { size: 11 },
          callback: v => currency === 'INR' ? `₹${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}k`
        },
        grid: { color: gridColor }
      }
    }
  };

  const ChartCard = ({ title, children }) => (
    <div className="glass-card" style={{ padding: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)' }}>
        {title}
      </div>
      <div className="chart-container">
        {children}
      </div>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
      <ChartCard title="🥧 Principal vs Interest">
        <Pie data={pieData} options={{ ...baseChartOptions }} />
      </ChartCard>

      <ChartCard title="📉 Outstanding Balance Over Time">
        <Line data={lineData} options={{ ...baseChartOptions, ...axisOptions }} />
      </ChartCard>

      <ChartCard title="📊 Year-wise Interest Paid">
        <Bar data={barData} options={{ ...baseChartOptions, ...axisOptions }} />
      </ChartCard>

      <ChartCard title="🍩 Loan Cost Breakdown">
        <Doughnut data={doughnutData} options={{
          ...baseChartOptions,
          cutout: '65%',
          plugins: {
            ...baseChartOptions.plugins,
            legend: { position: 'bottom', labels: { color: textColor, padding: 16, font: { size: 12 } } }
          }
        }} />
      </ChartCard>
    </div>
  );
}
