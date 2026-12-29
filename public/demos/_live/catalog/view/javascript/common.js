function getURLVar(key) {
	var value = [];

	var query = String(document.location).split('?');

	if (query[1]) {
		var part = query[1].split('&');

		for (i = 0; i < part.length; i++) {
			var data = part[i].split('=');

			if (data[0] && data[1]) {
				value[data[0]] = data[1];
			}
		}

		if (value[key]) {
			return value[key];
		} else {
			return '';
		}
	} else { 			// Изменения для seo_url OpenCart 3x
		var query = String(document.location.pathname).split('/');
		if (query[query.length - 1] == 'cart') value['route'] = 'checkout/cart';
		if (query[query.length - 1] == 'checkout') value['route'] = 'checkout/checkout';
		
		if (value[key]) {
			return value[key];
		} else {
			return '';
		}
	}
}
window.onpageshow = function(event) {
    cart.updateQuantity();
};
$(document).ready(function() {
 
 


	// Load more
	$('.load-more').click(function(){
		page = parseInt($(this).attr('data-page'));
		count_page = parseInt($(this).attr('data-count-page'));
		url = $(this).attr('data-url');
		
		type_page = $(this).attr('type-page');
		
		if (type_page == 'category' || type_page == 'orders') {
			ajax_url = url + '?page=' + (page + 1);
		} else {
			ajax_url = url + '&page=' + (page + 1);
		}
		
		$.ajax({
			url: ajax_url,
			type: 'post',
			dataType: 'html',
			beforeSend: function() {
				$('.load-more').addClass('loading-btn');
			},
			complete: function() {
				$('.load-more').removeClass('loading-btn');
			}, 
			success: function(data) {
				$('.load-more').attr('data-page', page + 1);
				
				$data = $(data);
                                
                                var sscroll =  $(document).scrollTop() ;
                                
                                
				if($('.load-more').attr('data-type-page') == 'blog') {
					$container = $('.blog > .row');
					$container.append($data.find('.blog > .row > *'));
				} else if($('.load-more').attr('data-type-page') == 'review') {
					$container = $('.reviews > .row');
					$container.append($data.find('.reviews > .row > *'));
				} else if($('.load-more').attr('data-type-page') == 'gallery') {
					$container = $('.gallery > .row');
					$container.append($data.find('.gallery > .row > *'));
				}else if($('.load-more').attr('data-type-page') == 'orders') {
					$container = $('.order-list > .oddata');
					$container.append($data.find('.order-list > .oddata > *'));
				} else {
					$container = $('.catalog > .row');
					$container.append($data.find('.catalog > .row > *'));
				}
				$(document).scrollTop(sscroll) ;

				 $container_pagination = $('.paginationpp');
				  $container_pagination.html($data.find('.paginationpp > *'));

				
				if ((page + 1) >= count_page){
					$('.load-more').parent().remove();
				}
			}
		});
	});

	// Highlight any found errors
	$('.text-danger').each(function() {
		var element = $(this).parent().parent();

		if (element.hasClass('form-group')) {
			element.addClass('has-error');
		}
	});

	// Currency
	$('#form-currency .currency-select').on('click', function(e) {
		e.preventDefault();

		$('#form-currency input[name=\'code\']').val($(this).attr('name'));

		$('#form-currency').submit();
	});

	// Language
	$('.form-language .lang-item__link').on('click', function(e) {
		e.preventDefault();
		var targetForm = $(this).parents('.form-language');
		targetForm.find('input[name=\'code\']').val($(this).attr('name'));

		targetForm.submit();
	});

	/* Search */
	$('#search input[name="search"]').parent().find('button').on('click', function() {
		var url = $('base').attr('href') + 'index.php?route=product/search';

		var value = $(this).closest('#search').find('input[name=\'search\']').val();

		if (value) {
			url += '&search=' + encodeURIComponent(value);
		}

		location = url;
	});

	$('body').on('keydown','#search input[name=\'search\']',function(e) {
		if (e.keyCode == 13) {
			$(this).closest('#search').find('button').trigger('click');
		}
	});

	// $('#search input[name=\'search\']').parent().find('button').on('click', function() {
	// 	var url = $('base').attr('href') + 'index.php?route=product/search';
	//
	// 	var value = $('header #search input[name=\'search\']').val();
	//
	// 	if (value) {
	// 		url += '&search=' + encodeURIComponent(value);
	// 	}
	//
	// 	location = url;
	// });
	//
	// $('#search input[name=\'search\']').on('keydown', function(e) {
	// 	if (e.keyCode == 13) {
	// 		$('header #search input[name=\'search\']').parent().find('button').trigger('click');
	// 	}
	// });

	// Menu
	$('#menu .dropdown-menu').each(function() {
		var menu = $('#menu').offset();
		var dropdown = $(this).parent().offset();

		var i = (dropdown.left + $(this).outerWidth()) - (menu.left + $('#menu').outerWidth());

		if (i > 0) {
			$(this).css('margin-left', '-' + (i + 10) + 'px');
		}
	});

	// Product List
	$('#list-view').click(function() {
		$('#content .product-grid > .clearfix').remove();

		$('#content .row > .product-grid').attr('class', 'product-layout product-list col-xs-12');
		$('#grid-view').removeClass('active');
		$('#list-view').addClass('active');

		localStorage.setItem('display', 'list');
	});

	// Product Grid
	$('#grid-view').click(function() {
		// What a shame bootstrap does not take into account dynamically loaded columns
		var cols = $('#column-right, #column-left').length;

		if (cols == 2) {
			$('#content .product-list').attr('class', 'product-layout product-grid col-lg-6 col-md-6 col-sm-12 col-xs-12');
		} else if (cols == 1) {
			$('#content .product-list').attr('class', 'product-layout product-grid col-lg-4 col-md-4 col-sm-6 col-xs-12');
		} else {
			$('#content .product-list').attr('class', 'product-layout product-grid col-lg-3 col-md-3 col-sm-6 col-xs-12');
		}

		$('#list-view').removeClass('active');
		$('#grid-view').addClass('active');

		localStorage.setItem('display', 'grid');
	});

	if (localStorage.getItem('display') == 'list') {
		$('#list-view').trigger('click');
		$('#list-view').addClass('active');
	} else {
		$('#grid-view').trigger('click');
		$('#grid-view').addClass('active');
	}

	// Checkout
	$(document).on('keydown', '#collapse-checkout-option input[name=\'email\'], #collapse-checkout-option input[name=\'password\']', function(e) {
		if (e.keyCode == 13) {
			$('#collapse-checkout-option #button-login').trigger('click');
		}
	});

	// tooltips on hover
	$('[data-toggle=\'tooltip\']').tooltip({container: 'body'});

	// Makes tooltips work on ajax generated content
	$(document).ajaxStop(function() {
		$('[data-toggle=\'tooltip\']').tooltip({container: 'body'});
	});
        

 $(document).on('click', '.ncart-recommended__tab', function () {
    var type = $(this).data('cart-recommended-type-id');
    var $wrap = $(this).closest('.ncart-recommended');

    $wrap.find('.ncart-recommended__tab').removeClass('is-active');
    $(this).addClass('is-active');

    $wrap.find('.ncart-recommended-card').each(function () {
        $(this).toggle(!type || String($(this).data('cart-recommended-type-id')) === String(type));
    });
}); 
        
});

// Cart add remove functions

function updatecartajax() {
  
  
$.ajax({
    url: 'index.php?route=common/cart/info',
    success: function(popupdatacart) {
        var $popup = $('#popup-cart .popup-cart__wrapper');
        var $data = $(popupdatacart);

        if (
            $data.find('.empty-popup').length ||
            $popup.find('.empty-popup').length ||
            !$data.find('.recomprodscart').length ||
            !$popup.find('.recomprodscart').length
        ) {
            $popup.load('index.php?route=common/cart/info .popup-cart__wrapper > *');
            return;
        }

        $popup.find('.popup-cart__content .simplebar-content').html($data.find('.popup-cart__content').html());
        $popup.find('.ncart-recommended__list .simplebar-content').html($data.find('.ncart-recommended__list').html());

        $popup.find('.ncart-recommended__title').html($data.find('.ncart-recommended__title').html());
        $popup.find('.ncart-recommended__tabs').html($data.find('.ncart-recommended__tabs').html());

        $popup.find('#cart-total').html($data.find('#cart-total').html());
        $popup.find('.popup-cart__bottom').html($data.find('.popup-cart__bottom').html());
    }
});
 

}

	 

var cart = {
	'add': function(product_id, quantity) {
		$.ajax({
			url: 'index.php?route=checkout/cart/add',
			type: 'post',
			data: 'product_id=' + product_id + '&quantity=' + (typeof(quantity) != 'undefined' ? quantity : 1),
			dataType: 'json',
			beforeSend: function() {
				//$('#cart > button').button('loading');
			},
			complete: function() {
				//$('#cart > button').button('reset');
			},
			success: function(json) {
				$('.alert-dismissible, .text-danger').remove();

				if (json['redirect']) {
					location = json['redirect'];
				}

				if (json['success']) {
                    $('#popup-cart .popup-cart__wrapper').load('index.php?route=common/cart/info .popup-cart__wrapper > *');
                    $('.btn--icon-cart').trigger('click');
			        // $.fancybox.open({
			        //     type: 'inline',
			        //     src: '#popup-cart'
			        // });

			        $('.product-counter').text(json['total']);
				}
			},
			error: function(xhr, ajaxOptions, thrownError) {
				//alert(thrownError + "\r\n" + xhr.statusText + "\r\n" + xhr.responseText);
			}
		});
	},
	'addrecom': function(product_id, quantity) {
		$.ajax({
			url: 'index.php?route=checkout/cart/add',
			type: 'post',
			data: 'product_id=' + product_id + '&addrecom&quantity=' + (typeof(quantity) != 'undefined' ? quantity : 1),
			dataType: 'json',
			beforeSend: function() {
				 
			},
			complete: function() {
				 
			},
			success: function(json) { 
				if (json['redirect']) {
					location = json['redirect'];
				}

				if (json['success']) {
                                         updatecartajax();
				}
			},
			error: function(xhr, ajaxOptions, thrownError) {
				//alert(thrownError + "\r\n" + xhr.statusText + "\r\n" + xhr.responseText);
			}
		});
	},
	'update': function(key, quantity) {
		$.ajax({
			url: 'index.php?route=checkout/cart/edit',
			type: 'post',
			data: 'key=' + key + '&quantity=' + (typeof(quantity) != 'undefined' ? quantity : 1),
			dataType: 'json',
			beforeSend: function() {
				//$('#cart > button').button('loading');
			},
			complete: function() {
				//$('#cart > button').button('reset');
			},
			success: function(json) {

				// Need to set timeout otherwise it wont update the total
				setTimeout(function () {
					$('.product-counter').text(json['total']);
				}, 100);

				if (getURLVar('route') == 'checkout/cart' || getURLVar('route') == 'checkout/checkout') {
					location = 'index.php?route=checkout/cart';
				} else {
					$('#popup-cart .popup-cart__wrapper').load('index.php?route=common/cart/info .popup-cart__wrapper > *');
			        $.fancybox.open({
			            type: 'inline',
			            src: '#popup-cart'
			        });
				}
			},
			error: function(xhr, ajaxOptions, thrownError) {
			//	alert(thrownError + "\r\n" + xhr.statusText + "\r\n" + xhr.responseText);
			}
		});
	},
	'updateQuantity': function(key, quantity) {
		$.ajax({
			url: 'index.php?route=checkout/cart/ajaxEdit',
			type: 'post',
			data: 'key=' + key + '&quantity=' + (typeof(quantity) != 'undefined' ? quantity : 1),
			dataType: 'json',
			beforeSend: function() {
			},
			complete: function() {
			},
			success: function(json) {
				// Need to set timeout otherwise it wont update the total
				if (json['total']) {
					setTimeout(function () {
						$('.product-counter').text(json['total']);
					}, 100);
				}

				if (getURLVar('route') == 'checkout/cart' || getURLVar('route') == 'checkout/checkout') {
					location = 'index.php?route=checkout/cart';
				} else {
					
                                  updatecartajax();

                                 
// $.fancybox.open({
			        //     type: 'inline',
			        //     src: '#popup-cart'
			        // });
				}
			},
			error: function(xhr, ajaxOptions, thrownError) {
				//alert(thrownError + "\r\n" + xhr.statusText + "\r\n" + xhr.responseText);
			}
		});
	},
	'remove': function(key) {
		$.ajax({
			url: 'index.php?route=checkout/cart/remove',
			type: 'post',
			data: 'key=' + key,
			dataType: 'json',
			beforeSend: function() {
				//$('#cart > button').button('loading');
			},
			complete: function() {
				//$('#cart > button').button('reset');
			},
			success: function(json) {
				// Need to set timeout otherwise it wont update the total
				setTimeout(function () {
					$('.product-counter').text(json['total']);
				}, 100);

				if (getURLVar('route') == 'checkout/cart' || getURLVar('route') == 'checkout/checkout') {
					location = 'index.php?route=checkout/cart';
				} else {
					updatecartajax();
			        // $.fancybox.open({
			        //     type: 'inline',
			        //     src: '#popup-cart'
			        // });

				}
			},
			error: function(xhr, ajaxOptions, thrownError) {
			//	alert(thrownError + "\r\n" + xhr.statusText + "\r\n" + xhr.responseText);
			}
		});
	}
}

var voucher = {
	'add': function() {

	},
	'remove': function(key) {
		$.ajax({
			url: 'index.php?route=checkout/cart/remove',
			type: 'post',
			data: 'key=' + key,
			dataType: 'json',
			beforeSend: function() {
				$('#cart > button').button('loading');
			},
			complete: function() {
				$('#cart > button').button('reset');
			},
			success: function(json) {
				// Need to set timeout otherwise it wont update the total
				setTimeout(function () {
					$('#cart > button').html('<span id="cart-total"><i class="fa fa-shopping-cart"></i> ' + json['total'] + '</span>');
				}, 100);

				if (getURLVar('route') == 'checkout/cart' || getURLVar('route') == 'checkout/checkout') {
					location = 'index.php?route=checkout/cart';
				} else {
					$('#cart > ul').load('index.php?route=common/cart/info ul li');
				}
			},
			error: function(xhr, ajaxOptions, thrownError) {
				//alert(thrownError + "\r\n" + xhr.statusText + "\r\n" + xhr.responseText);
			}
		});
	}
}

var wishlist = {
	'add': function(product_id) {
		var that = $(event.target);
		$.ajax({
			url: 'index.php?route=account/wishlist/add',
			type: 'post',
			data: 'product_id=' + product_id,
			dataType: 'json',
			success: function(json) {

				if (json['redirect']) {
					location = json['redirect'];
				}

                Swal.fire({
                        title: json['title'],
                        html: json['success'],
                        type: "success",
                        showCancelButton: true,
                        // confirmButtonClass: "btn-danger",
                        confirmButtonText: json['confirm'],
                        cancelButtonText: json['cancel'],
                        closeOnConfirm: false,
                        reverseButtons: true,
                        closeOnCancel: true,
                        customClass: {
                            confirmButton: 'btn-swal-confirm',
                            cancelButton: 'btn-swal-cancel',
                        },
                    }
                ).then((result) => {
                    if (result.isConfirmed) {
                        swal.close();
                        window.location = json['list_link'];
                    }
                });

				if(json['wishlist_status']){
					$(that).closest('.products-item__link').addClass('active');
				}else{
					$(that).closest('.products-item__link').removeClass('active');
				}

				$('#wishlist-total').html(json['total']);
			},
			error: function(xhr, ajaxOptions, thrownError) {
				//alert(thrownError + "\r\n" + xhr.statusText + "\r\n" + xhr.responseText);
			}
		});
	},
	'remove': function() {

	}
}

var compare = {
	'add': function(product_id) {
		$.ajax({
			url: 'index.php?route=product/compare/add',
			type: 'post',
			data: 'product_id=' + product_id,
			dataType: 'json',
			success: function(json) {
				$('.alert-dismissible').remove();

				if (json['success']) {
                    // Swal.fire({
                    //     icon: 'success',
                    //     html: '<div>' + json['success'] + '</div>',
                    //     showConfirmButton: true,
                    //     timer: 2500
                    // });

                    Swal.fire({
                            title: json['title'],
                            html: json['success'],
                            type: "success",
                            showCancelButton: true,
                            // confirmButtonClass: "btn-danger",
                            confirmButtonText: json['confirm'],
                            cancelButtonText: json['cancel'],
                            closeOnConfirm: false,
                            reverseButtons: true,
                            closeOnCancel: true,
                            customClass: {
                                confirmButton: 'btn-swal-confirm',
                                cancelButton: 'btn-swal-cancel',
                            },
                        }
                    ).then((result) => {
                        if (result.isConfirmed) {
                            swal.close();
                            window.location = json['redirect'];
                        }
                    });


					// $('#compare-total').html(json['total']);
					// $('html, body').animate({ scrollTop: 0 }, 'slow');
				}
			},
			error: function(xhr, ajaxOptions, thrownError) {
				//alert(thrownError + "\r\n" + xhr.statusText + "\r\n" + xhr.responseText);
			}
		});
	},
	'remove': function() {

	}
}

/* Agree to Terms */
$(document).delegate('.agree', 'click', function(e) {
	e.preventDefault();

	$('#modal-agree').remove();

	var element = this;

	$.ajax({
		url: $(element).attr('href'),
		type: 'get',
		dataType: 'html',
		success: function(data) {
			html  = '<div id="modal-agree" class="modal">';
			html += '  <div class="modal-dialog">';
			html += '    <div class="modal-content">';
			html += '      <div class="modal-header">';
			html += '        <button type="button" class="close" data-dismiss="modal" aria-hidden="true">&times;</button>';
			html += '        <h4 class="modal-title">' + $(element).text() + '</h4>';
			html += '      </div>';
			html += '      <div class="modal-body">' + data + '</div>';
			html += '    </div>';
			html += '  </div>';
			html += '</div>';

			$('body').append(html);

			$('#modal-agree').modal('show');
		}
	});
});

// Autocomplete */
(function($) {
	$.fn.autocomplete = function(option) {
		return this.each(function() {
			this.timer = null;
			this.items = new Array();

			$.extend(this, option);

			$(this).attr('autocomplete', 'off');

			// Focus
			$(this).on('focus', function() {
				this.request();
			});

			// Blur
			$(this).on('blur', function() {
				setTimeout(function(object) {
					object.hide();
				}, 200, this);
			});

			// Keydown
			$(this).on('keydown', function(event) {
				switch(event.keyCode) {
					case 27: // escape
						this.hide();
						break;
					default:
						this.request();
						break;
				}
			});

			// Click
			this.click = function(event) {
				event.preventDefault();

				value = $(event.target).parent().attr('data-value');

				if (value && this.items[value]) {
					this.select(this.items[value]);
				}
			}

			// Show
			this.show = function() {
				var pos = $(this).position();

				$(this).siblings('ul.dropdown-menu').css({
					top: pos.top + $(this).outerHeight(),
					left: pos.left
				});

				$(this).siblings('ul.dropdown-menu').show();
			}

			// Hide
			this.hide = function() {
				$(this).siblings('ul.dropdown-menu').hide();
			}

			// Request
			this.request = function() {
				clearTimeout(this.timer);

				this.timer = setTimeout(function(object) {
					object.source($(object).val(), $.proxy(object.response, object));
				}, 200, this);
			}

			// Response
			this.response = function(json) {
				html = '';

				if (json.length) {
					for (i = 0; i < json.length; i++) {
						this.items[json[i]['value']] = json[i];
					}

					for (i = 0; i < json.length; i++) {
						if (!json[i]['category']) {
							html += '<li data-value="' + json[i]['value'] + '"><a href="#">' + json[i]['label'] + '</a></li>';
						}
					}

					// Get all the ones with a categories
					var category = new Array();

					for (i = 0; i < json.length; i++) {
						if (json[i]['category']) {
							if (!category[json[i]['category']]) {
								category[json[i]['category']] = new Array();
								category[json[i]['category']]['name'] = json[i]['category'];
								category[json[i]['category']]['item'] = new Array();
							}

							category[json[i]['category']]['item'].push(json[i]);
						}
					}

					for (i in category) {
						html += '<li class="dropdown-header">' + category[i]['name'] + '</li>';

						for (j = 0; j < category[i]['item'].length; j++) {
							html += '<li data-value="' + category[i]['item'][j]['value'] + '"><a href="#">&nbsp;&nbsp;&nbsp;' + category[i]['item'][j]['label'] + '</a></li>';
						}
					}
				}

				if (html) {
					this.show();
				} else {
					this.hide();
				}

				$(this).siblings('ul.dropdown-menu').html(html);
			}

			$(this).after('<ul class="dropdown-menu"></ul>');
			$(this).siblings('ul.dropdown-menu').delegate('a', 'click', $.proxy(this.click, this));

		});
	}
})(window.jQuery);
 
  



