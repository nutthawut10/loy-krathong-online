(function () {
  var TARGET_START = Date.parse('2027-11-13T00:00:00+07:00');
  var TARGET_END = Date.parse('2027-11-14T00:00:00+07:00');

  function formatDays(n) {
    return n.toLocaleString('th-TH');
  }

  function updateCountdowns() {
    var now = Date.now();
    var nodes = document.querySelectorAll('[data-lk-countdown]');
    if (!nodes.length) return;

    var diff = TARGET_START - now;
    var isToday = now >= TARGET_START && now < TARGET_END;
    var isPast = now >= TARGET_END;

    nodes.forEach(function (el) {
      var mode = el.getAttribute('data-lk-countdown') || 'pill';
      var valueEl = el.querySelector('[data-lk-days]');
      var subEl = el.querySelector('[data-lk-sub]');
      if (!valueEl) return;

      if (isToday) {
        valueEl.textContent = 'คืนนี้วันลอยกระทง 2570!';
        if (subEl) subEl.textContent = 'สุขสันต์คืนวันเพ็ญ 13 พ.ย. 2570 • สร้างห้องลอยกระทงได้เลย';
      } else if (isPast) {
        valueEl.textContent = 'ลอยกระทงออนไลน์ได้ทุกวัน';
        if (subEl) subEl.textContent = 'เปิดห้องส่วนตัวลอยกระทงกับแฟนและเพื่อนได้ตลอดปี';
      } else {
        var days = Math.ceil(diff / 86400000);
        if (mode === 'card') {
          var hrs = Math.floor((diff % 86400000) / 3600000);
          valueEl.textContent = 'อีก ' + formatDays(days) + ' วัน';
          if (subEl) {
            subEl.textContent = 'นับถอยหลังสู่วันเสาร์ที่ 13 พฤศจิกายน 2570 (เหลืออีก ' + formatDays(days) + ' วัน ' + hrs + ' ชม.)';
          }
        } else {
          valueEl.textContent = 'อีก ' + formatDays(days) + ' วัน';
        }
      }
    });
  }

  updateCountdowns();
  setInterval(updateCountdowns, 60000);
})();
