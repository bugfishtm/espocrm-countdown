/**
 * Pure helpers for the Countdown extension: date-time parsing, splitting a
 * remaining time into its units and normalisation of raw API records.
 * No DOM, no framework.
 */
define('countdown:countdown-util', [], function () {

    const MS_PER_SECOND = 1000;

    const SECONDS_PER_MINUTE = 60;
    const SECONDS_PER_HOUR = 3600;
    const SECONDS_PER_DAY = 86400;

    function pad2(value) {
        return (value < 10 ? '0' : '') + value;
    }

    /**
     * Parses an Espo date-time string (YYYY-MM-DD HH:mm:ss, always UTC) into a
     * Date. Deliberately not `new Date(string)`: the space-separated form is
     * not ISO 8601, so browsers disagree about it and none reads it as UTC.
     */
    function parseDateTime(value) {
        if (!value || typeof value !== 'string') {
            return null;
        }

        const match = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);

        if (!match) {
            return null;
        }

        const time = Date.UTC(
            Number(match[1]),
            Number(match[2]) - 1,
            Number(match[3]),
            Number(match[4]),
            Number(match[5]),
            Number(match[6] || 0)
        );

        return isNaN(time) ? null : new Date(time);
    }

    /**
     * Whole seconds left until `target`, rounded up, so a counter reads zero
     * exactly at the target moment instead of one second early.
     */
    function secondsUntil(target, now) {
        return Math.ceil((target.getTime() - now) / MS_PER_SECOND);
    }

    /** Splits a number of seconds into days, hours, minutes and seconds. */
    function splitSeconds(total) {
        const value = Math.max(0, Math.floor(total) || 0);

        return {
            days: Math.floor(value / SECONDS_PER_DAY),
            hours: Math.floor((value % SECONDS_PER_DAY) / SECONDS_PER_HOUR),
            minutes: Math.floor((value % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE),
            seconds: value % SECONDS_PER_MINUTE,
        };
    }

    /**
     * Share of the waiting time already behind us, from the moment the counter
     * was created to its target, in [0, 1].
     */
    function progress(entry, now) {
        const end = entry.target.getTime();

        if (now >= end) {
            return 1;
        }

        if (!entry.createdAt) {
            return 0;
        }

        const start = entry.createdAt.getTime();

        // Only possible when the device clock lags behind the server.
        if (start >= end || now <= start) {
            return 0;
        }

        return Math.min((now - start) / (end - start), 1);
    }

    function normalizeEntry(raw) {
        return {
            id: raw.id,
            name: raw.name || '',
            target: parseDateTime(raw.dateTarget),
            createdAt: parseDateTime(raw.createdAt),
            description: raw.description || '',
        };
    }

    return {
        SECONDS_PER_DAY: SECONDS_PER_DAY,
        pad2: pad2,
        parseDateTime: parseDateTime,
        secondsUntil: secondsUntil,
        splitSeconds: splitSeconds,
        progress: progress,
        normalizeEntry: normalizeEntry,
    };
});
