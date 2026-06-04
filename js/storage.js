// js/storage.js
const STORAGE_KEY = 'dashboard_transactions';

const StorageService = {
    // Fetch records or default to an empty array
    getTransactions() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error("Error reading data from localStorage", error);
            return [];
        }
    },

    // Save transaction state array
    saveTransactions(transactions) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
        } catch (error) {
            console.error("Error writing data to localStorage", error);
        }
    }
};
