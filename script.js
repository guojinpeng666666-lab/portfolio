(function () {
  "use strict";

  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  /**
   * 在页面底部显示轻提示，避免重复弹窗干扰阅读
   */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2400);
  }

  /**
   * 兼容本地 file:// 打开的剪贴板复制函数
   */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (ok) {
          resolve();
        } else {
          reject(new Error("execCommand failed"));
        }
      } catch (err) {
        document.body.removeChild(textarea);
        reject(err);
      }
    });
  }

  // 复制邮箱按钮
  var copyButtons = document.querySelectorAll(".copy-btn[data-copy]");
  copyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      if (!value) return;
      copyText(value)
        .then(function () {
          var original = btn.textContent;
          btn.textContent = "已复制";
          showToast("已复制邮箱：" + value);
          setTimeout(function () {
            btn.textContent = original;
          }, 1800);
        })
        .catch(function () {
          showToast("当前环境不支持自动复制，请手动选择邮箱");
        });
    });
  });

  // 占位源码链接拦截：防止点击 # 跳转回页面顶部
  var pendingLinks = document.querySelectorAll('a[data-pending-repo="true"]');
  pendingLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      showToast("GitHub 仓库待建仓，后续补充源码链接");
    });
  });

  // 导航栏当前区块高亮
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-links a[href^="#"]')
  );
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var targetId = "#" + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === targetId
            );
          });
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach(function (section) {
      observer.observe(section);
    });
  }
})();
