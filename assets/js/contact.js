/* ==========================================================================
   Flowbase — Contact form
   Front-end validation only. Messages stay in the browser unless an endpoint
   is configured with:
     <meta name="flowbase-form-endpoint" content="https://your-endpoint.example">
   ========================================================================== */

(function () {
  "use strict";

  var form = document.querySelector("[data-contact-form]");

  if (!form) {
    return;
  }

  var endpointMeta = document.querySelector('meta[name="flowbase-form-endpoint"]');
  var endpoint = "";

  if (endpointMeta) {
    endpoint = (endpointMeta.getAttribute("content") || "").trim();
  }

  if (!endpoint && typeof form.dataset.endpoint === "string") {
    endpoint = form.dataset.endpoint.trim();
  }

  var status = form.querySelector("[data-form-status]");
  var submitButton = form.querySelector("[data-submit]");
  var submitLabel = form.querySelector("[data-submit-label]");
  var messageField = form.elements.namedItem("message");
  var messageCount = form.querySelector("[data-message-count]");
  var modeNote = form.querySelector("[data-form-mode-note]");
  var topicField = form.elements.namedItem("topic");
  var defaultLabel = submitLabel ? submitLabel.textContent : "Send message";

  if (modeNote) {
    modeNote.textContent = endpoint
      ? "Endpoint configured: this form will send your message as JSON to the configured form endpoint."
      : "Demo mode: no endpoint is configured, so nothing will be sent.";
  }

  var fields = {
    name: form.elements.namedItem("name"),
    email: form.elements.namedItem("email"),
    teamSize: form.elements.namedItem("teamSize"),
    topic: form.elements.namedItem("topic"),
    message: form.elements.namedItem("message"),
    consent: form.elements.namedItem("consent")
  };

  var validators = {
    name: function (field) {
      var value = field.value.trim();
      if (!value) {
        return "Enter your name.";
      }
      if (value.length < 2) {
        return "Enter at least 2 characters for your name.";
      }
      if (value.length > 80) {
        return "Keep your name under 80 characters.";
      }
      return "";
    },
    email: function (field) {
      var value = field.value.trim();
      if (!value) {
        return "Enter your email address.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(value)) {
        return "That email address does not look right. Check for typos.";
      }
      if (value.length > 254) {
        return "That email address is too long.";
      }
      return "";
    },
    teamSize: function () {
      return "";
    },
    topic: function (field) {
      return field.value ? "" : "Choose a topic.";
    },
    message: function (field) {
      var value = field.value.trim();
      if (!value) {
        return "Add a short message.";
      }
      if (value.length < 20) {
        return "Add a little more detail (at least 20 characters).";
      }
      if (value.length > 1200) {
        return "Keep your message under 1,200 characters.";
      }
      return "";
    },
    consent: function (field) {
      return field.checked
        ? ""
        : "Please confirm you understand this is a demo form.";
    }
  };

  var fieldNames = Object.keys(fields);

  function getErrorElement(fieldName) {
    return form.querySelector('[data-error-for="' + fieldName + '"]');
  }

  function setFieldError(fieldName, message) {
    var field = fields[fieldName];
    var errorEl = getErrorElement(fieldName);

    if (!field || !errorEl) {
      return;
    }

    var textEl = errorEl.querySelector("span");
    if (textEl) {
      textEl.textContent = message;
    }
    errorEl.hidden = !message;

    if (message) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
  }

  function validateField(fieldName) {
    var field = fields[fieldName];
    var validator = validators[fieldName];

    if (!field || !validator) {
      return "";
    }

    var message = validator(field);
    setFieldError(fieldName, message);
    return message;
  }

  function validateAll() {
    var firstInvalid = null;

    fieldNames.forEach(function (name) {
      var message = validateField(name);
      if (message && !firstInvalid) {
        firstInvalid = fields[name];
      }
    });

    return firstInvalid;
  }

  function clearErrors() {
    fieldNames.forEach(function (name) {
      setFieldError(name, "");
    });
  }

  function updateMessageCount() {
    if (!messageField || !messageCount) {
      return;
    }

    var length = messageField.value.length;
    messageCount.textContent = length + " / 1,200";
    messageCount.classList.toggle("is-near", length >= 1100);
  }

  function hideStatus() {
    if (!status) {
      return;
    }
    status.hidden = true;
    status.className = "form-status";
  }

  function showStatus(kind, title, message) {
    if (!status) {
      return;
    }

    var titleEl = status.querySelector("[data-status-title]");
    var textEl = status.querySelector("[data-status-text]");
    var iconUse = status.querySelector("use");
    var isPositive = kind === "success" || kind === "demo";

    status.className = "form-status form-status--" + kind;
    status.hidden = false;

    if (titleEl) {
      titleEl.textContent = title;
    }
    if (textEl) {
      textEl.textContent = message;
    }
    if (iconUse) {
      iconUse.setAttribute("href", isPositive ? "#i-check-circle" : "#i-alert");
    }

    status.focus({ preventScroll: false });
  }

  function setLoading(loading) {
    if (!submitButton) {
      return;
    }

    submitButton.disabled = loading;
    submitButton.classList.toggle("is-loading", loading);
    submitButton.setAttribute("aria-busy", String(loading));

    if (submitLabel) {
      if (loading) {
        submitLabel.textContent = endpoint ? "Sending..." : "Validating...";
      } else {
        submitLabel.textContent = defaultLabel;
      }
    }
  }

  function delay(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  function buildPayload() {
    return {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      teamSize: fields.teamSize.value || "Not specified",
      topic: fields.topic.value,
      message: fields.message.value.trim(),
      consent: fields.consent.checked,
      source: "flowbase-portfolio"
    };
  }

  /* Live re-validation after the first submit attempt. */
  form.addEventListener("input", function (event) {
    if (form.dataset.submitted === "true" && event.target.name in fields) {
      validateField(event.target.name);
    }
    if (event.target === messageField) {
      updateMessageCount();
    }
    if (!status || status.hidden) {
      return;
    }
    /* Clear stale feedback as soon as the visitor edits the form. */
    if (["success", "demo", "error"].indexOf(status.className.replace("form-status form-status--", "")) !== -1) {
      hideStatus();
    }
  });

  form.addEventListener("change", function (event) {
    if (form.dataset.submitted === "true" && event.target.name in fields) {
      validateField(event.target.name);
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    form.dataset.submitted = "true";
    hideStatus();

    var firstInvalid = validateAll();

    if (firstInvalid) {
      showStatus(
        "error",
        "Please check the highlighted fields.",
        "A few entries need your attention before the form can continue."
      );
      firstInvalid.focus();
      return;
    }

    setLoading(true);

    if (!endpoint) {
      /* No endpoint: validate locally, then explain clearly that nothing was sent. */
      delay(450).then(function () {
        setLoading(false);
        showStatus(
          "demo",
          "Demo mode: message validated, not sent.",
          "Your entries passed validation. This portfolio sample has no form endpoint configured, so nothing was sent or stored. To deliver messages in a live version, set the flowbase-form-endpoint meta tag."
        );
      });
      return;
    }

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(buildPayload())
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("The endpoint returned " + response.status);
        }
        return response;
      })
      .then(function () {
        setLoading(false);
        form.reset();
        clearErrors();
        form.dataset.submitted = "false";
        updateMessageCount();
        showStatus(
          "success",
          "Message sent.",
          "Your message was delivered to the configured form endpoint. This is a portfolio sample, so no support team follows up from here."
        );
      })
      .catch(function () {
        setLoading(false);
        showStatus(
          "error",
          "Message not sent.",
          "The form endpoint could not be reached. Check your connection and try again, or clear the endpoint setting to use demo mode."
        );
      });
  });

  /* Pre-select a topic from links such as contact.html?plan=Pro. */
  try {
    var params = new URLSearchParams(window.location.search);
    var plan = (params.get("plan") || "").toLowerCase();

    if (topicField && ["free", "pro", "business"].indexOf(plan) !== -1) {
      topicField.value = plan;
    }
  } catch (error) {
    /* URLSearchParams is widely supported; this is only a convenience. */
  }

  updateMessageCount();
})();
