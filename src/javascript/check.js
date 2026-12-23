/* Single Update Check: adds "Check for update" to each Docker container's menu. */
(function ($) {
  var ENDPOINT = '/plugins/single.update.check/include/check.php';

  function tr(text) {
    return typeof window._ === 'function' ? window._(text) : text;
  }

  function show(title, text, type) {
    if (typeof window.swal === 'function') window.swal({title: title, text: text, type: type});
    else window.alert(title + '\n' + text);
  }

  function refresh() {
    if (typeof window.loadlist === 'function') window.loadlist();
  }

  function check(container, selector) {
    // The Version cell only exists on the Docker page, not on the Dashboard.
    var cell = $(selector).closest('tr').find('.updatecolumn');
    var before = cell.html();
    cell.html('<span style="color:#267CA8"><i class="fa fa-refresh fa-spin"></i> ' + tr('checking') + '...</span>');

    $.ajax({url: ENDPOINT, type: 'POST', data: {container: container}, dataType: 'json'})
      .done(function (reply) {
        if (reply.error) {
          cell.html(before);
          show(container, reply.error, 'error');
          return;
        }
        refresh();
        if (reply.status === 'unknown') {
          show(container, tr('Could not find out whether an update is available.'), 'warning');
        } else if (!cell.length || !reply.managed) {
          // Unraid has nowhere to show the result here, so say it.
          var ready = reply.status === 'update';
          show(container, tr(ready ? 'An update is available.' : 'Up to date.'), ready ? 'info' : 'success');
        }
      })
      .fail(function () {
        cell.html(before);
        show(container, tr('The update check failed. Reload the page and try again.'), 'error');
      });
  }

  function addItem(opts, container, selector) {
    var item = {text: tr('Check for update'), icon: 'fa-search', action: function (e) {
      e.preventDefault();
      check(container, selector);
    }};
    var update = -1, control = -1;
    for (var i = 0; i < opts.length; i++) {
      if (opts[i].icon === 'fa-cloud-download' && update < 0) update = i;
      if (/^fa-(play|stop)$/.test(opts[i].icon || '') && control < 0) control = i;
    }
    if (update >= 0) opts.splice(update + 1, 0, item);
    else if (control >= 0) opts.splice(control, 0, item, {divider: true});
    else opts.push({divider: true}, item);
  }

  $(function () {
    var original = window.addDockerContainerContext;
    if (typeof original !== 'function' || !window.context || typeof window.context.attach !== 'function') return;

    // Unraid builds the menu and hands it to context.attach. Step in for just that call,
    // so none of Unraid's own menu code has to be copied here.
    window.addDockerContainerContext = function (container) {
      var menu = window.context, attach = menu.attach;
      menu.attach = function (selector, opts) {
        if (Array.isArray(opts)) addItem(opts, container, selector);
        return attach.apply(menu, arguments);
      };
      try {
        return original.apply(this, arguments);
      } finally {
        menu.attach = attach;
      }
    };
  });
})(jQuery);
