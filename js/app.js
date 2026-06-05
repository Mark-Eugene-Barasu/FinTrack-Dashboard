// js/app.js
document.addEventListener('DOMContentLoaded', async () => {
    // Reveal animations (UI-only) -------------------------------------------
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    if (!prefersReducedMotion) {
        // Stagger reveal using intersection observer; falls back to immediate.
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15 });

            revealEls.forEach(el => io.observe(el));
        } else {
            revealEls.forEach(el => el.classList.add('revealed'));
        }
    } else {
        revealEls.forEach(el => el.classList.add('revealed'));

    }

    // UI Selectors
    const form = document.getElementById('transaction-form');
    const descInput = document.getElementById('desc');
    const amountInput = document.getElementById('amount');
    const typeInput = document.getElementById('type');
    const listElement = document.getElementById('transaction-list');
    const currencySelect = document.getElementById('currency-select');
    const themeToggle = document.getElementById('theme-toggle');

    // App Core State Memory Vector Variables
    let transactions = StorageService.getTransactions();
    let currentCurrency = 'USD';

    // ─── 1. EXTENDED THEME ENGINE ───
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.textContent = '☀️';
    }

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        themeToggle.textContent = isDark ? '☀️' : '🌙';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });

    // ─── 2. LIVE CURRENCY MANAGEMENT ───
    // Initialise background network api data fetch sequence
    await ApiService.fetchLatestRates();

    currencySelect.addEventListener('change', (e) => {
        currentCurrency = e.target.value;
        updateUI();
    });

    // Helper to streamline repetitive currency presentation formats
    function formatCurrency(amountInUSD) {
        const converted = ApiService.convertValue(amountInUSD, currentCurrency);
        const symbol = ApiService.getCurrencySymbol(currentCurrency);
        // Defensive: never show NaN/Infinity
        const safe = Number.isFinite(converted) ? converted : 0;
        return `${symbol}${safe.toFixed(2)}`;
    }


    function ensureChart() {
        const chartCanvas = document.getElementById('expenseChart');
        if (!chartCanvas) return;
        initOrUpdateChart(transactions);
    }

    // ─── 3. DYNAMIC METRIC & INTERACTION RUNTIMES ───

    function calculateMetrics() {
        let income = 0;
        let expense = 0;

        transactions.forEach(t => {
            const amt = parseFloat(t.amount);
            if (t.type === 'income') income += amt;
            if (t.type === 'expense') expense += amt;
        });

        const balance = income - expense;

        document.getElementById('total-balance').textContent = formatCurrency(balance);
        document.getElementById('total-income').textContent = formatCurrency(income);
        document.getElementById('total-expense').textContent = formatCurrency(expense);
    }

    function safeNormalizeToUSD(inputAmount, currency) {
        const amount = Number(inputAmount);
        if (!Number.isFinite(amount)) return 0;
        if (currency === 'USD') return amount;

        const rate = ApiService.ratesCache?.[currency];
        if (!rate || !Number.isFinite(rate) || rate === 0) return amount; // fallback: treat as USD
        return amount / rate;
    }


    function renderList() {
        listElement.innerHTML = '';

        transactions.forEach((t) => {
            const li = document.createElement('li');
            const prefix = t.type === 'income' ? '+' : '-';

            const main = document.createElement('div');
            main.className = 'tx-main';

            const desc = document.createElement('span');
            desc.className = 'tx-desc';
            desc.textContent = t.description;

            const meta = document.createElement('span');
            meta.className = 'tx-meta';

            const chip = document.createElement('span');
            chip.className = `tx-amount-chip ${t.type === 'income' ? 'tx-income' : 'tx-expense'}`;
            chip.textContent = `${prefix}${formatCurrency(t.amount)}`;

            if (t.type === 'expense') {
                const icon = document.createElement('img');
                icon.className = 'tx-category-icon';
                icon.alt = t.category ? `${t.category} icon` : 'category icon';

                const cat = (t.category || 'food').toLowerCase();
                const iconMap = {
                    food: 'food.svg',
                    rent: 'rent.svg',
                    entertainment: 'entertainment.svg'
                };
                icon.src = `assets/icons/${iconMap[cat] || 'food.svg'}`;

                meta.appendChild(icon);
            }

            meta.appendChild(chip);
            main.appendChild(desc);
            main.appendChild(meta);

            const btn = document.createElement('button');
            btn.className = 'delete-btn';
            btn.type = 'button';
            btn.setAttribute('data-id', String(t.id));
            btn.setAttribute('aria-label', 'Delete transaction');
            btn.textContent = '×';

            li.appendChild(main);
            li.appendChild(btn);
            listElement.appendChild(li);
        });
    }

    function updateUI() {
        calculateMetrics();
        renderList();
        ensureChart();
    }


    // Intercept transaction capture event form logs
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const inputAmount = parseFloat(amountInput.value);
        const categorySelect = document.getElementById('category');
        const selectedCategory = categorySelect ? categorySelect.value : 'food';

        const newTransaction = {
            id: Date.now(),
            description: descInput.value.trim(),
            amount: safeNormalizeToUSD(inputAmount, currentCurrency),
            type: typeInput.value,
            category: selectedCategory
        };

        transactions.push(newTransaction);
        StorageService.saveTransactions(transactions);
        updateUI();

        form.reset();
    });

    // ─── 5. GLOBAL DELEGATION DELETE ACTION EVENT ELEMENT INTERCEPTOR ───
    listElement.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const targetId = parseInt(e.target.getAttribute('data-id'));
            // Filter target selection elements out out dynamically
            transactions = transactions.filter(t => t.id !== targetId);
            StorageService.saveTransactions(transactions);
            updateUI();
        }
    });

    // Launch base state UI compile routines
    updateUI();
    // Export CSV button
    const exportBtn = document.getElementById('export-csv-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            try {
                ExportService.exportToCSV(transactions, currentCurrency, ApiService.ratesCache);
            } catch (err) {
                console.error('Export CSV failed:', err);
                alert('Export CSV failed. Check the console for details.');
            }
        });
    }

});



