(function () {
  'use strict';

  if (!window.jQuery) {
    document.getElementById('runtime-status').textContent = 'jQuery CDN yüklenemedi. Etkileşimler için internet gerekir.';
    document.querySelector('.status-panel').classList.add('error');
    return;
  }

  var $status = $('.status-panel');
  $('#runtime-status').text('jQuery ' + $.fn.jquery + ' hazır.');
  $status.addClass('ready');

  var write = function (selector, value) {
    $(selector).text(typeof value === 'string' ? value : JSON.stringify(value, null, 2));
  };

  var logLine = function ($target, line) {
    var stamp = new Date().toLocaleTimeString('tr-TR');
    $target.text('[' + stamp + '] ' + line + '\n' + $target.text()).scrollTop(0);
  };

  var syncActiveNav = function () {
    var scrollTop = $(window).scrollTop();
    var activeId = '';
    $('.demo-section').each(function () {
      if ($(this).offset().top - 120 <= scrollTop) {
        activeId = this.id;
      }
    });
    $('.section-nav a').removeClass('is-active');
    if (activeId) {
      $('.section-nav a[href="#' + activeId + '"]').addClass('is-active');
    }
  };

  $(window).on('scroll.demo resize.demo', syncActiveNav);
  syncActiveNav();

  $('.section-nav').on('click.demo', 'a', function (event) {
    event.preventDefault();
    var $target = $($(this).attr('href'));
    $('html, body').stop(true).animate({ scrollTop: $target.offset().top - 12 }, 420);
  });

  $('[data-selector]').on('click.demo', function () {
    var selector = $(this).data('selector');
    $('.selector-card, #selectors input').removeClass('is-match');
    var $matches = $(selector).addClass('is-match');
    write('#selector-output', [
      'Seçici: $(' + JSON.stringify(selector) + ')',
      'Eşleşme sayısı: ' + $matches.length,
      'Metinler: ' + $.map($matches, function (el) {
        return $.trim($(el).text()).replace(/\s+/g, ' ');
      }).join(' | ')
    ].join('\n'));
  });

  $('#family-tree').on('click.demo', '.leaf', function () {
    $('.leaf').removeClass('active');
    $(this).addClass('active');
    write('#traversal-log', 'Aktif düğüm: ' + $(this).data('node'));
  });

  $('[data-traverse]').on('click.demo', function () {
    var mode = $(this).data('traverse');
    var $active = $('.leaf.active');
    var $result;

    $('.node').removeClass('is-match');

    if (mode === 'parent') {
      $result = $active.parent();
    } else if (mode === 'closest') {
      $result = $active.closest('.group');
    } else if (mode === 'siblings') {
      $result = $active.siblings();
    } else if (mode === 'find') {
      $result = $('#family-tree').find('.special');
    } else if (mode === 'filter') {
      $result = $('.leaf').filter(':contains(a)');
    } else {
      $result = $('.leaf').eq(2);
    }

    $result.addClass('is-match');
    write('#traversal-log', mode + ' sonucu: ' + $.map($result, function (el) {
      return $.trim($(el).clone().children().remove().end().text());
    }).join(', '));
  });

  var initialDomHtml = $('#dom-stage').html();

  $('#dom-add').on('click.demo', function () {
    var count = $('#dom-stage').data('created') + 1;
    $('#dom-stage')
      .data('created', count)
      .append('<p class="dom-item" data-score="' + (count * 5) + '">append ile eklenen #' + count + '</p>');
    write('#dom-log', 'append(): yeni öğe eklendi. data-created=' + count);
  });

  $('#dom-prepend').on('click.demo', function () {
    $('#dom-stage').prepend('<p class="dom-item" data-score="21">prepend ile başa eklendi</p>');
    write('#dom-log', 'prepend(): öğe listenin başına geldi.');
  });

  $('#dom-wrap').on('click.demo', function () {
    $('.dom-item').first().wrap('<div class="dom-wrap"></div>');
    write('#dom-log', 'wrap(): ilk öğe sarmalandı.');
  });

  $('#dom-clone').on('click.demo', function () {
    var $clone = $('.dom-item').last().clone().text('clone ile çoğaltıldı').attr('data-clone', 'true');
    $('#dom-stage').append($clone);
    write('#dom-log', 'clone(): son öğe kopyalandı ve attr(data-clone) eklendi.');
  });

  $('#dom-style').on('click.demo', function () {
    $('.dom-item').toggleClass('is-match').css({
      transform: 'translateX(4px)',
      transition: 'transform 180ms ease'
    });
    write('#dom-log', 'toggleClass() + css(): görsel durum değişti.');
  });

  $('#dom-apply').on('click.demo', function () {
    var text = $('#dom-text').val();
    var color = $('#dom-color').val();
    var $first = $('.dom-item').first();
    $first.text(text).attr('title', text).data('edited', true).css('border-color', color);
    write('#dom-log', {
      text: $first.text(),
      title: $first.attr('title'),
      scoreData: $first.data('score'),
      editedData: $first.data('edited'),
      color: color
    });
  });

  $('#dom-reset').on('click.demo', function () {
    $('#dom-stage').html(initialDomHtml).data('created', 0);
    write('#dom-log', 'DOM sahnesi ilk haline döndü.');
  });

  var $eventLog = $('#event-log');

  $('#event-board').on('click.demo', '.event-chip', function (event) {
    event.preventDefault();
    var $chip = $(this);
    var next = Number($chip.data('count')) + 1;
    $chip.data('count', next).text('Delegated click #' + next);
    logLine($eventLog, '.on() delegation: ' + $chip.text());
  });

  $('#event-add').on('click.demo', function () {
    $('<button class="event-chip" data-count="0">Sonradan eklendi</button>').appendTo('#event-board');
    logLine($eventLog, 'Yeni chip eklendi; delegated handler otomatik çalışır.');
  });

  $('#event-once').one('click.demo', function () {
    logLine($eventLog, '.one(): bu mesaj yalnızca bir kez yazılır.');
    $(this).text('one() kullanıldı');
  });

  $('#event-board').on('demo:flash.demo', '.event-chip', function () {
    $(this).addClass('flash').delay(320).queue(function (next) {
      $(this).removeClass('flash');
      next();
    });
  });

  $('#event-trigger').on('click.demo', function () {
    $('.event-chip').trigger('demo:flash');
    logLine($eventLog, '.trigger("demo:flash") özel event gönderdi.');
  });

  $('#event-off').on('click.demo', function () {
    $('#event-board, #event-add, #event-trigger').off('.demo');
    logLine($eventLog, '.off(".demo") namespace altındaki handlerları kaldırdı.');
  });

  $('#fx-toggle').on('click.demo', function () {
    $('#effect-box').toggle(220);
    write('#fx-log', 'toggle(220) çalıştı.');
  });

  $('#fx-fade').on('click.demo', function () {
    $('#effect-box').fadeToggle(260);
    write('#fx-log', 'fadeToggle(260) çalıştı.');
  });

  $('#fx-slide').on('click.demo', function () {
    $('#effect-box').slideToggle(280);
    write('#fx-log', 'slideToggle(280) çalıştı.');
  });

  $('#fx-animate').on('click.demo', function () {
    $('#effect-box').stop(true).show().animate({
      left: '70%',
      top: 8,
      width: 108,
      height: 108,
      opacity: 0.78
    }, 460).animate({
      left: 8,
      top: 28,
      width: 88,
      height: 88,
      opacity: 1
    }, 460);
    write('#fx-log', 'animate(): iki aşamalı hareket kuyruğa alındı.');
  });

  $('#fx-queue').on('click.demo', function () {
    $('#effect-box')
      .queue(function (next) {
        $(this).text('Q1').css('background', '#247c6d');
        next();
      })
      .delay(300)
      .queue(function (next) {
        $(this).text('Q2').css('background', '#6853b8');
        next();
      })
      .delay(300)
      .queue(function (next) {
        $(this).text('FX').css('background', '#d94f34');
        next();
      });
    write('#fx-log', 'queue() + delay() ile özel animasyon sırası çalışıyor.');
  });

  $('#fx-stop').on('click.demo', function () {
    $('#effect-box').stop(true, true);
    write('#fx-log', 'stop(true, true): kuyruk temizlendi.');
  });

  var renderUsers = function (users) {
    $('#ajax-results').empty();
    $.each(users, function (_, user) {
      $('<article>')
        .append($('<strong>').text(user.name))
        .append($('<p>').text(user.email || user.role || 'Mock kullanıcı'))
        .appendTo('#ajax-results');
    });
  };

  $('#ajax-live').on('click.demo', function () {
    write('#ajax-log', 'İstek gönderiliyor...');
    $.ajax({
      url: 'https://jsonplaceholder.typicode.com/users',
      method: 'GET',
      data: { _limit: 3 },
      dataType: 'json',
      timeout: 6000
    }).done(function (users, textStatus, jqXHR) {
      renderUsers(users.slice(0, 3));
      write('#ajax-log', {
        api: '$.ajax',
        status: textStatus,
        httpStatus: jqXHR.status,
        count: users.length
      });
    }).fail(function (jqXHR, textStatus) {
      write('#ajax-log', '$.ajax fail(): ' + textStatus + '\nİnternet veya CORS engeli olabilir; Mock Deferred deneyin.');
    });
  });

  $('#ajax-mock').on('click.demo', function () {
    var requestA = $.Deferred();
    var requestB = $.Deferred();

    window.setTimeout(function () {
      requestA.resolve([{ name: 'Mock Ada', role: 'Deferred A' }]);
    }, 260);
    window.setTimeout(function () {
      requestB.resolve([{ name: 'Mock Linus', role: 'Deferred B' }]);
    }, 420);

    $.when(requestA.promise(), requestB.promise()).done(function (a, b) {
      var merged = a.concat(b);
      renderUsers(merged);
      write('#ajax-log', {
        api: '$.Deferred + $.when',
        merged: merged
      });
    });
  });

  $('#ajax-error').on('click.demo', function () {
    var dfd = $.Deferred();
    dfd.promise().done(function () {
      write('#ajax-log', 'Bu akışta done çalışmamalı.');
    }).fail(function (reason) {
      write('#ajax-log', {
        api: 'Deferred.fail',
        reason: reason,
        handled: true
      });
    }).always(function () {
      $('#ajax-results').html('<article><strong>always()</strong><p>Başarı veya hata sonunda temizlik yapılır.</p></article>');
    });
    dfd.reject('Planlı hata örneği');
  });

  $('#ajax-param').on('click.demo', function () {
    var query = $.param({
      filter: 'jquery',
      tags: ['ajax', 'deferred'],
      page: 2
    });
    write('#ajax-log', '$.param(): ' + query);
  });

  $('#profile-form').on('submit.demo', function (event) {
    event.preventDefault();
    var serialized = $(this).serializeArray();
    write('#form-log', serialized);
  });

  $('#form-fill').on('click.demo', function () {
    $('#profile-form [name="name"]').val('Elif');
    $('#profile-form [name="role"]').val('Full-stack');
    write('#form-log', 'val(): alanlar programatik dolduruldu.');
  });

  $('#form-disable').on('click.demo', function () {
    var $role = $('#profile-form [name="role"]');
    $role.prop('disabled', !$role.prop('disabled'));
    write('#form-log', 'prop("disabled"): ' + $role.prop('disabled'));
  });

  var utilityItems = function () {
    return $('#utility-list span').map(function () {
      return {
        name: $(this).text(),
        score: Number($(this).data('score'))
      };
    }).get();
  };

  $('#util-each').on('click.demo', function () {
    var lines = [];
    $.each(utilityItems(), function (index, item) {
      lines.push(index + ': ' + item.name + ' = ' + item.score);
    });
    write('#utility-log', lines.join('\n'));
  });

  $('#util-map').on('click.demo', function () {
    write('#utility-log', $.map(utilityItems(), function (item) {
      return item.name.toUpperCase() + '(' + item.score + ')';
    }).join(', '));
  });

  $('#util-grep').on('click.demo', function () {
    write('#utility-log', $.grep(utilityItems(), function (item) {
      return item.score >= 7;
    }));
  });

  $('#util-extend').on('click.demo', function () {
    var defaults = { theme: { color: 'teal', density: 'normal' }, ajax: false };
    var options = { theme: { density: 'compact' }, ajax: true };
    write('#utility-log', $.extend(true, {}, defaults, options));
  });

  $('#util-callbacks').on('click.demo', function () {
    var messages = [];
    var callbacks = $.Callbacks('memory unique');
    callbacks.add(function (value) {
      messages.push('A aldı: ' + value);
    });
    callbacks.fire('ilk veri');
    callbacks.add(function (value) {
      messages.push('B sonradan eklendi ama memory ile aldı: ' + value);
    });
    write('#utility-log', messages.join('\n'));
  });

  $.fn.badgeify = function (options) {
    var settings = $.extend({
      label: 'jQ',
      tone: '#247c6d'
    }, options);

    return this.each(function () {
      var $item = $(this);
      $item.find('.jq-badge').remove();
      $('<span class="jq-badge">')
        .text(settings.label)
        .css('background-color', settings.tone)
        .appendTo($item);
      $item.data('badgeified', true);
    });
  };

  $('#plugin-run').on('click.demo', function () {
    $('.badge-target')
      .badgeify({ label: 'plugin', tone: '#6853b8' })
      .addClass('is-match');
    write('#plugin-log', 'Plugin $.fn üzerinde tanımlandı, each() ile tüm hedeflere uygulandı ve zincirleme addClass() çalıştı.');
  });

  $('#plugin-destroy').on('click.demo', function () {
    $('.badge-target').removeClass('is-match').removeData('badgeified').find('.jq-badge').remove();
    write('#plugin-log', 'removeData() + find().remove(): plugin izi temizlendi.');
  });

  var measure = function () {
    var $box = $('#measure-box');
    write('#measure-log', {
      width: $box.width(),
      height: $box.height(),
      innerWidth: $box.innerWidth(),
      outerWidth: $box.outerWidth(),
      position: $box.position(),
      offset: $box.offset(),
      stageScrollTop: $('#layout-stage').scrollTop(),
      windowWidth: $(window).width()
    });
  };

  $('#measure-read').on('click.demo', measure);
  $('#measure-scroll').on('click.demo', function () {
    $('#layout-stage').animate({ scrollTop: 110, scrollLeft: 180 }, 350, measure);
  });
  $(window).on('resize.measure', measure);
})();
