/**
 * Contact page — inline validation for the demo request.
 * No network call: the form demonstrates the states the real endpoint would produce.
 */
(function () {
  'use strict';

  var form = document.getElementById('contactForm');
  if (!form) return;

  var submit = document.getElementById('contactSubmit');
  var success = document.querySelector('.in-success');
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    name: function (value) {
      return value.trim().length >= 2 ? '' : 'Please add your name so the reply is not “hi there”.';
    },
    email: function (value) {
      if (!value.trim()) return 'We need an email to reply to.';
      return emailPattern.test(value.trim()) ? '' : 'That email does not look complete.';
    }
  };

  function field(name) {
    return form.elements[name];
  }

  function errorNode(name) {
    return form.querySelector('[data-error-for="' + name + '"]');
  }

  function showError(name, message) {
    var input = field(name);
    var node = errorNode(name);
    if (!input || !node) return;
    input.setAttribute('aria-invalid', 'true');
    node.textContent = message;
    node.hidden = false;
  }

  function clearError(name) {
    var input = field(name);
    var node = errorNode(name);
    if (!input || !node) return;
    input.removeAttribute('aria-invalid');
    node.hidden = true;
  }

  Object.keys(rules).forEach(function (name) {
    var input = field(name);
    if (!input) return;
    input.addEventListener('input', function () {
      clearError(name);
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var invalid = [];

    Object.keys(rules).forEach(function (name) {
      var input = field(name);
      if (!input) return;
      var message = rules[name](input.value);
      if (message) {
        showError(name, message);
        invalid.push(input);
      } else {
        clearError(name);
      }
    });

    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    if (submit) {
      submit.disabled = true;
      submit.textContent = 'Sending…';
    }

    window.setTimeout(function () {
      form.reset();
      Object.keys(rules).forEach(clearError);

      if (success) {
        success.dataset.state = 'on';
        success.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }

      if (window.PDSite && window.PDSite.toast) {
        window.PDSite.toast('success', 'Request queued', 'We reply within one business day.');
      }

      if (submit) {
        submit.disabled = false;
        submit.textContent = 'Request a demo';
      }
    }, 700);
  });
})();
