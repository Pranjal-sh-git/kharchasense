import { useRef } from 'react';
import { parseCSV, SAMPLE_CSV_CONTENT } from '../utils/csv';
import { useTransactions } from '../context/TransactionContext';
import { useToast } from '../context/ToastContext';

export default function CsvImportActions() {
    const fileInputRef = useRef(null);
    const { importTransactions, markOffline } = useTransactions();
    const { showToast } = useToast();

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            const csvText = event.target.result;
            if (fileInputRef.current) fileInputRef.current.value = '';

            if (!csvText || !csvText.trim()) {
                showToast('The selected CSV file is empty.', 'error', 4000);
                return;
            }

            try {
                const result = parseCSV(csvText);

                if (!result.transactions || result.transactions.length === 0) {
                    const errMsg =
                        result.skipped.length > 0
                            ? `No valid transactions found (${result.skipped.length} invalid rows skipped). Please check headers: title, amount, category, date.`
                            : 'No valid transactions found in file. Please ensure standard CSV format.';
                    showToast(errMsg, 'error', 4000);
                    return;
                }

                const importResult = await importTransactions(result.transactions, true);

                const importedCount =
                    typeof importResult?.importedCount === 'number'
                        ? importResult.importedCount
                        : Array.isArray(importResult)
                            ? importResult.length
                            : 0;
                const duplicatesSkipped = Number(importResult?.duplicatesSkipped || 0);
                const skippedCount = result.skipped.length;

                if (importedCount === 0 && duplicatesSkipped > 0) {
                    const skippedNotes = [`${duplicatesSkipped} duplicate${duplicatesSkipped > 1 ? 's' : ''} skipped`];
                    if (skippedCount > 0) {
                        skippedNotes.push(`${skippedCount} invalid row${skippedCount > 1 ? 's' : ''} skipped`);
                    }
                    showToast(`0 transactions imported (${skippedNotes.join(', ')}).`, 'info', 4000);
                    return;
                }

                let successMsg = `Successfully imported ${importedCount} transaction${importedCount === 1 ? '' : 's'}!`;
                const skippedNotes = [];
                if (duplicatesSkipped > 0) {
                    skippedNotes.push(`${duplicatesSkipped} duplicate${duplicatesSkipped > 1 ? 's' : ''} skipped`);
                }
                if (skippedCount > 0) {
                    skippedNotes.push(`${skippedCount} invalid row${skippedCount > 1 ? 's' : ''} skipped`);
                }
                if (skippedNotes.length > 0) {
                    successMsg += ` (${skippedNotes.join(', ')})`;
                }
                showToast(successMsg, 'success', 4000);
            } catch (err) {
                console.error('CSV Import Error:', err);
                const isConnError =
                    err.message &&
                    (err.message.includes('Unable to connect') ||
                        err.message.includes('Failed to fetch') ||
                        err.message.includes('NetworkError'));
                if (isConnError) {
                    markOffline('Connection lost');
                }
                showToast(`Import failed: ${err.message || 'Unknown error'}`, 'error', 4000);
            }
        };

        reader.onerror = () => {
            showToast('Failed to read the selected file. Please try again.', 'error', 4000);
            if (fileInputRef.current) fileInputRef.current.value = '';
        };

        reader.readAsText(file);
    };

    const handleDownloadSample = () => {
        const blob = new Blob([SAMPLE_CSV_CONTENT], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sample_transactions_template.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Sample CSV template downloaded!', 'info', 4000);
    };

    return (
        <div className="card-header-actions">
            <input
                ref={fileInputRef}
                type="file"
                id="csv-file-input"
                accept=".csv,text/csv"
                style={{ display: 'none' }}
                onChange={handleFileChange}
            />

            <button
                type="button"
                className="btn-card-action btn-card-action--primary"
                id="btn-import-csv"
                title="Upload and bulk-import transactions from a CSV file"
                onClick={() => fileInputRef.current?.click()}
            >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span>Import CSV</span>
            </button>

            <button
                type="button"
                className="btn-card-action btn-card-action--ghost"
                id="btn-sample-csv"
                title="Download sample CSV format template"
                onClick={handleDownloadSample}
            >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Sample Template</span>
            </button>
        </div>
    );
}
