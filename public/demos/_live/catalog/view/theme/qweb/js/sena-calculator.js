/* Sena uses the same UI primitives as Terra, with server-authoritative geometry and prices. */
(function (root, factory) {
    var api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else { root.SenaUI = api; root.jQuery(function () { api.init(root.jQuery); }); }
})(typeof window !== 'undefined' ? window : this, function () {
    'use strict';
    function number(value) {
        var raw = String(value).trim().replace(',', '.');
        return /^\d+(?:\.\d{0,3})?$/.test(raw) ? Number(raw) : NaN;
    }
    // Terra's decimal editing convention, retaining Sena's millimetre precision.
    function decimalInput(value, deleting) {
        var raw = String(value).replace(/,/g, '.').replace(/[^0-9.]/g, '');
        if (!raw) return '';
        var parts = raw.split('.'), whole = parts[0].replace(/^0+(?=\d)/, '') || '0';
        var formatted = whole + (parts.length > 1 ? '.' + parts[1].slice(0, 3) : '');
        if (!deleting && formatted.length === 1) formatted += '.';
        return formatted;
    }
    function valid(key, value) {
        var n = number(value);
        if (!isFinite(n)) return false;
        if (key === 'width') return n >= .053 && n <= 1000;
        if (key === 'height') return n >= .3 && n <= 3 && Math.abs(n * 100 - Math.round(n * 100)) < .00001;
        return key === 'quantity' && n >= 1 && n <= 10000 && Math.floor(n) === n;
    }
    function group(rows, productId) {
        var groups = {};
        rows.forEach(function (r) {
            var w = number(r.width), h = number(r.height), q = number(r.quantity), key = w + '|' + h;
            if (groups[key]) groups[key].quantity += q;
            else groups[key] = { product_id: productId, width: w, height: h, quantity: q };
        });
        return Object.keys(groups).map(function (key) { return groups[key]; });
    }
    function summary(results) {
        var out = { total: 0, regular: 0, area: 0, warning: false, components: {} };
        results.forEach(function (r) {
            out.total += r.total; out.regular += r.regular_total; out.area += r.area;
            out.warning = out.warning || r.transport_warning;
            r.components.forEach(function (c) {
                var isSlat = c.unit === 'лм';
                var componentName = isSlat ? 'Метален ламел (m)' : c.name;
                if (isSlat && typeof r.slats === 'number') {
                    var piecesKey = c.name + '::pieces';
                    if (!out.components[piecesKey]) out.components[piecesKey] = { name: 'Метален ламел', quantity: 0, unit: 'бр.' };
                    out.components[piecesKey].quantity += r.slats;
                }
                if (!out.components[c.name]) out.components[c.name] = { name: componentName, quantity: 0, unit: c.unit };
                out.components[c.name].quantity += c.quantity;
            });
        });
        out.total = Math.round(out.total * 100) / 100;
        out.regular = Math.round(out.regular * 100) / 100;
        out.m2 = out.area > 0 ? out.total / out.area : 0;
        out.oldM2 = out.area > 0 ? out.regular / out.area : 0;
        return out;
    }
    function init($) {
        var fields = '[data-sena]', controls = fields + ',.sena-new-size,.sena-remove-size,.sena-product-choice,.sena-finish,.sena-copy,.sena-retry';
        $('[data-sena-calculator]').each(function () {
            var box = $(this);
            if (box.data('senaReady')) return;
            box.data('senaReady', true);
            box.find('.sena-gallery').each(function () {
                var gallery = this;
                if (typeof window.Swiper !== 'function' || gallery.swiper) return;
                new window.Swiper(gallery, {
                    slidesPerView: 1, watchOverflow: true, observer: true, observeParents: true,
                    navigation: { nextEl: $(gallery).find('.swiper-button-next')[0], prevEl: $(gallery).find('.swiper-button-prev')[0] },
                    a11y: { prevSlideMessage: 'Предишно изображение', nextSlideMessage: 'Следващо изображение' }
                });
            });

            var timer, requests = [], version = 0, ready = false, busy = false, lastInputs = [], template = box.find('.sena-size').first().clone(false);
            function money(n) { return Number(n).toFixed(2) + ' €'; }
            function rows() {
                var out = [];
                box.find('.sena-size').each(function () {
                    var value = {};
                    $(this).find(fields).each(function () { value[$(this).attr('data-sena')] = $(this).val(); });
                    out.push(value);
                });
                return out;
            }
            function inputs() { return group(rows(), box.find('[data-sena-product]').val()); }
            function markPreset() {
                var current = rows()[0];
                box.find('.sena-preset').each(function () {
                    $(this).toggleClass('active', number(current.width) === Number($(this).attr('data-width')) && number(current.height) === Number($(this).attr('data-height')));
                });
            }
            function peers() {
                var key = box.attr('data-sena-sync');
                return key ? $('[data-sena-calculator]').filter(function () { return $(this).attr('data-sena-sync') === key; }) : box;
            }
            function abort() { requests.forEach(function (r) { r.abort(); }); requests = []; }
            function invalidate() {
                ready = false; ++version; abort(); clearTimeout(timer);
                box.find('.sena-add,.sena-copy').prop('disabled', true);
                box.find('.sena-buy').addClass('form-error');
                box.find('.price-card__row').addClass('is-loading');
                box.find('.sena-total,.sena-m2,.sena-area,.sena-cover-total').text('—');
                box.find('.sena-regular,.sena-old-m2,.sena-discount,.sena-cover-regular,.sena-cover-discount').prop('hidden', true);
                box.find('.btn-cart__text').removeClass('with-special');
                box.find('.sena-success').empty();
            }
            function error(message, retry) {
                ready = false;
                box.find('.sena-error').text(message).prop('hidden', !message);
                box.find('.sena-retry').prop('hidden', !retry);
                box.find('.price-card__row').removeClass('is-loading');
                box.find('.sena-components').empty();
                box.find('.sena-real-width').val(''); box.find('.sena-size-caption').empty();
            }
            function validate() {
                var ok = true;
                box.find(fields).each(function () {
                    var field = $(this), key = field.attr('data-sena'), bad = !valid(key, field.val()), holder = field.closest('.form-input');
                    if(key==='width'){var step={44:.053,82:.095,146:.160,194:.209,253:.264}[Number(box.attr('data-sena-model'))];if(step&&Math.round(number(field.val())/step)<1)bad=true;}
                    field.attr('aria-invalid', String(bad)); holder.toggleClass('form-error', bad).find('.sena-field-error').remove();
                    if (bad) {
                        ok = false;

                    }
                });
                return ok;
            }
            function show(results) {
                var s = summary(results), discounted = s.regular > s.total;
                box.find('.sena-size').each(function () {
                    var row = $(this), w = number(row.find('[data-sena="width"]').val()), h = number(row.find('[data-sena="height"]').val());
                    var r = results.filter(function (r) { return Number(r.width) === w && Number(r.height) === h; })[0];
                    row.find('.sena-real-width').val(Number(r.recommended_width).toFixed(3));
                    row.find('.sena-fixed-width').text(Number(r.width).toFixed(3) + ' m');
                });
                box.find('.sena-warning').prop('hidden', !s.warning);
                box.find('.sena-error,.sena-retry').prop('hidden', true);
                box.find('.sena-total').text(money(s.total));
                var selectedCover = box.find('.sena-product-choice:checked').attr('data-cover-id');
                renderCover(box.find('.sena-cover[data-sena-cover-id]').filter(function () { return $(this).attr('data-sena-cover-id') === selectedCover; }), s);
                box.find('.sena-m2').text(money(s.m2)); box.find('.sena-area').text(s.area.toFixed(2) + ' m²');
                box.find('.sena-regular').text(money(s.regular)).prop('hidden', !discounted);
                box.find('.sena-old-m2').text(money(s.oldM2)).prop('hidden', !discounted);
                box.find('.sena-discount').text('Отстъпка ' + (100 * (1 - s.total / s.regular)).toFixed(0) + '%').prop('hidden', !discounted);
                box.find('.btn-cart__text').filter(function () { return !$(this).closest('[data-sena-cover-product]').length; }).toggleClass('with-special', discounted);
                var list = box.find('.sena-components').empty();
                Object.keys(s.components).forEach(function (name) {
                    var c = s.components[name];
                    if (c.quantity <= 0) return;
                    var quantity = String(Number(c.quantity.toFixed(4)));
                    $('<div class="complect-item">').append($('<span class="complect-item__title">').text(c.name || name), $('<span class="complect-item__value">').text(quantity + ' ' + (c.unit === 'лм' ? 'лин.м' : c.unit))).appendTo(list);
                });
                ready = true;
                box.find('.sena-buy').removeClass('form-error'); box.find('.price-card__row').removeClass('is-loading');
                box.find('.sena-add,.sena-copy').prop('disabled', busy);
                box.find('.sena-new-size').prop('disabled', busy || box.find('.sena-size').length >= 5);
            }
            function renderCover(cover, s) {
                var discounted = s.regular > s.total;
                cover.find('.sena-cover-total').text(money(s.total));
                cover.find('.sena-cover-regular').text(money(s.regular)).prop('hidden', !discounted);
                cover.find('.sena-cover-percent').text(discounted ? 'Отстъпка ' + (100 * (1 - s.total / s.regular)).toFixed(0) + '%' : '');
                cover.find('.sena-cover-discount').prop('hidden', !discounted);
                cover.find('.btn-cart__text').toggleClass('with-special', discounted);
            }
            function coverPrices(values, seq) {
                box.find('.sena-cover[data-sena-cover-product]').each(function () {
                    var cover = $(this), selected = box.find('.sena-product-choice:checked'), id = Number(cover.attr('data-sena-cover-product'));
                    if (selected.attr('data-cover-id') === cover.attr('data-sena-cover-id')) return;
                    var results = [], pending = values.length, failed = false;
                    values.forEach(function (value, index) {
                        var request = $.extend({}, value, { product_id: id });
                        requests.push($.ajax({ url: 'index.php?route=product/sena/quote', type: 'POST', dataType: 'json', data: request }).done(function (json) {
                            if (seq !== version || failed) return;
                            if (json.error || !json.result) { failed = true; cover.find('.sena-cover-total').text('—'); return; }
                            results[index] = json.result;
                            if (--pending === 0) renderCover(cover, summary(results));
                        }).fail(function (_, status) {
                            if (seq === version && status !== 'abort') { failed = true; cover.find('.sena-cover-total').text('—'); }
                        }));
                    });
                });
            }
            function calculate() {
                invalidate();
                var seq = version;
                if (!validate()) { error('', false); return; }
                var values = inputs(), results = [], pending = values.length, failed = false;
                if (values.some(function (value) { return !valid('quantity', value.quantity); })) { box.find('[data-sena=quantity]').attr('aria-invalid','true').closest('.form-input').addClass('form-error'); error('', false); return; }
                lastInputs = values;
                coverPrices(values, seq);
                values.forEach(function (value, index) {
                    requests.push($.ajax({ url: 'index.php?route=product/sena/quote', type: 'POST', dataType: 'json', data: value }).done(function (json) {
                        if (seq !== version || failed) return;
                        if (json.error || !json.result) { failed = true; error(json.error || 'Неуспешно изчисление.', true); return; }
                        results[index] = json.result;
                        if (--pending === 0) show(results);
                    }).fail(function (_, status) {
                        if (seq === version && status !== 'abort') { failed = true; error('Неуспешно изчисление. Опитайте отново.', true); }
                    }));
                });
            }
            function tooltips() {
                box.find('.sena-size').each(function (index) {
                    $(this).find('.form-calculator__col').each(function (column) {
                        var id = 'sena-' + box.attr('data-sena-instance') + '-' + index + '-' + column;
                        $(this).find('.form-label').attr('id', id + '-label').attr('for', id);
                        $(this).find('.form-control').attr('id', id).attr('aria-labelledby', id + '-label');
                    });
                });
                box.find('[data-sena-help]').each(function () {
                    if (!this._tippy && typeof window.tippy === 'function') window.tippy(this, { content: $(this).attr('data-sena-help'), placement: 'top-end', trigger: 'mouseenter focus click' });
                });
            }
            box.on('input change', fields, function (e) {
                if ($(this).attr('data-sena') !== 'quantity') {
                    var old = this.value, position = this.selectionStart;
                    var deleting = e.originalEvent && /^delete/.test(e.originalEvent.inputType || '');
                    this.value = decimalInput(old, deleting);
                    if (position !== null && old !== this.value) {
                        var caret = position === old.length ? this.value.length : Math.min(position, this.value.length);
                        this.setSelectionRange(caret, caret);
                    }
                }
                invalidate();
                markPreset();
                if ($(this).closest('.sena-size')[0] === box.find('.sena-size').first()[0]) peers().not(box).trigger('sena:sync', [rows()[0]]);
                timer = setTimeout(calculate, 250);
            });
            box.on('keydown', '[data-sena="width"],[data-sena="height"]', function (e) {
                if (e.ctrlKey || e.metaKey || e.altKey) return;
                if (e.key && e.key.length === 1 && !/[0-9.,]/.test(e.key)) e.preventDefault();
                if (e.key === 'ArrowRight' && this.selectionStart === 1 && this.value.charAt(1) === '.') this.setSelectionRange(2, 2);
            });
            box.on('blur', '[data-sena="width"],[data-sena="height"]', function () {
                var old = this.value;
                if (/^0(?:\.0*)?$/.test(old)) this.value = '1.0';
                else if (/\.$/.test(old)) this.value += '0';
                if (old !== this.value) $(this).trigger('change');
            });
            box.on('sena:sync', function (_, values) {
                var first = box.find('.sena-size').first();
                Object.keys(values).forEach(function (key) { first.find('[data-sena="' + key + '"]').val(values[key]); });
                markPreset();
                invalidate(); timer = setTimeout(calculate, 250);
            });
            box.on('click', '.sena-preset', function (e) {
                e.preventDefault(); if (busy) return;
                var first = box.find('.sena-size').first();
                box.find('.sena-preset').removeClass('active'); $(this).addClass('active');
                first.find('[data-sena="height"]').val($(this).attr('data-height'));
                first.find('[data-sena="width"]').val($(this).attr('data-width')).trigger('change');
            });
            box.on('sena:lock', function (_, lock) {
                busy = lock; box.find(controls).prop('disabled', lock);
                if (lock) { box.find('.sena-add').prop('disabled', true); clearTimeout(timer); ++version; abort(); }
                else calculate();
            });
            box.on('click', '.sena-new-size', function () {
                if (busy || box.find('.sena-size').length >= 5) return;
                var copy = template.clone(false); box.find('.sena-remove-size').prop('hidden', false);
                box.find('.sena-sizes').append(copy); tooltips(); calculate();
            });
            box.on('click', '.sena-remove-size', function () {
                if (busy || box.find('.sena-size').length <= 1) return;
                var row = box.find('.sena-size').last(); row.find('[data-sena-help]').each(function () { if (this._tippy) this._tippy.destroy(); });
                row.remove(); box.find('.sena-remove-size').prop('hidden', box.find('.sena-size').length <= 1); tooltips(); calculate();
            });
            box.on('click', '.sena-retry', calculate);
            box.on('click', '.sena-finish', function () {
                if (busy) return;
                var button = $(this), key = button.attr('data-sena-cover-id'), open = button.attr('aria-expanded') !== 'true';
                box.find('.sena-finish').attr('aria-expanded', 'false'); box.find('.sena-cover').removeClass('active');
                button.attr('aria-expanded', String(open)); button.closest('.sena-cover').toggleClass('active', open);
                box.find('.sena-colors').prop('hidden', !open);
                if (open) {
                    box.find('[data-sena-choice-cover]').each(function () { $(this).prop('hidden', $(this).attr('data-sena-choice-cover') !== key); });
                    var choices = box.find('.sena-product-choice').filter(function () { return $(this).attr('data-cover-id') === key; });
                    var choice = choices.filter(':checked'); if (!choice.length) choice = choices.first();
                    choice.prop('checked', true); box.find('[data-sena-product]').val(choice.val()); calculate();
                }
                if (typeof window.AOS !== 'undefined') window.AOS.refresh();
            });
            box.on('change', '.sena-product-choice', function () {
                box.find('[data-sena-product]').val($(this).val());
                box.find('.sena-finish-background').css('background-image', 'url("' + $(this).attr('data-background') + '")').find('span').first().text($(this).attr('data-cover'));
                calculate();
            });
            box.on('click', '.sena-kit-toggle', function () {
                var open = $(this).attr('aria-expanded') !== 'true';
                $(this).attr('aria-expanded', String(open)).text(open ? 'Скрий комплекта' : 'Покажи комплекта');
                box.find('.sena-kit').stop(true, true)[open ? 'slideDown' : 'slideUp'](200);
            });
            box.on('click', '.sena-details-link', function (e) {
                var target = $('#calculator'); if (!target.length) return;
                e.preventDefault();
                var title = target.find('.info-block__title').first(), content = title.next('.info-block__content');
                title.addClass('active'); content.show();
                var header = $('.header-main:visible,.header-mobile:visible').first().outerHeight() || 0;
                $('html,body').stop(true).animate({ scrollTop: target.offset().top - header - 20 }, 370);
            });
            box.on('click', '.sena-copy', function () {
                if (!ready) return;
                var model = box.attr('data-sena-model') || '44';
                var text = rows().map(function (r) { return 'Sena ' + model + ': ' + r.width + ' × ' + r.height + ' m; ' + r.quantity + ' бр.'; }).join('\n');
                function copied(ok) {
                    if (window.Swal) window.Swal.fire({ icon: ok ? 'success' : 'error', html: ok ? '<div>Копирано</div>' : '<div>Неуспешно копиране.</div>', showConfirmButton: true, timer: 2500 });
                    else box.find('.sena-success').text(ok ? 'Копирано' : 'Неуспешно копиране.');
                }
                function fallback() {
                    var field = $('<textarea>').val(text).appendTo(box); field[0].select();
                    var ok = document.execCommand('copy'); field.remove(); copied(ok);
                }
                if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { copied(true); }).catch(fallback);
                else fallback();
            });
            box.on('click', '.sena-add', function () {
                if (busy || !ready || $(this).prop('disabled') || !validate()) return;
                var batch = lastInputs.map(function (v) { return $.extend({}, v); }), added = 0, siblings = peers();
                siblings.trigger('sena:lock', [true]);
                function finish(message, openCart) {
                    siblings.trigger('sena:lock', [false]); box.find('.sena-success').text(message);
                    if (openCart) $('#popup-cart .popup-cart__wrapper').load('index.php?route=common/cart/info .popup-cart__wrapper > *', function () { $('.btn--icon-cart').first().trigger('click'); });
                }
                function next() {
                    var value = batch.shift();
                    if (!value) { finish('', true); return; }
                    $.ajax({ url: 'index.php?route=product/sena/add', type: 'POST', dataType: 'json', data: value }).done(function (json) {
                        if (json.error) { finish((added ? 'Добавени размери: ' + added + '. ' : '') + json.error, false); return; }
                        added++; $('.product-counter').text(json.count);
                        if (typeof window.updatecartajax === 'function') window.updatecartajax();
                        next();
                    }).fail(function () { finish('Добавени размери: ' + added + '. Неуспешно добавяне на следващия размер. Проверете количката преди повторен опит.', false); });
                }
                next();
            });
            tooltips(); calculate();
        });
    }
    return { number: number, decimalInput: decimalInput, valid: valid, group: group, summary: summary, init: init };
});
