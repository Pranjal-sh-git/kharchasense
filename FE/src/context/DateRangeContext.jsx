import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { calculatePresetRange, formatDisplayDate } from '../utils/dateRange';

const DateRangeContext = createContext(null);

export function DateRangeProvider({ children }) {
    const [dateRange, setDateRange] = useState({
        type: 'all',
        startDate: null,
        endDate: null,
        label: 'All Time',
    });

    const applyPreset = useCallback((presetType) => {
        setDateRange(calculatePresetRange(presetType));
    }, []);

    const applyCustomRange = useCallback((startVal, endVal) => {
        if (!startVal && !endVal) {
            setDateRange(calculatePresetRange('all'));
            return;
        }

        let label = 'Custom Range';
        if (startVal && endVal) {
            label = `${formatDisplayDate(startVal)} - ${formatDisplayDate(endVal)}`;
        } else if (startVal) {
            label = `From ${formatDisplayDate(startVal)}`;
        } else if (endVal) {
            label = `Until ${formatDisplayDate(endVal)}`;
        }

        setDateRange({
            type: 'custom',
            startDate: startVal || null,
            endDate: endVal || null,
            label,
        });
    }, []);

    const resetDateRange = useCallback(() => {
        setDateRange(calculatePresetRange('all'));
    }, []);

    const value = useMemo(
        () => ({
            dateRange,
            setDateRange,
            applyPreset,
            applyCustomRange,
            resetDateRange,
        }),
        [dateRange, applyPreset, applyCustomRange, resetDateRange]
    );

    return <DateRangeContext.Provider value={value}>{children}</DateRangeContext.Provider>;
}

export function useDateRange() {
    const ctx = useContext(DateRangeContext);
    if (!ctx) throw new Error('useDateRange must be used inside DateRangeProvider');
    return ctx;
}
