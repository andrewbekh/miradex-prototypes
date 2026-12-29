(function ($) {
  'use strict';
  if (window.miradexFenceExtras) return;
  window.miradexFenceExtras = true;
  // Only the visible switch activates an option; label text and row gaps do not.
  document.addEventListener('click', function (event) {
    var $target = $(event.target);
    var $label = $target.closest('.fence-extras .fence-structure label, .fence-extras label.fence-switch');
    if (!$label.length) return;
    if ($target.is('input') || $target.closest('.fence-switch__track').length) return;
    event.preventDefault();
  }, true);
  // End switch hit area.
  var lastControls = null;
  function number(v) { return parseFloat(String(v == null ? '' : v).replace(',', '.')) || 0; }
  function money(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function controlsScope($c) { return $c.attr('data-fence-main') === '1' ? $c.closest('.main-product__form') : $c.closest('.calculator-content'); }
  function selected($row, id) {
    var $el = $row.find('[data-id="' + id + '"]').first();
    if ($el.is('select')) return $el.find('option:selected').attr('data-name') || $el.find('option:selected').text();
    return $el.val() || '';
  }
  function rows($c) {
    var out = [];
    controlsScope($c).find('.form-calculator__row:not(.form-calculator__clone)').each(function () {
      var $r = $(this);
      out.push({ width: selected($r, 'width'), height: selected($r, 'height'), quantity: $r.find('[name="quantity"]').val() || 1, distance_post: selected($r, 'distance_post') || 2, base_height: selected($r, 'base-height') || 2 });
    });
    return out;
  }
  // Photo links share the native option-image selector, using reserved negative state IDs.
  function fenceGallery() {
    var $nav = $('.main-product__images .slider-main-product-nav[data-fence-gallery]').first();
    if (!$nav.length) return null;
    var $gallery = $nav.closest('.main-product__images'), main = $gallery.find('.slider-main-product')[0];
    if (!main || !main.swiper) return null;
    return { $root: $gallery, $nav: $nav, slides: $nav.find('.slider-main-product-nav__slide:not(.swiper-slide-duplicate)'), swiper: main.swiper };
  }
  function linkedPhoto(gallery, value) {
    var found = null;
    gallery.slides.each(function (index) { if (found === null && !$(this).hasClass('product-video-thumb') && String($(this).attr('option-image')) === String(value)) found = index; });
    return found;
  }
  function showPhoto(gallery, index) {
    if (index === null || index < 0 || index >= gallery.slides.length) return;
    if (typeof gallery.swiper.slideToLoop === 'function') gallery.swiper.slideToLoop(index, 300);
    else gallery.swiper.slideTo(index + (gallery.swiper.loopedSlides || 0), 300);
    var thumbs = gallery.$nav[0].swiper;
    if (thumbs) thumbs.slideTo(index, 300);
  }
  function ordinaryPhoto(gallery) {
    var found = null;
    $('.main-product__form select[name^="option["],.main-product__form input[name^="option["]:checked').each(function () {
      if (found === null && number($(this).val()) > 0) found = linkedPhoto(gallery, $(this).val());
    });
    return found !== null ? found : (gallery.$root.data('fence-photo-base') || 0);
  }
  function selectFencePhoto(kind, state) {
    var gallery = fenceGallery();
    if (!gallery) return;
    var key = kind === 'mask' ? (state.mask ? -101 : -102) : (state.structure === 'grey' ? -104 : (state.structure === 'brown' ? -105 : -103));
    var target = linkedPhoto(gallery, key), turningOff = kind === 'mask' ? !state.mask : state.structure === 'none';
    if (target === null && turningOff) {
      var other = kind === 'mask' ? (state.structure === 'grey' ? -104 : (state.structure === 'brown' ? -105 : null)) : (state.mask ? -101 : null);
      target = other !== null ? linkedPhoto(gallery, other) : null;
      if (target === null) target = ordinaryPhoto(gallery);
    }
    if (target === null) return;
    if (gallery.$root.data('fence-photo-base') === undefined) gallery.$root.data('fence-photo-base', gallery.swiper.realIndex || 0);
    showPhoto(gallery, target);
  }

  // One selected structure at all times; clicking it again switches it off.
  function structureSelection(clicked, checked, last) {
    var value = checked ? clicked : (clicked === 'none' ? (last || 'grey') : 'none');
    return { value: value, last: value === 'none' ? (last || null) : value };
  }
  function settings($c) { return { mask: $c.find('.fence-mask-input').prop('checked') ? 1 : 0, structure: $c.find('.fence-structure input:checked').val() || 'none' }; }
  function priceNodes($c) { return controlsScope($c).find('[id^="category-"] .price-new .value,[id^="category-"] .price-old .value,.buyincalculator .price-new .value,.buyincalculator .price-old .value'); }
  function capture($c) { priceNodes($c).each(function () { $(this).attr('data-fence-base', number($(this).text())); }); }
  function render($c, data) {
    var $scope = controlsScope($c), add = data.total || 0;
    $c.data('quote', data);
    priceNodes($c).each(function () { var $n = $(this), base = $n.attr('data-fence-base'); var cid = ($n.closest('[id^="category-"]').attr('id') || '').replace('category-', ''); if (!cid) cid = $n.closest('.buyincalculator').attr('data-category-id'); var extra = cid && data.category_totals && Object.prototype.hasOwnProperty.call(data.category_totals, cid) ? data.category_totals[cid] : add; if (base !== undefined && extra !== null) $n.text(money(number(base) + extra)); });
    var $kit = $scope.find('.calculator-complect').first();
    if (!$kit.length && $c.attr('data-fence-main') === '1') {
      $kit = $scope.find('.fence-card-kit');
      if (!$kit.length) {
        $kit = $('<section class="fence-card-kit" aria-label="Допълнително в комплекта"><div class="fence-card-kit__header"><h3 class="fence-card-kit__title">Допълнително в комплекта</h3><span class="fence-card-kit__amount"></span></div></section>');
        var $help = $c.closest('.main-product__help');
        $kit.insertAfter($help.length ? $help : $c);
      }
      $kit.find('.fence-card-kit__amount').text('+' + money(data.kit_total===undefined?add:data.kit_total) + ' €');
      $kit.toggle((data.kit || []).length > 0);
    }
    var $list = $kit.find('.fence-kit-extras');
    if (!$list.length) $list = $('<div class="fence-kit-extras"></div>').appendTo($kit);
    $list.empty();
    (data.kit || []).forEach(function (line) {
      var $line = $('<div class="fence-kit-row"><span class="fence-kit-row__name"></span><span class="fence-kit-row__value"></span></div>');
      var parts = String(line.name).split('|'), $name = $line.find('.fence-kit-row__name');
      $name.text(parts.shift().trim());
      if (parts.length) $('<small class="fence-kit-row__details"></small>').text(parts.map(function (part) { return part.trim(); }).join(' · ')).appendTo($name);
      $line.find('.fence-kit-row__value').text(String(Math.round(line.quantity * 1000) / 1000).replace('.', ',') + ' ' + line.unit);
      $list.append($line);
    });
    if ($c.attr('data-fence-main') === '1') {
      var $row = $scope.find('.form-calculator__row').first(), base = number($row.attr('data-summ-price'));
      // The embedded calculator owns the compact card's unmodified row price.
      if (!base) base = number($('.calculator-content[data-product-id="' + $c.attr('data-fence-calculator') + '"] .form-calculator__row:not(.form-calculator__clone)').first().attr('data-summ-price'));
      var total = base + add, area = number(selected($row, 'width')) * number(selected($row, 'recomend-height') || selected($row, 'height')) * number($row.find('[name="quantity"]').val() || 1);
      $scope.find('.btn-cart__text .price-new .value').text(money(total));
      var $old = $scope.find('.btn-cart__text .price-old .value').first(), oldBase = $old.attr('data-fence-base');
      if (oldBase === undefined) { oldBase = $c.data('old-base'); if (oldBase === undefined) { oldBase = number($old.text()); $c.data('old-base', oldBase); } }
      if ($old.length && number(oldBase) > 0) {
        $old.text(money(number(oldBase) + add));
        $scope.find('.calcun_m2 .old-total-value').text(money(number(oldBase) + add));
        if (area > 0) $scope.find('.calcun_m2 .old-value').text(money((number(oldBase) + add) / area));
      }
      $scope.find('.calcun_m2 .total-value').text(money(total));
      if (area > 0) $scope.find('.calcun_m2 .value').text(money(total / area));
    } else if (typeof window.updateCalculatorM2Display === 'function') window.updateCalculatorM2Display();
    $c.find('.fence-extra-status').removeClass('is-error').text(add > 0 ? 'Допълнителни елементи: ' + money(add) + ' € (включени в общата цена)' : '');
  }
  function refresh($c) {
    if (!$c.length) return;
    var state = settings($c), $scope=controlsScope($c), category=0, categoryIds=[];
    if ($c.attr('data-fence-main') !== '1') category=number($scope.find('.js-cover-select').val() || $scope.find('.buyincalculator:not([hidden])').first().attr('data-category-id'));
    priceNodes($c).each(function(){var id=number(($(this).closest('[id^="category-"]').attr('id')||'').replace('category-',''));if(id && categoryIds.indexOf(id)<0)categoryIds.push(id);});
    var sequence = ($c.data('sequence') || 0) + 1;
    $c.data('sequence', sequence);
    if (!state.mask && state.structure === 'none') { $c.data('pending', false).data('error', false); render($c, { total: 0, kit: [] }); return; }
    $c.data('pending', true).data('error', false);
    $.ajax({ url: 'index.php?route=product/fence_accessories/quote', type: 'post', dataType: 'json', data: { product_id: $c.attr('data-fence-product'), rows: rows($c), mask: state.mask, structure: state.structure, category_id: category, category_ids: categoryIds } })
      .done(function (data) { if ($c.data('sequence') !== sequence) return; $c.data('pending', false).data('error', !!data.error); if (data.error) $c.find('.fence-extra-status').addClass('is-error').text(data.error); else render($c, data); })
      .fail(function () { if ($c.data('sequence') !== sequence) return; $c.data('pending', false).data('error', true); $c.find('.fence-extra-status').addClass('is-error').text('Неуспешно изчисление. Опитайте отново.'); });
  }
  function activeControls() {
    if (lastControls && lastControls.length) return lastControls;
    var $c = $('.calculator-content.active .fence-extras');
    return $c.length ? $c : $('.main-product__form .fence-extras').first();
  }
  document.addEventListener('click', function (event) {
    var $button = $(event.target).closest('#button-cart,.as-button-cart,.js-cover-add-to-cart,.js-calculator-add-to-cart');
    if (!$button.length) return;
    var $scope = $button.closest('.calculator-content,.main-product__form');
    lastControls = $scope.find('.fence-extras').first();
    if (lastControls.length && (lastControls.data('pending') || lastControls.data('error'))) {
      event.preventDefault(); event.stopImmediatePropagation();
      if (typeof Swal !== 'undefined') Swal.fire({ icon: 'warning', text: 'Изчакайте валидно изчисление на допълнителните елементи.' });
    }
  }, true);
  $.ajaxPrefilter(function (options) {
    if (!/[?&]route=(checkout\/cart\/add|product\/calculator\/addToCart)(?:&|$)/.test(options.url)) return;
    var $c = activeControls(); if (!$c.length) return;
    var state = settings($c), suffix = $.param({ fence_mask: state.mask, fence_structure: state.structure });
    options.data = (options.data ? options.data + '&' : '') + suffix;
  });
  $(function () {
    $('.fence-extras').each(function () { var $c = $(this), initial = settings($c).structure; if (initial !== 'none') $c.data('fence-last-structure', initial); if ($c.attr('data-fence-main') === '1') $c.closest('.main-product__help').addClass('fence-options-help'); capture($c); refresh($c); });
    $(document).on('change', '.fence-extras input', function () {
      var $c = $(this).closest('.fence-extras'), state = settings($c), calc = $c.attr('data-fence-calculator');
      var last = $c.data('fence-last-structure') || null;
      if ($(this).closest('.fence-structure').length) {
        var selection = structureSelection(this.value, this.checked, last);
        state.structure = selection.value;
        last = selection.last;
      }
      $('.fence-extras[data-fence-calculator="' + calc + '"]').each(function () {
        var $other = $(this);
        $other.data('fence-last-structure', last);
        $other.find('.fence-mask-input').prop('checked', !!state.mask);
        $other.find('.fence-structure input').each(function () { this.checked = this.value === state.structure; });
        refresh($other);
      });
      selectFencePhoto($(this).hasClass('fence-mask-input') ? 'mask' : 'structure', state);
    });
    $(document).on('change selectric-change', '.main-product__form select[name^="option["],.main-product__form input[name^="option["]:checked', function () {
      var gallery=fenceGallery();if(!gallery)return;var index=linkedPhoto(gallery,$(this).val());if(index!==null&&number($(this).val())>0){gallery.$root.data('fence-photo-base',index);showPhoto(gallery,index);}
    });
    $(document).on('fence:calculated', function () { $('.calculator-content .fence-extras').each(function () { var $c = $(this); capture($c); refresh($c); }); });
    $(document).on('fence:main-calculated', function () { $('.main-product__form .fence-extras').each(function () { refresh($(this)); }); });
    $(document).on('change selectric-change', '.js-cover-select,.js-cover-product-radio', function(){var $c=$(this).closest('.calculator-content').find('.fence-extras').first();if($c.length)refresh($c);});
    $(document).on('change input blur', '.fence-profile [name="profile_length"],.fence-profile [name="quantity"]', function () { updateProfile($(this).closest('.fence-profile')); });
    $('.fence-profile').each(function () { updateProfile($(this)); });

  });
  function profileNumber(value) {
    var text = String(value == null ? '' : value).trim();
    return /^\d+(?:[.,]\d{0,3})?$/.test(text) ? Number(text.replace(',', '.')) : NaN;
  }
  function profileField($field, error) {
    $field.closest('.form-input').toggleClass('form-error', !!error);
    $field.attr('aria-invalid', error ? 'true' : 'false');
    if (error) $field.attr('title', error); else $field.removeAttr('title');
    if ($field[0] && typeof $field[0].setCustomValidity === 'function') $field[0].setCustomValidity(error || '');
  }
  function updateProfile($root) {
    var $length = $root.find('[name="profile_length"]'), $quantity = $root.find('[name="quantity"]');
    var length = profileNumber($length.val()), qty = profileNumber($quantity.val());
    var min = number($length.attr('data-min')), max = number($length.attr('data-max')), step = number($length.attr('data-step'));
    var error = '', quantityError = '', epsilon = 0.0000001;
    if (!isFinite(length) || length <= 0) error = 'Въведете валидна положителна дължина.';
    else if (length < min - epsilon) error = 'Минимална дължина: ' + min + ' m.';
    else if (max > 0 && length > max + epsilon) error = 'Максимална дължина: ' + max + ' m.';
    else if (step > 0 && Math.abs((length - min) / step - Math.round((length - min) / step)) > 0.00001) error = 'Стъпка на дължината: ' + step + ' m.';
    if (!isFinite(qty) || qty < 1 || qty > 10000 || Math.floor(qty) !== qty) quantityError = 'Въведете цял положителен брой от 1 до 10000.';
    profileField($length, error); profileField($quantity, quantityError);
    var sequence = ($root.data('sequence') || 0) + 1, previous = $root.data('profile-request');
    $root.data('sequence', sequence).data('quote', null).data('pending', false);
    $root.find('#button-cart').prop('disabled', true);
    $root.find('.fence-profile-cart-options').empty();
    $root.find('[role="status"]').text('');
    if (previous && typeof previous.abort === 'function') previous.abort();
    if (error || quantityError) return;
    $root.data('pending', true);
    var request = $.post('index.php?route=product/fence_accessories/quote', { profile_id: $root.attr('data-product-id'), length: length, quantity: qty }, null, 'json').done(function (data) {
      if ($root.data('sequence') !== sequence) return;
      $root.data('pending', false); if (data.error) { $root.find('[role="status"]').text(data.error); return; }
      var $options=$root.find('.fence-profile-cart-options').empty(); $.each(data.options,function(id,value){ $('<input>',{type:'hidden',name:'option['+id+']',value:value}).appendTo($options); }); $root.data('quote', data); $root.find('#button-cart').prop('disabled', false); $root.find('[role="status"]').text(''); $root.find('.fence-profile-rate').text(money(data.rate)); $root.find('.fence-profile-meters').text(String(data.linear_total).replace('.', ',')); $root.find('.fence-profile-total-value').text(money(data.total)+' €');
    }).fail(function () { if ($root.data('sequence') === sequence) { $root.data('pending', false); $root.find('[role="status"]').text('Неуспешно изчисление. Опитайте отново.'); } });
    $root.data('profile-request', request);
  }
}(jQuery));
