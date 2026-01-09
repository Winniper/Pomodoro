/**
 * Logger utility for debugging - provides colored, timestamped output
 */

type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

const colors = {
    DEBUG: '\x1b[36m', // Cyan
    INFO: '\x1b[32m',  // Green
    WARN: '\x1b[33m',  // Yellow
    ERROR: '\x1b[31m', // Red
    RESET: '\x1b[0m',  // Reset
    DIM: '\x1b[2m',    // Dim
    BOLD: '\x1b[1m',   // Bold
};

function formatTimestamp(): string {
    return new Date().toISOString();
}

function formatValue(value: unknown): string {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (typeof value === 'function') return '[Function]';
    if (value instanceof Date) return `Date(${value.toISOString()})`;
    if (typeof value === 'object') {
        try {
            return JSON.stringify(value, null, 2);
        } catch {
            return '[Circular Object]';
        }
    }
    return String(value);
}

function log(level: LogLevel, context: string, message: string, data?: unknown): void {
    const timestamp = formatTimestamp();
    const color = colors[level];

    console.log(
        `${colors.DIM}${timestamp}${colors.RESET} ${color}${colors.BOLD}[${level}]${colors.RESET} ${colors.BOLD}[${context}]${colors.RESET} ${message}`
    );

    if (data !== undefined) {
        console.log(`${colors.DIM}  └─ Data:${colors.RESET}`, formatValue(data));
    }
}

/**
 * Inspect an object's properties and their types - useful for debugging
 */
function inspectObject(context: string, label: string, obj: unknown): void {
    console.log(`${colors.DIM}${formatTimestamp()}${colors.RESET} ${colors.WARN}[INSPECT]${colors.RESET} ${colors.BOLD}[${context}]${colors.RESET} ${label}`);

    if (obj === null || obj === undefined) {
        console.log(`  └─ Value: ${obj}`);
        return;
    }

    if (typeof obj !== 'object') {
        console.log(`  └─ Type: ${typeof obj}, Value: ${obj}`);
        return;
    }

    const record = obj as Record<string, unknown>;
    for (const [key, value] of Object.entries(record)) {
        const type = value === null ? 'null' :
            value === undefined ? 'undefined' :
                value instanceof Date ? 'Date' :
                    Array.isArray(value) ? 'Array' :
                        typeof value;

        const isDate = value instanceof Date;
        const hasToISOString = value !== null && value !== undefined && typeof (value as { toISOString?: unknown }).toISOString === 'function';

        let valueStr: string;
        if (isDate) {
            valueStr = value.toISOString();
        } else if (typeof value === 'object' && value !== null) {
            valueStr = '[Object]';
        } else {
            valueStr = String(value);
        }

        const warning = (type === 'Date' || key.toLowerCase().includes('at') || key.toLowerCase().includes('date')) && !isDate
            ? ` ${colors.ERROR}⚠️ Expected Date but got ${type}!${colors.RESET}`
            : '';

        console.log(`  ├─ ${key}: ${colors.DIM}(${type})${colors.RESET} ${valueStr}${warning} ${hasToISOString ? '✓ has toISOString' : ''}`);
    }
}

export const logger = {
    debug: (context: string, message: string, data?: unknown) => log('DEBUG', context, message, data),
    info: (context: string, message: string, data?: unknown) => log('INFO', context, message, data),
    warn: (context: string, message: string, data?: unknown) => log('WARN', context, message, data),
    error: (context: string, message: string, data?: unknown) => log('ERROR', context, message, data),
    inspect: inspectObject,
};

export default logger;
