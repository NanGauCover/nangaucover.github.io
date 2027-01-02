/* NanGauCover · 首页插画卡片：整卡 3D 倾斜 + 图内透视位移
   - 图片区固定 2:1；图片常驻 5% 放大，为图内位移留出边缘余量
   - 仅在支持悬停的精确指针设备上启用
   - 触屏、无悬停设备、prefers-reduced-motion 下保持静止
   - 无依赖；只写回 CSS 自定义属性 */
(function () {
  "use strict";

  var stage = document.querySelector(".cover-stage");
  var cover = stage ? stage.querySelector(".cover") : null;
  if (!stage || !cover) {
    return;
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var target = { rx: 0, ry: 0, px: 0, py: 0 };
  var current = { rx: 0, ry: 0, px: 0, py: 0 };
  var keys = ["rx", "ry", "px", "py"];
  var frame = 0;

  function enabled() {
    return finePointer.matches && !reduceMotion.matches;
  }

  function write() {
    cover.style.setProperty("--tilt-x", current.rx.toFixed(3) + "deg");
    cover.style.setProperty("--tilt-y", current.ry.toFixed(3) + "deg");
    cover.style.setProperty("--pan-x", current.px.toFixed(2) + "px");
    cover.style.setProperty("--pan-y", current.py.toFixed(2) + "px");
  }

  function step() {
    frame = 0;
    var moving = false;
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      var delta = target[key] - current[key];
      current[key] += delta * 0.14;
      if (Math.abs(target[key] - current[key]) > 0.01) {
        moving = true;
      }
    }
    write();
    if (moving) {
      frame = window.requestAnimationFrame(step);
    }
  }

  function kick() {
    if (!frame) {
      frame = window.requestAnimationFrame(step);
    }
  }

  function reset() {
    target.rx = 0;
    target.ry = 0;
    target.px = 0;
    target.py = 0;
    cover.classList.remove("is-tilting");
    kick();
  }

  function clearImmediately() {
    target.rx = 0;
    target.ry = 0;
    target.px = 0;
    target.py = 0;
    current.rx = 0;
    current.ry = 0;
    current.px = 0;
    current.py = 0;
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
    cover.classList.remove("is-tilting");
    write();
  }

  function onPointerMove(event) {
    if (!enabled() || event.pointerType === "touch") {
      return;
    }
    var rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }

    // -1 … 1 from the centre of the untouched stage (not the transformed card).
    var nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    var ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    nx = Math.max(-1, Math.min(1, nx));
    ny = Math.max(-1, Math.min(1, ny));

    // Gentle ranges: ±3° around X, ±4.2° around Y, and ±6px / ±3px inside the image.
    target.rx = -ny * 3;
    target.ry = nx * 4.2;
    target.px = nx * 6;
    target.py = ny * 3;
    cover.classList.add("is-tilting");
    kick();
  }

  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerleave", reset);
  stage.addEventListener("pointercancel", reset);
  window.addEventListener("blur", reset);

  function onPreferenceChange() {
    if (enabled()) {
      return;
    }
    clearImmediately();
  }

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", onPreferenceChange);
    finePointer.addEventListener("change", onPreferenceChange);
  } else if (typeof reduceMotion.addListener === "function") {
    reduceMotion.addListener(onPreferenceChange);
    finePointer.addListener(onPreferenceChange);
  }

  write();
})();
