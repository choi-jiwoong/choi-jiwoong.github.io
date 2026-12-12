/* Enhance Rouge, fenced Markdown and legacy HTML without changing source text. */
(function () {
  document.querySelectorAll(".post-content pre").forEach((pre, index) => {
    if (pre.closest(".code-block")) return;
    const code = pre.querySelector("code") || pre;
    const source = code.textContent;
    const languageNode =
      code.closest('[class*="language-"]') ||
      pre.closest('[class*="language-"]');
    const language = languageNode?.className.match(
      /(?:^|\s)language-([^\s]+)/,
    )?.[1];
    const wrapper = document.createElement("div");
    wrapper.className = "code-block";
    const bar = document.createElement("div");
    bar.className = "code-toolbar";
    const label = document.createElement("span");
    label.textContent = language || "코드";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "복사";
    button.setAttribute("aria-label", `코드 ${index + 1} 전체 복사`);
    const status = document.createElement("span");
    status.className = "copy-status";
    status.setAttribute("role", "status");
    pre.tabIndex = 0;
    pre.setAttribute("role", "region");
    pre.setAttribute(
      "aria-label",
      `${language || "코드"} ${index + 1}. 긴 줄은 가로로 스크롤할 수 있습니다.`,
    );
    pre.before(wrapper);
    bar.append(label, status, button);
    wrapper.append(bar, pre);
    let timer;
    button.addEventListener("click", async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(source);
        status.textContent = "복사했습니다";
      } catch (_) {
        status.textContent = "복사할 수 없습니다. 코드를 선택해 복사해 주세요.";
      }
      timer = setTimeout(() => {
        status.textContent = "";
      }, 5000);
    });
  });
})();
