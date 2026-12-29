(function ($) {
    'use strict';
    window.MiradexHollerPricing = {
        init: function (discount) {
            var $product = $('#product');
            var $size = $product.find('select[data-option-id="16"]');
            var $color = $product.find('select[data-option-id="35"]');
            var $model = $product.find('select[data-option-id="78"]');
            var $quantity = $product.find('input[name="quantity"]');
            var $button = $('#button-cart').closest('.btn-cart');
            var $summary = $product.find('.price-card');
            if (!$size.length) return;
            if (!document.getElementById('holler-select-styles')) {
                $('<link>', {id: 'holler-select-styles', rel: 'stylesheet', href: 'catalog/view/theme/qweb/css/holler-selects.css?v=20261105compact2'}).appendTo('head');
            }
            var $selects = $size.add($color).add($model);
            $selects.closest('.form-input').addClass('holler-select');
            function fitDropdown() {
                var $items = $(this).closest('.selectric-wrapper').find('.selectric-items');
                if (!$items.length || !$items.is(':visible')) return;
                $items.css('margin-left', 0);
                var rect = $items[0].getBoundingClientRect();
                var viewport = document.documentElement.clientWidth;
                var offset = Math.min(0, viewport - 16 - rect.right);
                offset = Math.max(offset, 16 - rect.left);
                $items.css('margin-left', offset);
            }
            $selects.on('selectric-open.holler', fitDropdown);
            $(window).on('resize.holler-selects', function () { $selects.each(fitDropdown); });
            discount = Number(discount) || 0;
            function rounded(value) { return Math.round((value + Number.EPSILON) * 100) / 100; }
            function format(value) { return rounded(value).toFixed(2); }
            function calculate() {
                var $selected = $size.find('option:selected');
                var count = Number($quantity.val());
                var valid = Number.isInteger(count) && count >= Number($quantity.attr('data-minimum') || 1) && count <= Number($quantity.attr('data-max') || 10000);
                var surcharge = $color.length ? Number($color.find('option:selected').attr('data-holler-price')) : 0;
                var modelSurcharge = $model.length ? Number($model.find('option:selected').attr('data-holler-price')) : 0;
                var regular = Number($selected.attr('data-holler-price')) + surcharge + modelSurcharge;
                valid = valid && Number.isFinite(regular) && regular >= 0;
                $button.toggleClass('form-error', !valid);
                $quantity.parent().toggleClass('form-error', !valid);
                if (!valid) {
                    $summary.find('.value, .area-value, .total-value').text('—');
                    return;
                }
                var unit = rounded(regular * (1 - discount / 100));
                var total = rounded(unit * count);
                var oldTotal = rounded(regular * count);
                var area = Number($selected.attr('data-holler-width')) * Number($selected.attr('data-holler-height')) * count;
                $button.find('.price-new .value').text(format(total) + ' €');
                $button.find('.price-old .value').text(format(oldTotal) + ' €');
                $summary.find('.value').text(area > 0 ? format(total / area) : '—');
                $summary.find('.area-value').text(area > 0 ? format(area) : '—');
                $summary.find('.total-value').text(format(total));
                $summary.find('.old-value').text(area > 0 ? format(oldTotal / area) : '—');
                $summary.find('.old-total-value').text(format(oldTotal));
                $summary.find('.js-old-m2, .js-old-total').toggle(discount > 0 && discount < 100);
                $summary.find('.calcun_m2').removeClass('is-loading');
            }
            $size.on('change.holler', calculate);
            $color.on('change.holler', calculate);
            $model.on('change.holler', calculate);
            $quantity.on('input.holler change.holler', calculate);
            calculate();
        }
    };
})(jQuery);
