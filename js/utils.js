// js/utils.js
const ExportService = {
    exportToCSV(transactions, currentCurrency, ratesCache) {
        if (transactions.length === 0) {
            alert("No transactions available to export.");
            return;
        }

        // Define CSV Headers
        const headers = [
            "ID",
            "Description",
            "Type",
            "Amount (USD)",
            `Amount (${currentCurrency})`
        ].join(",");

        // Map data rows
        const rows = transactions.map(t => {
            const currentRate = ratesCache[currentCurrency] || 1;
            const convertedAmount = (t.amount * currentRate).toFixed(2);

            return [
                t.id,
                `"${t.description.replace(/"/g, '""')}"`, // Escape quotes
                t.type,
                t.amount.toFixed(2),
                convertedAmount
            ].join(",");
        });

        const csvContent = [headers, ...rows].join("\n");

        // Blob-based download (more reliable than data: URI)
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `fintrack_statement_${Date.now()}.csv`);
        link.style.display = "none";
        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
};

