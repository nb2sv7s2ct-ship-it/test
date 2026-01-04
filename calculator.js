let chart = null;

function formatCurrency(amount) {
    return new Intl.NumberFormat('no-NO', {
        style: 'currency',
        currency: 'NOK',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

function formatPercent(value) {
    return value.toFixed(2) + '%';
}

function calculateInvestment() {
    const initialAmount = parseFloat(document.getElementById('initialAmount').value) || 0;
    const monthlyContribution = parseFloat(document.getElementById('monthlyContribution').value) || 0;
    const years = parseInt(document.getElementById('years').value) || 0;
    const annualReturnRate = parseFloat(document.getElementById('returnRate').value) / 100 || 0;
    const dividendYield = parseFloat(document.getElementById('dividendYield').value) / 100 || 0;

    const months = years * 12;
    const monthlyReturnRate = annualReturnRate / 12;
    const monthlyDividendRate = dividendYield / 12;

    // Scenario 1: Med reinvestering av utbytter
    const totalReturnRate1 = annualReturnRate + dividendYield;
    const monthlyTotalRate1 = totalReturnRate1 / 12;

    let portfolio1 = initialAmount;
    let totalInvested1 = initialAmount;
    const values1 = [portfolio1];

    for (let month = 1; month <= months; month++) {
        portfolio1 = portfolio1 * (1 + monthlyTotalRate1) + monthlyContribution;
        totalInvested1 += monthlyContribution;
        if (month % 12 === 0) {
            values1.push(portfolio1);
        }
    }

    // Scenario 2: Uten reinvestering av utbytter
    let portfolio2 = initialAmount;
    let totalInvested2 = initialAmount;
    let totalDividendsPaid = 0;
    const values2 = [portfolio2];
    const dividends2 = [0];

    for (let month = 1; month <= months; month++) {
        const dividendPayment = portfolio2 * monthlyDividendRate;
        totalDividendsPaid += dividendPayment;

        portfolio2 = portfolio2 * (1 + monthlyReturnRate) + monthlyContribution;
        totalInvested2 += monthlyContribution;

        if (month % 12 === 0) {
            values2.push(portfolio2);
            dividends2.push(totalDividendsPaid);
        }
    }

    const totalValue2 = portfolio2 + totalDividendsPaid;

    return {
        scenario1: {
            totalInvested: totalInvested1,
            finalValue: portfolio1,
            totalReturn: portfolio1 - totalInvested1,
            returnPercent: ((portfolio1 - totalInvested1) / totalInvested1) * 100,
            values: values1
        },
        scenario2: {
            totalInvested: totalInvested2,
            finalValue: portfolio2,
            totalDividends: totalDividendsPaid,
            totalValue: totalValue2,
            totalReturn: totalValue2 - totalInvested2,
            returnPercent: ((totalValue2 - totalInvested2) / totalInvested2) * 100,
            values: values2,
            dividends: dividends2
        },
        years: years
    };
}

function updateResults(results) {
    // Scenario 1: Med reinvestering
    document.getElementById('totalInvested1').textContent = formatCurrency(results.scenario1.totalInvested);
    document.getElementById('finalValue1').textContent = formatCurrency(results.scenario1.finalValue);
    document.getElementById('totalReturn1').textContent = formatCurrency(results.scenario1.totalReturn);
    document.getElementById('returnPercent1').textContent = formatPercent(results.scenario1.returnPercent);

    // Scenario 2: Uten reinvestering
    document.getElementById('totalInvested2').textContent = formatCurrency(results.scenario2.totalInvested);
    document.getElementById('finalValue2').textContent = formatCurrency(results.scenario2.finalValue);
    document.getElementById('totalDividends').textContent = formatCurrency(results.scenario2.totalDividends);
    document.getElementById('totalValue2').textContent = formatCurrency(results.scenario2.totalValue);
    document.getElementById('returnPercent2').textContent = formatPercent(results.scenario2.returnPercent);

    // Sammenligning
    const difference = results.scenario1.finalValue - results.scenario2.totalValue;
    document.getElementById('difference').textContent = formatCurrency(Math.abs(difference));

    const advantagePercent = (difference / results.scenario2.totalValue) * 100;
    document.getElementById('advantage').textContent =
        (difference >= 0 ? '+' : '') + formatPercent(advantagePercent);
}

function updateChart(results) {
    const ctx = document.getElementById('investmentChart').getContext('2d');

    const labels = Array.from({length: results.years + 1}, (_, i) => `År ${i}`);

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Med reinvestering av utbytter',
                    data: results.scenario1.values,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Investering uten reinvestering',
                    data: results.scenario2.values,
                    borderColor: '#764ba2',
                    backgroundColor: 'rgba(118, 75, 162, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Akkumulerte utbytter',
                    data: results.scenario2.dividends,
                    borderColor: '#fcb69f',
                    backgroundColor: 'rgba(252, 182, 159, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    borderDash: [5, 5],
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: {
                            size: 12
                        },
                        padding: 15
                    }
                },
                title: {
                    display: true,
                    text: 'Investeringsutvikling over tid',
                    font: {
                        size: 16,
                        weight: 'bold'
                    },
                    padding: 20
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            }
        }
    });
}

function calculate() {
    const results = calculateInvestment();
    updateResults(results);
    updateChart(results);
}

// Beregn automatisk ved lasting
window.addEventListener('load', () => {
    calculate();
});

// Oppdater ved endring av input
document.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', () => {
        calculate();
    });
});
