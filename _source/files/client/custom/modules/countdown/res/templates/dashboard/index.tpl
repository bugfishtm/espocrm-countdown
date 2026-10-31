<style>
/*
 * Scoped to .countdown-dash. Colours are derived from currentColor and
 * translucent greys, so the page follows every Espo theme, light or dark.
 * Each card carries its tone in --cd-accent, which the view updates as the
 * target comes closer.
 */
.countdown-dash {
    padding-bottom: 24px;
}

.countdown-dash .cd-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 18px;
}

.countdown-dash .cd-head-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 19px;
    font-weight: 600;
    margin: 0;
}

.countdown-dash .cd-head-title .cd-head-icon {
    opacity: .45;
}

.countdown-dash .cd-head-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

/* Sections */

.countdown-dash .cd-section {
    margin-bottom: 26px;
}

.countdown-dash .cd-section-title {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: .08em;
    opacity: .55;
    margin: 0 0 10px 2px;
}

.countdown-dash .cd-count {
    margin-left: 8px;
    padding: 1px 7px;
    border-radius: 9px;
    background: rgba(128, 128, 128, .2);
    letter-spacing: 0;
}

.countdown-dash .cd-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
    gap: 16px;
}

/* Cards */

.countdown-dash .cd-card {
    --cd-accent: #4e9ad1;
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    border: 1px solid rgba(128, 128, 128, .24);
    border-top: 3px solid var(--cd-accent);
    border-radius: 8px;
    background: rgba(128, 128, 128, .04);
    padding: 14px 16px 16px 16px;
    transition: border-color .4s ease;
    animation: cdFadeIn .35s ease-out both;
}

.countdown-dash .cd-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 14px;
}

.countdown-dash .cd-card-titles {
    flex: 1 1 auto;
    min-width: 0;
}

.countdown-dash .cd-next {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: .08em;
    color: var(--cd-accent);
    margin-bottom: 3px;
}

.countdown-dash .cd-name {
    display: block;
    font-size: 15px;
    font-weight: 600;
    color: inherit;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.countdown-dash .cd-when {
    font-size: 12px;
    opacity: .55;
    margin-top: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.countdown-dash .cd-ago:not(:empty)::before {
    content: "\00b7";
    margin: 0 6px;
}

.countdown-dash .cd-card-side {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: 0 0 auto;
    margin: -4px -6px 0 0;
}

.countdown-dash .cd-badge {
    display: none;
    font-size: 11px;
    font-weight: 600;
    line-height: 18px;
    padding: 0 8px;
    margin-right: 4px;
    border-radius: 9px;
    color: #fff;
    background: #57a773;
    white-space: nowrap;
}

.countdown-dash .cd-action {
    display: inline-block;
    padding: 5px 7px;
    border: 0;
    border-radius: 4px;
    background: transparent;
    color: inherit;
    line-height: 1;
    opacity: .35;
    cursor: pointer;
}

.countdown-dash .cd-action:hover,
.countdown-dash .cd-action:focus-visible {
    opacity: .9;
    background: rgba(128, 128, 128, .14);
    color: inherit;
    text-decoration: none;
}

/* Digits */

.countdown-dash .cd-units {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
}

.countdown-dash .cd-unit {
    min-width: 0;
    text-align: center;
    padding: 10px 2px 8px 2px;
    border-radius: 6px;
    background: rgba(128, 128, 128, .09);
}

.countdown-dash .cd-num {
    font-size: 30px;
    font-weight: 600;
    line-height: 36px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    transition: opacity .4s ease;
}

.countdown-dash .cd-len-3 {
    font-size: 25px;
}

.countdown-dash .cd-len-4 {
    font-size: 20px;
}

.countdown-dash .cd-len-5 {
    font-size: 16px;
}

.countdown-dash .cd-unit-label {
    font-size: 11px;
    opacity: .55;
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

/* Progress since the counter was created */

.countdown-dash .cd-track {
    height: 4px;
    border-radius: 2px;
    background: rgba(128, 128, 128, .2);
    margin-top: 14px;
    overflow: hidden;
}

.countdown-dash .cd-track-fill {
    width: 0;
    height: 100%;
    border-radius: 2px;
    background: var(--cd-accent);
    transition: width .6s ease, background-color .4s ease;
}

.countdown-dash .cd-desc {
    font-size: 12px;
    line-height: 1.45;
    opacity: .7;
    margin-top: 12px;
    white-space: pre-line;
    word-break: break-word;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
}

/* Reached */

.countdown-dash .cd-card.is-reached .cd-num {
    opacity: .3;
}

.countdown-dash .cd-card.is-reached .cd-badge {
    display: inline-block;
}

.countdown-dash .cd-card.is-reached .cd-next {
    display: none;
}

.countdown-dash .cd-section-reached .cd-card {
    background: transparent;
}

.countdown-dash .cd-card.is-just-reached {
    animation: cdPulse 1.4s ease-out 3;
}

/* Featured: the next counter due, across the full width */

.countdown-dash .cd-card-featured {
    grid-column: 1 / -1;
    padding: 20px 20px 22px 20px;
}

.countdown-dash .cd-card-featured .cd-card-head {
    display: grid;
    grid-template-columns: 1fr minmax(0, auto) 1fr;
    align-items: start;
    margin-bottom: 18px;
}

/* An empty first column, as wide as the actions column, keeps the title centred. */
.countdown-dash .cd-card-featured .cd-card-head::before {
    content: "";
}

.countdown-dash .cd-card-featured .cd-card-titles {
    text-align: center;
}

.countdown-dash .cd-card-featured .cd-card-side {
    justify-self: end;
}

.countdown-dash .cd-card-featured .cd-name {
    font-size: 20px;
    white-space: normal;
    overflow-wrap: anywhere;
}

.countdown-dash .cd-card-featured .cd-when {
    font-size: 13px;
}

.countdown-dash .cd-card-featured .cd-units,
.countdown-dash .cd-card-featured .cd-track,
.countdown-dash .cd-card-featured .cd-desc {
    width: 100%;
    max-width: 680px;
    margin-left: auto;
    margin-right: auto;
}

.countdown-dash .cd-card-featured .cd-units {
    gap: 12px;
}

.countdown-dash .cd-card-featured .cd-unit {
    padding: 16px 4px 12px 4px;
}

.countdown-dash .cd-card-featured .cd-num {
    font-size: 54px;
    line-height: 62px;
}

.countdown-dash .cd-card-featured .cd-len-4 {
    font-size: 46px;
}

.countdown-dash .cd-card-featured .cd-len-5 {
    font-size: 38px;
}

.countdown-dash .cd-card-featured .cd-unit-label {
    font-size: 12px;
}

.countdown-dash .cd-card-featured .cd-desc {
    text-align: center;
}

@keyframes cdFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes cdPulse {
    from { box-shadow: 0 0 0 0 rgba(87, 167, 115, .55); }
    to { box-shadow: 0 0 0 14px rgba(87, 167, 115, 0); }
}

/* Empty and error states */

.countdown-dash .cd-empty {
    text-align: center;
    padding: 22px 10px;
    font-size: 13px;
    border: 1px dashed rgba(128, 128, 128, .3);
    border-radius: 8px;
}

.countdown-dash .cd-empty-lg {
    padding: 60px 20px;
}

.countdown-dash .cd-empty-icon {
    font-size: 34px;
    opacity: .25;
    margin-bottom: 14px;
}

.countdown-dash .cd-empty-title {
    font-size: 17px;
    font-weight: 600;
    margin-bottom: 6px;
}

.countdown-dash .cd-empty-text {
    opacity: .6;
}

.countdown-dash .cd-empty-lg .cd-empty-text {
    margin-bottom: 18px;
}

.countdown-dash .cd-notice {
    border: 1px solid rgba(200, 96, 79, .4);
    background: rgba(200, 96, 79, .08);
    border-radius: 8px;
    padding: 16px;
}

.countdown-dash .cd-more {
    padding-top: 12px;
    font-size: 12px;
}

/* Small screens: the featured digits come down to fit four boxes in a row. */

@media (max-width: 767px) {
    .countdown-dash .cd-card-featured .cd-units {
        gap: 8px;
    }

    .countdown-dash .cd-card-featured .cd-unit {
        padding: 12px 2px 10px 2px;
    }

    .countdown-dash .cd-card-featured .cd-num {
        font-size: 36px;
        line-height: 44px;
    }

    .countdown-dash .cd-card-featured .cd-len-3 {
        font-size: 28px;
    }

    .countdown-dash .cd-card-featured .cd-len-4 {
        font-size: 22px;
    }

    .countdown-dash .cd-card-featured .cd-len-5 {
        font-size: 18px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .countdown-dash .cd-card,
    .countdown-dash .cd-card.is-just-reached {
        animation: none;
    }

    .countdown-dash .cd-track-fill {
        transition: none;
    }
}
</style>

<div class="countdown-dash">
    <div class="cd-head">
        <h3 class="cd-head-title">
            <span class="cd-head-icon"><span class="fas fa-hourglass-half"></span></span>
            <span>{{translate 'Countdown' category='labels' scope='CountdownDashboard'}}</span>
        </h3>
        <div class="cd-head-actions">
            <button
                type="button"
                class="btn btn-default btn-sm"
                data-action="refresh"
                title="{{translate 'Refresh' category='labels' scope='CountdownDashboard'}}"
            ><span class="fas fa-sync-alt"></span></button>
            <a
                href="#CountdownEntry"
                class="btn btn-default btn-sm"
                title="{{translate 'All Counters' category='labels' scope='CountdownDashboard'}}"
            ><span class="fas fa-list"></span></a>
            {{#if canCreate}}
            <a href="#CountdownEntry/create" class="btn btn-primary btn-sm" data-action="create">
                <span class="fas fa-plus"></span>
                {{translate 'Add Counter' category='labels' scope='CountdownDashboard'}}
            </a>
            {{/if}}
        </div>
    </div>

    <div data-role="body"></div>
</div>
