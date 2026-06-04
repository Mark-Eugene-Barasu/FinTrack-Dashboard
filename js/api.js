// js/api.js
const ApiService = {
    // Holds exchange rates cache memory relative to USD
    ratesCache: { USD: 1 },

    async fetchLatestRates() {
        try {
            // Free Frankfurter ECB feed
            const response = await fetch('https://frankfurter.dev');
            if (!response.ok) throw new Error('Network data stream failed');

            const data = await response.json();

            // Frankfurter returns shape: { rates: { EUR: number, ... } }
            // Keep USD as 1.
            this.ratesCache = { USD: 1, ...(data?.rates || {}) };
            return true;
        } catch (error) {
            console.error('Failed to fetch rates, working with USD fallback metrics:', error);
            // Keep existing cache (at least USD:1)
            this.ratesCache = this.ratesCache?.USD ? this.ratesCache : { USD: 1 };
            return false;
        }
    },

    // Convert a USD amount to targetCurrency
    convertValue(amountInUSD, targetCurrency) {
        const rate = this.ratesCache[targetCurrency];
        if (!rate) return amountInUSD;
        return amountInUSD * rate;
    },

    getCurrencySymbol(currency) {
        const symbols = { USD: '$', EUR: '€', GBP: '£', ZAR: 'R' };
        return symbols[currency] || '$';
    }
};

