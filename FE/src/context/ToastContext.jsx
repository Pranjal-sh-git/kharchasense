import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toast, setToast] = useState({
        visible: false,
        message: '',
        type: 'info',
    });
    const timerRef = useRef(null);

    const showToast = useCallback((message, type = 'success', duration = 3500) => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        setToast({ visible: true, message, type });
        timerRef.current = setTimeout(() => {
            setToast((prev) => ({ ...prev, visible: false }));
            timerRef.current = null;
        }, duration);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div
                id="app-notification-toast"
                className={`csv-toast csv-toast--${toast.type}${toast.visible ? ' csv-toast--visible' : ''}`}
            >
                <span className="csv-toast-icon">
                    {toast.type === 'success' ? '✓' : toast.type === 'error' ? '⚠️' : 'ℹ️'}
                </span>
                <span className="csv-toast-text">{toast.message}</span>
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used inside ToastProvider');
    return ctx;
}
