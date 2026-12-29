// KRISTINAYARS — форма заявки на пошив (главная).
// Dynamically populates size/height select based on product item.
// Цель 'lead_submit' уходит в Метрику и GA4 (если данные согласованы).

(function () {
  "use strict";

  var form = document.getElementById("lead-form");
  if (!form) return;

  var errorBox = document.getElementById("lead-error");
  var doneBox = document.getElementById("lead-done");
  var reopen = document.getElementById("lead-reopen");

  function showError(text, field) {
    if (errorBox) {
      errorBox.textContent = text;
      errorBox.hidden = false;
    }
    if (field) field.focus();
  }

  function clearError() {
    if (errorBox) {
      errorBox.textContent = "";
      errorBox.hidden = true;
    }
  }

  form.addEventListener("input", clearError);
  form.addEventListener("change", clearError);

  // Сопоставление категорий с вариантами размера
  var sizeMap = {
    // Для нижнего белья: XS S M L XL
    "нижнее белье": ["XS", "S", "M", "L", "XL"],
    "трусы": ["XS", "S", "M", "L", "XL"],
    "строу": ["XS", "S", "M", "L", "XL"],
    // Для всех остальных: 38–58
    "default": [38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58]
  };

  function getOptions(values) {
    var html = '<option value="">Не выбран</option>';
    html += values.map(function (v) {
      return '<option value="' + v + '">' + v + '</option>';
    }).join("");
    return html;
  }

  function getHeightOptions() {
    var html = '<option value="">Не выбран</option>';
    html += [152, 156, 160, 164, 168, 172, 176, 180, 184, 188, 190].map(function (v) {
      return '<option value="' + v + '">' + v + ' см</option>';
    }).join("");
    return html;
  }

  function setSizeOptions(item) {
    var lower = (item || "").toLowerCase();
    // определить, относится ли к нижнему белью
    var isLingerie = lower.includes("нижнее") || lower.includes("трусы") || lower.includes("строу");
    var sizeSelect = form.elements.namedItem("size");
    var bustSelect = form.elements.namedItem("bust"); // новое поле: бюстгалтер
    // reset values
    sizeSelect.innerHTML = "";
    bustSelect.innerHTML = "";
    // Для нижнего белья показываем размеры XS/S/M/L/XL в поле бюстгалтер
    if (isLingerie) {
      sizeSelect.innerHTML = getOptions(["XS", "S", "M", "L", "XL"]);
      // бюстгалтер: первый пункт "не выбирать", остальные — те же XS/S/M/L/XL
      bustSelect.innerHTML = '<option value="">Не выбирать</option>' + getOptions(["XS", "S", "M", "L", "XL"]);
      sizeSelect.hidden = false;
      bustSelect.hidden = false;
      sizeSelect.size = 4; // видимый размер списка
      bustSelect.size = 4;
    } else {
      // для обычных изделий: 38–58 в размере, бюстгалтер скрыт
      sizeSelect.innerHTML = getOptions([38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58]);
      bustSelect.innerHTML = '<option value="">Не выбирать</option>';
      sizeSelect.hidden = false;
      bustSelect.hidden = true;
    }
    // reset selected value
    if (sizeSelect.options.length) sizeSelect.selectedIndex = 0;
    if (bustSelect.options.length) bustSelect.selectedIndex = 0;
  }

  // при выборе изделия — пересобрать варианты размера
  var itemSelect = form.elements.namedItem("item");
  if (itemSelect) {
    itemSelect.addEventListener("change", function () {
      setSizeOptions(this.value);
    });
    // initial set
    setSizeOptions(itemSelect.value);
  }

  function field(name) {
    return form.elements.namedItem(name);
  }

  function fmt(v) { return v || ""; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError();

    var fName = field("name"), fContact = field("contact"), fItem = field("item");
    var fSize = field("size"), fHeight = field("height"), fNotes = field("notes"), fConsent = field("consent");
    var name = fmt(fName.value.trim());
    var contact = fmt(fContact.value.trim());
    var item = fmt(fItem.value.trim());
    var size = fmt(fSize.value.trim());
    var height = fmt(fHeight.value.trim());
    var notes = fmt(fNotes.value.trim());
    var consent = fConsent.checked;

    if (name.length < 2) {
      showError("Пожалуйста, укажите ваше имя.", fName);
      return;
    }
    if (contact.length < 3) {
      showError("Оставьте телефон или @username в Telegram, чтобы мы могли ответить.", fContact);
      return;
    }
    if (!consent) {
      showError("Нужно согласие на обработку персональных данных.", fConsent);
      return;
    }

    var lines = [
      "Здравствуйте! Хочу оставить заявку на пошив.",
      "Имя: " + name,
      "Контакт: " + contact,
      "Изделие: " + item,
    ];
    if (size) lines.push("Размер: " + size);
    if (bust) lines.push("Бюстгалтер: " + bust);
    if (height) lines.push("Рост: " + height + " см");
    if (notes) lines.push("Пожелания: " + notes);
    lines.push("Источник: форма на сайте https://www.kristinayars.ru/#lead");

    var bot = (typeof BRAND !== "undefined" && BRAND.bot) || "https://t.me/KRISTINAYARS_bot";
    var url = bot + "?text=" + encodeURIComponent(lines.join("\n"));

    if (typeof window.ymGoal === "function") {
      window.ymGoal("lead_submit", {
        item: item,
        size: size,
        height: height,
        source: "lead_form"
      });
    }

    if (reopen) reopen.href = url;
    if (doneBox) doneBox.hidden = false;
    clearError();

    // user‑gesture: open Telegram chat
    var win = window.open(url, "_blank", "noopener");
    if (!win && reopen) reopen.focus();
  });
})();


/* Lead form dynamic fields */
function updateSizeFields() {
  const model = document.querySelector("select[name=\"model\"]").value;
  const sizeField = document.getElementById("size-field");
  const bustHeightWrapper = document.getElementById("bust-height-wrapper");
  const sizeSelect = sizeField.querySelector("select");
  
  // Clear existing options
  sizeSelect.innerHTML = "";
  
  if (model === "lingerie") {
    bustHeightWrapper.style.display = "block";
    // Add bust options XS/S/M/L/XL
    const bustOptions = ["", "XS", "S", "M", "L", "XL"];
    bustOptions.forEach(val => {
      const opt = document.createElement("option");
      opt.value = opt.innerText = val;
      sizeSelect.appendChild(opt);
    });
    // Hide height label if present
    const heightLabels = document.querySelectorAll("label[span*=\"Рост\"], label[span*=\"Height\"]");
    heightLabels.forEach(l => l.style.display = "none");
  } else {
    bustHeightWrapper.style.display = "block";
    // Add height options 152-190
    const heightOptions = [];
    for (let i = 152; i <= 190; i++) {
      heightOptions.push(i);
    }
    heightOptions.forEach(val => {
      const opt = document.createElement("option");
      opt.value = opt.innerText = val;
      sizeSelect.appendChild(opt);
    });
    // Show height label
    const heightLabels = document.querySelectorAll("label[span*=\"Рост\"], label[span*=\"Height\"]");
    heightLabels.forEach(l => l.style.display = "block");
  }
}
