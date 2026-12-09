import { useEffect, useRef, useState } from 'react';
import { useDateRange } from '../context/DateRangeContext';

const PRESETS = [
    { key: 'all', label: 'All Time' },
    { key: 'this-month', label: 'This Month' },
    { key: 'last-30', label: 'Last 30 Days' },
    { key: 'last-90', label: 'Last 90 Days' },
    { key: 'this-year', label: 'This Year' },
];

export default function DateRangePicker() {
    const { dateRange, applyPreset, applyCustomRange, resetDateRange } = useDateRange();
    const [isOpen, setIsOpen] = useState(false);
    const [startInput, setStartInput] = useState('');
    const [endInput, setEndInput] = useState('');

    const wrapperRef = useRef(null);
    const triggerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };
        document.addEventListener('click', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('click', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const handleToggle = (e) => {
        e.stopPropagation();
        setIsOpen((prev) => !prev);
    };

    const handleTriggerKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen((prev) => !prev);
        }
    };

    const handlePresetClick = (e, presetKey) => {
        e.stopPropagation();
        applyPreset(presetKey);
        setIsOpen(false);
    };

    const handleApplyCustom = (e) => {
        e.stopPropagation();
        applyCustomRange(startInput, endInput);
        setIsOpen(false);
    };

    const handleReset = (e) => {
        e.stopPropagation();
        setStartInput('');
        setEndInput('');
        resetDateRange();
        setIsOpen(false);
    };

    return (
        <div className="navbar-date-picker-wrapper" ref={wrapperRef}>
            <div
                ref={triggerRef}
                className={`navbar-date-picker${isOpen ? ' navbar-date-picker--active' : ''}`}
                id="navbar-date-picker"
                tabIndex={0}
                role="button"
                aria-haspopup="true"
                aria-expanded={isOpen ? 'true' : 'false'}
                title="Click to filter by date range"
                onClick={handleToggle}
                onKeyDown={handleTriggerKeyDown}
            >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="date-icon">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span id="navbar-date-label">{dateRange.label || 'All Time'}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="chevron-icon">
                    <polyline points="6 9 12 15 18 9" />
                </svg>
            </div>

            {/* Date Picker Dropdown Menu */}
            <div
                className={`date-picker-dropdown${isOpen ? ' date-picker-dropdown--open' : ''}`}
                id="date-picker-dropdown"
                aria-hidden="false"
            >
                <div className="dp-header">
                    <span className="dp-title">Filter by Date</span>
                    <button type="button" className="dp-reset-btn" id="dp-reset-btn" onClick={handleReset}>
                        Reset
                    </button>
                </div>
                <div className="dp-presets">
                    {PRESETS.map((preset) => (
                        <button
                            key={preset.key}
                            type="button"
                            className={`dp-preset-btn${dateRange.type === preset.key ? ' dp-preset-btn--active' : ''}`}
                            data-range={preset.key}
                            onClick={(e) => handlePresetClick(e, preset.key)}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>
                <div className="dp-divider"></div>
                <div className="dp-custom">
                    <span className="dp-custom-label">Custom Range</span>
                    <div className="dp-inputs-row">
                        <div className="dp-input-group">
                            <label htmlFor="dp-start-date">From</label>
                            <input
                                type="date"
                                id="dp-start-date"
                                className="dp-input"
                                value={startInput}
                                onChange={(e) => setStartInput(e.target.value)}
                            />
                        </div>
                        <div className="dp-input-group">
                            <label htmlFor="dp-end-date">To</label>
                            <input
                                type="date"
                                id="dp-end-date"
                                className="dp-input"
                                value={endInput}
                                onChange={(e) => setEndInput(e.target.value)}
                            />
                        </div>
                    </div>
                    <button type="button" className="dp-apply-btn" id="dp-apply-btn" onClick={handleApplyCustom}>
                        Apply Custom Range
                    </button>
                </div>
            </div>
        </div>
    );
}
