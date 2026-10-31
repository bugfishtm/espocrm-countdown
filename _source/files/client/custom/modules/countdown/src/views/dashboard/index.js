/**
 * Countdown dashboard: every counter as a card whose days, hours, minutes
 * and seconds run down live. The next one due is featured on top, the
 * reached ones are collected underneath.
 *
 * Everything is computed in the browser from the plain record API. A single
 * timer drives all cards and only rewrites the digits that actually changed.
 */
define('countdown:views/dashboard/index', ['view', 'countdown:countdown-util'], function (View, Util) {

    const SCOPE = 'CountdownEntry';

    const COLOR_FAR = '#4e9ad1';
    const COLOR_SOON = '#e8a33d';
    const COLOR_NEAR = '#d1685e';
    const COLOR_DONE = '#57a773';

    /** Below this many seconds left, a counter turns amber, then red. */
    const SOON_SECONDS = 7 * Util.SECONDS_PER_DAY;
    const NEAR_SECONDS = Util.SECONDS_PER_DAY;

    const PAGE_SIZE = 200;
    const MAX_RECORDS = 2000;
    const REACHED_LIMIT = 12;

    /** The timer fires this many ms after each full second, never just before one. */
    const TICK_OFFSET = 20;

    const UNITS = [
        {key: 'days', one: 'Day', many: 'Days'},
        {key: 'hours', one: 'Hour', many: 'Hours'},
        {key: 'minutes', one: 'Minute', many: 'Minutes'},
        {key: 'seconds', one: 'Second', many: 'Seconds'},
    ];

    const DAY = Util.SECONDS_PER_DAY;
    const DAYS_PER_MONTH = 30.436875;
    const DAYS_PER_YEAR = 365.2425;

    /** For the "... ago" note: below `limit` seconds, count in units of `size` seconds. */
    const AGO_STEPS = [
        {limit: 60, size: 1, unit: 'second'},
        {limit: 3600, size: 60, unit: 'minute'},
        {limit: DAY, size: 3600, unit: 'hour'},
        {limit: DAY * DAYS_PER_MONTH, size: DAY, unit: 'day'},
        {limit: DAY * DAYS_PER_YEAR, size: DAY * DAYS_PER_MONTH, unit: 'month'},
        {limit: Infinity, size: DAY * DAYS_PER_YEAR, unit: 'year'},
    ];

    const ESCAPE_MAP = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    };

    function esc(value) {
        return String(value === null || value === undefined ? '' : value)
            .replace(/[&<>"']/g, character => ESCAPE_MAP[character]);
    }

    function toneColor(secondsLeft) {
        if (secondsLeft <= 0) {
            return COLOR_DONE;
        }

        if (secondsLeft <= NEAR_SECONDS) {
            return COLOR_NEAR;
        }

        return secondsLeft <= SOON_SECONDS ? COLOR_SOON : COLOR_FAR;
    }

    /** Day counts of three digits and more get a smaller font, so they still fit their box. */
    function digitClass(text) {
        return text.length > 2 ? 'cd-num cd-len-' + Math.min(text.length, 5) : 'cd-num';
    }

    function setText(element, value) {
        if (element && element.textContent !== value) {
            element.textContent = value;
        }
    }

    return class extends View {

        setup() {
            this.template = 'countdown:dashboard/index';

            this.entryList = [];
            this.itemList = [];
            this.loadFailed = false;

            const acl = this.getAcl();

            this.canCreate = acl.check(SCOPE, 'create');
            this.canEdit = acl.check(SCOPE, 'edit');
            this.canDelete = acl.check(SCOPE, 'delete');

            const language = this.getPreferences().get('language') ||
                this.getConfig().get('language') || 'en_US';

            this.locale = String(language).replace('_', '-');

            // The Espo time zone rather than the browser's, so the cards show
            // the same time as the record views.
            this.timeZone = this.getPreferences().get('timeZone') ||
                this.getConfig().get('timeZone') || null;

            const timeFormat = this.getPreferences().get('timeFormat') ||
                this.getConfig().get('timeFormat') || '';

            this.hour12 = timeFormat ? /a/i.test(timeFormat) : null;

            this.unitLabels = {};

            UNITS.forEach(unit => {
                this.unitLabels[unit.key] = {
                    one: this.t(unit.one),
                    many: this.t(unit.many),
                };
            });

            this.wait(this.fetchData());
        }

        data() {
            return {
                canCreate: this.canCreate,
            };
        }

        // -- data -------------------------------------------------------------

        fetchData() {
            this.loadFailed = false;

            if (!this.getAcl().check(SCOPE, 'read')) {
                this.entryList = [];
                this.loadFailed = true;

                return Promise.resolve();
            }

            return this.fetchAll(SCOPE)
                .then(list => {
                    this.entryList = list
                        .map(Util.normalizeEntry)
                        .filter(entry => entry.target);
                })
                .catch(() => {
                    this.entryList = [];
                    this.loadFailed = true;
                });
        }

        /** Pages through a collection until everything (up to a sane cap) is in. */
        fetchAll(entityType) {
            const collected = [];

            const loadPage = offset => {
                return Espo.Ajax
                    .getRequest(entityType, {
                        maxSize: PAGE_SIZE,
                        offset: offset,
                        orderBy: 'dateTarget',
                        order: 'asc',
                    })
                    .then(response => {
                        const list = (response && response.list) || [];

                        list.forEach(item => collected.push(item));

                        const total = response && typeof response.total === 'number'
                            ? response.total
                            : collected.length;

                        if (list.length && collected.length < total && collected.length < MAX_RECORDS) {
                            return loadPage(offset + PAGE_SIZE);
                        }

                        return collected;
                    });
            };

            return loadPage(0);
        }

        // -- computation ------------------------------------------------------

        computeModel() {
            const now = Date.now();

            const upcoming = [];
            const reached = [];

            this.entryList.forEach(entry => {
                const item = {
                    entry: entry,
                    isReached: Util.secondsUntil(entry.target, now) <= 0,
                    color: null,
                    width: null,
                    refs: null,
                };

                (item.isReached ? reached : upcoming).push(item);
            });

            const byName = (a, b) => a.entry.name.localeCompare(b.entry.name);

            upcoming.sort((a, b) => (a.entry.target - b.entry.target) || byName(a, b));
            reached.sort((a, b) => (b.entry.target - a.entry.target) || byName(a, b));

            return {
                upcoming: upcoming,
                reached: reached,
                reachedShown: reached.slice(0, REACHED_LIMIT),
            };
        }

        // -- formatting -------------------------------------------------------

        t(label) {
            return this.translate(label, 'labels', 'CountdownDashboard');
        }

        createDateTimeFormat(options) {
            try {
                return new Intl.DateTimeFormat(this.locale, options);
            }
            catch (error) {
                return null;
            }
        }

        getTargetFormatter() {
            if (this.targetFormatter === undefined) {
                const options = {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                };

                // hourCycle rather than hour12: with hour12 set to false some
                // engines render midnight as 24:00.
                if (this.hour12 !== null) {
                    options.hourCycle = this.hour12 ? 'h12' : 'h23';
                }

                // An unknown zone name throws, and the browser's own zone is
                // the next best thing then.
                this.targetFormatter =
                    (this.timeZone && this.createDateTimeFormat(Object.assign({timeZone: this.timeZone}, options))) ||
                    this.createDateTimeFormat(options);
            }

            return this.targetFormatter;
        }

        formatTarget(date) {
            const formatter = this.getTargetFormatter();

            if (formatter) {
                return formatter.format(date);
            }

            return date.getFullYear() + '-' + Util.pad2(date.getMonth() + 1) + '-' +
                Util.pad2(date.getDate()) + ' ' + Util.pad2(date.getHours()) + ':' +
                Util.pad2(date.getMinutes());
        }

        getRelativeFormatter() {
            if (this.relativeFormatter === undefined) {
                try {
                    this.relativeFormatter = new Intl.RelativeTimeFormat(this.locale, {numeric: 'always'});
                }
                catch (error) {
                    this.relativeFormatter = null;
                }
            }

            return this.relativeFormatter;
        }

        /** "12 seconds ago", "3 days ago": how long a reached counter has been at zero. */
        formatAgo(target, now) {
            const formatter = this.getRelativeFormatter();

            if (!formatter) {
                return '';
            }

            const seconds = Math.max(0, Math.floor((now - target.getTime()) / 1000));
            const step = AGO_STEPS.find(item => seconds < item.limit);

            return formatter.format(-Math.floor(seconds / step.size), step.unit);
        }

        // -- rendering --------------------------------------------------------

        afterRender() {
            this.rootElement = this.element || (this.$el ? this.$el.get(0) : null);

            if (!this.rootElement) {
                return;
            }

            this.bodyElement = this.rootElement.querySelector('[data-role="body"]');

            this.bindActions();
            this.build();
            this.startTicker();

            if (!this.visibilityHandler) {
                // Background tabs get their timers throttled. Catching up when
                // the page is shown again beats waiting for the next slow tick.
                this.visibilityHandler = () => {
                    if (!document.hidden) {
                        this.startTicker();
                    }
                };

                document.addEventListener('visibilitychange', this.visibilityHandler);
            }
        }

        onRemove() {
            this.stopTicker();

            if (this.visibilityHandler) {
                document.removeEventListener('visibilitychange', this.visibilityHandler);

                this.visibilityHandler = null;
            }
        }

        startTicker() {
            this.stopTicker();

            const run = () => {
                this.tick();

                // Re-armed against the wall clock on every pass, so all cards
                // flip together just after each full second and never drift
                // the way a plain setInterval does.
                this.tickTimer = setTimeout(run, 1000 - (Date.now() % 1000) + TICK_OFFSET);
            };

            run();
        }

        stopTicker() {
            clearTimeout(this.tickTimer);

            this.tickTimer = null;
        }

        bindActions() {
            const wrapper = this.rootElement.querySelector('.countdown-dash');

            if (!wrapper) {
                return;
            }

            // One delegated listener on the wrapper, which is rendered fresh
            // with the view, so the cards can be rebuilt without re-binding.
            wrapper.addEventListener('click', event => {
                const target = event.target.closest('[data-action]');

                if (!target || !wrapper.contains(target)) {
                    return;
                }

                // Modified clicks stay with the browser, so a ctrl-click on Add
                // or Edit still opens the full form in a new tab.
                if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
                    return;
                }

                const id = target.getAttribute('data-id');

                const handlers = {
                    refresh: () => this.refresh(),
                    create: () => this.openForm(null),
                    edit: () => this.openForm(id),
                    remove: () => this.confirmRemove(id),
                };

                const handler = handlers[target.getAttribute('data-action')];

                if (!handler) {
                    return;
                }

                event.preventDefault();

                handler();
            });
        }

        refresh(silent) {
            if (!silent) {
                Espo.Ui.notify(this.translate('pleaseWait', 'messages'));
            }

            this.fetchData().then(() => {
                if (!silent) {
                    Espo.Ui.notify(false);
                }

                this.build();
            });
        }

        /** Quick create or edit in a modal, so the board stays where it is. */
        openForm(id) {
            Espo.Ui.notify(this.translate('pleaseWait', 'messages'));

            const options = {scope: SCOPE};

            if (id) {
                options.id = id;
            }

            this.createView('form', 'views/modals/edit', options, view => {
                Espo.Ui.notify(false);

                view.render();

                this.listenToOnce(view, 'after:save', () => this.refresh(true));
            });
        }

        confirmRemove(id) {
            if (!id) {
                return;
            }

            this.confirm({
                message: this.t('Remove this counter?'),
                confirmText: this.t('Remove'),
                confirmStyle: 'danger',
            }, () => {
                Espo.Ui.notify(this.translate('pleaseWait', 'messages'));

                Espo.Ajax
                    .deleteRequest(SCOPE + '/' + encodeURIComponent(id))
                    .then(() => {
                        Espo.Ui.success(this.t('Removed'));

                        this.entryList = this.entryList.filter(entry => entry.id !== id);

                        this.build();
                    });
            });
        }

        build() {
            if (!this.bodyElement || (typeof this.isRemoved === 'function' && this.isRemoved())) {
                return;
            }

            this.model = this.computeModel();
            this.itemList = [];

            if (this.loadFailed) {
                this.bodyElement.innerHTML = this.buildNotice(this.t('Could not load counters.'));

                return;
            }

            if (!this.entryList.length) {
                this.bodyElement.innerHTML = this.buildEmptyState();

                return;
            }

            this.bodyElement.innerHTML =
                this.buildUpcomingSection() +
                this.buildReachedSection();

            this.itemList = this.model.upcoming.concat(this.model.reachedShown);

            this.collectRefs();
            this.tick();
        }

        /** Looks up, once per build, every element the timer writes to. */
        collectRefs() {
            const itemById = {};

            this.itemList.forEach(item => {
                itemById[item.entry.id] = item;
            });

            this.bodyElement.querySelectorAll('[data-card]').forEach(card => {
                const item = itemById[card.getAttribute('data-card')];

                if (!item) {
                    return;
                }

                const units = {};

                UNITS.forEach(unit => {
                    const box = card.querySelector('[data-unit="' + unit.key + '"]');

                    units[unit.key] = {
                        num: box ? box.querySelector('.cd-num') : null,
                        label: box ? box.querySelector('.cd-unit-label') : null,
                    };
                });

                item.refs = {
                    card: card,
                    units: units,
                    fill: card.querySelector('.cd-track-fill'),
                    ago: card.querySelector('.cd-ago'),
                };
            });
        }

        tick() {
            const now = Date.now();

            this.itemList.forEach(item => {
                if (!item.refs) {
                    return;
                }

                const secondsLeft = Util.secondsUntil(item.entry.target, now);

                // Reached while on screen: flip in place instead of re-sorting
                // the board under the user's eyes. A refresh moves it down.
                if (secondsLeft <= 0 && !item.isReached) {
                    item.isReached = true;

                    item.refs.card.classList.add('is-reached', 'is-just-reached');
                }

                this.paint(item, secondsLeft, now);
            });
        }

        paint(item, secondsLeft, now) {
            const refs = item.refs;
            const parts = Util.splitSeconds(secondsLeft);

            UNITS.forEach(unit => {
                const value = parts[unit.key];
                const text = Util.pad2(value);
                const ref = refs.units[unit.key];

                if (ref.num && ref.num.textContent !== text) {
                    ref.num.textContent = text;
                    ref.num.className = digitClass(text);
                }

                const labels = this.unitLabels[unit.key];

                setText(ref.label, value === 1 ? labels.one : labels.many);
            });

            const color = toneColor(secondsLeft);

            if (item.color !== color) {
                item.color = color;

                refs.card.style.setProperty('--cd-accent', color);
            }

            const width = (Util.progress(item.entry, now) * 100).toFixed(2) + '%';

            if (refs.fill && item.width !== width) {
                item.width = width;

                refs.fill.style.width = width;
            }

            if (item.isReached) {
                setText(refs.ago, this.formatAgo(item.entry.target, now));
            }
        }

        buildNotice(message) {
            return '<div class="cd-notice">' + esc(message) + '</div>';
        }

        buildEmptyState() {
            return '' +
                '<div class="cd-empty cd-empty-lg">' +
                    '<div class="cd-empty-icon"><span class="fas fa-hourglass-half"></span></div>' +
                    '<div class="cd-empty-title">' + esc(this.t('No counters yet')) + '</div>' +
                    '<div class="cd-empty-text">' +
                        esc(this.t('Add your first counter to watch it run down.')) +
                    '</div>' +
                    (this.canCreate
                        ? '<div class="cd-empty-actions">' +
                            '<a href="#' + SCOPE + '/create" class="btn btn-primary" data-action="create">' +
                                esc(this.t('Add Counter')) +
                            '</a>' +
                          '</div>'
                        : '') +
                '</div>';
        }

        buildInlineEmpty(message) {
            return '<div class="cd-empty"><div class="cd-empty-text">' +
                esc(message) + '</div></div>';
        }

        buildSection(title, count, body, extraClass) {
            return '' +
                '<div class="cd-section' + (extraClass ? ' ' + extraClass : '') + '">' +
                    '<div class="cd-section-title">' +
                        esc(title) + '<span class="cd-count">' + count + '</span>' +
                    '</div>' +
                    body +
                '</div>';
        }

        buildUpcomingSection() {
            const list = this.model.upcoming;

            const body = list.length
                ? '<div class="cd-grid">' +
                    list.map((item, index) => this.buildCard(item, index === 0)).join('') +
                  '</div>'
                : this.buildInlineEmpty(this.t('Every counter has been reached.'));

            return this.buildSection(this.t('Upcoming'), list.length, body);
        }

        buildReachedSection() {
            const model = this.model;

            if (!model.reached.length) {
                return '';
            }

            const hidden = model.reached.length - model.reachedShown.length;

            const body = '' +
                '<div class="cd-grid">' +
                    model.reachedShown.map(item => this.buildCard(item, false)).join('') +
                '</div>' +
                (hidden > 0
                    ? '<div class="cd-more"><a href="#' + SCOPE + '">+' + hidden + ' ' +
                        esc(this.t('more')) + '</a></div>'
                    : '');

            return this.buildSection(this.t('Reached'), model.reached.length, body, 'cd-section-reached');
        }

        buildCard(item, featured) {
            const entry = item.entry;
            const id = esc(entry.id);
            const date = this.formatTarget(entry.target);

            const classes = ['cd-card'];

            if (featured) {
                classes.push('cd-card-featured');
            }

            if (item.isReached) {
                classes.push('is-reached');
            }

            const units = UNITS
                .map(unit => '' +
                    '<div class="cd-unit" data-unit="' + unit.key + '">' +
                        '<div class="cd-num">00</div>' +
                        '<div class="cd-unit-label">' + esc(this.unitLabels[unit.key].many) + '</div>' +
                    '</div>'
                )
                .join('');

            return '' +
                '<div class="' + classes.join(' ') + '" data-card="' + id + '">' +
                    '<div class="cd-card-head">' +
                        '<div class="cd-card-titles">' +
                            (featured ? '<div class="cd-next">' + esc(this.t('Next up')) + '</div>' : '') +
                            '<a href="#' + SCOPE + '/view/' + id + '" class="cd-name" ' +
                                'title="' + esc(entry.name) + '">' + esc(entry.name) + '</a>' +
                            '<div class="cd-when">' +
                                '<span class="cd-date">' + esc(date) + '</span>' +
                                '<span class="cd-ago"></span>' +
                            '</div>' +
                        '</div>' +
                        '<div class="cd-card-side">' +
                            '<span class="cd-badge">' + esc(this.t('Reached')) + '</span>' +
                            this.buildCardActions(entry) +
                        '</div>' +
                    '</div>' +
                    '<div class="cd-units" role="timer" aria-label="' + esc(entry.name + ', ' + date) + '">' +
                        units +
                    '</div>' +
                    '<div class="cd-track"><div class="cd-track-fill"></div></div>' +
                    (entry.description
                        ? '<div class="cd-desc">' + esc(entry.description) + '</div>'
                        : '') +
                '</div>';
        }

        buildCardActions(entry) {
            const id = esc(entry.id);

            let html = '';

            if (this.canEdit) {
                html += '' +
                    '<a href="#' + SCOPE + '/edit/' + id + '" class="cd-action" data-action="edit" ' +
                        'data-id="' + id + '" title="' + esc(this.t('Edit')) + '">' +
                        '<span class="fas fa-pencil-alt"></span>' +
                    '</a>';
            }

            if (this.canDelete) {
                html += '' +
                    '<button type="button" class="cd-action" data-action="remove" ' +
                        'data-id="' + id + '" title="' + esc(this.t('Remove')) + '">' +
                        '<span class="fas fa-trash-alt"></span>' +
                    '</button>';
            }

            return html;
        }
    };
});
