import { useTransactions } from '../context/TransactionContext';

export default function ServerStatusBanner() {
    const { connectionStatus, retrySync } = useTransactions();
    const { isOnline, isInMemory } = connectionStatus;

    if (isOnline) {
        return <div id="global-connection-banner" className="mb-[1.25rem]" style={{ display: 'none' }}></div>;
    }

    return (
        <div id="global-connection-banner" className="mb-[1.25rem]" style={{ display: 'block' }}>
            <div className="flex items-center justify-between gap-[0.85rem] py-[0.75rem] px-[1.15rem] rounded-[var(--radius-sm,8px)] text-[0.82rem] shadow-[0_2px_6px_rgba(0,0,0,0.04)] bg-[#fef2f2] border border-solid border-[rgba(239,68,68,0.28)] text-[#991b1b]">
                <div className="flex items-center gap-[0.75rem]">
                    <svg className="w-[20px] h-[20px] shrink-0 text-[#ef4444]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <div>
                        {isInMemory ? (
                            <>
                                <strong className="block text-[0.84rem] text-[#b91c1c] mb-[0.1rem]">Backend Connection Lost</strong>
                                <span className="text-[0.78rem] text-[#7f1d1d] leading-[1.3]">
                                    Unable to sync with Express server. Displaying previously loaded in-memory records. Any newly created transactions cannot be saved until the backend reconnects.
                                </span>
                            </>
                        ) : (
                            <>
                                <strong className="block text-[0.84rem] text-[#b91c1c] mb-[0.1rem]">Unable to Connect to Server</strong>
                                <span className="text-[0.78rem] text-[#7f1d1d] leading-[1.3]">
                                    KharchaSense backend on port 5000 is unreachable. Live MongoDB transactions, metrics, and anomaly insights cannot be loaded.
                                </span>
                            </>
                        )}
                    </div>
                </div>
                <button
                    type="button"
                    className="bg-[#ffffff] border border-solid border-[rgba(239,68,68,0.4)] text-[#b91c1c] py-[0.35rem] px-[0.75rem] text-[0.75rem] font-semibold rounded-[var(--radius-sm,6px)] cursor-pointer whitespace-nowrap [transition:all_var(--transition,0.2s_ease)] shrink-0 hover:bg-[#fee2e2] hover:border-[#ef4444]"
                    id="btn-banner-retry"
                    onClick={retrySync}
                >
                    Retry Connection
                </button>
            </div>
        </div>
    );
}
