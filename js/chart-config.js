// js/chart-config.js
let expenseChartInstance = null;

function initOrUpdateChart(transactions) {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    
    // Aggregation Logic: Filter expenses out and accumulate sums by types/description
    const totals = transactions.reduce((acc, current) => {
        if (current.type === 'expense') {
            acc.expense += parseFloat(current.amount);
        } else {
            acc.income += parseFloat(current.amount);
        }
        return acc;
    }, { income: 0, expense: 0 });

    const chartData = [totals.income, totals.expense];

    // If instance context exists, wipe/destroy it cleanly to prevent visual layering glitch
    if (expenseChartInstance) {
        expenseChartInstance.destroy();
    }

    // Instantiation
    expenseChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Income', 'Expenses'],
            datasets: [{
                data: chartData,
                backgroundColor: ['#10b981', '#ef4444'],
                borderWidth: 2,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}
