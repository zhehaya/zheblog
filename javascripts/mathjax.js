// MathJax 3 配置 + 国内镜像加载（先探测可用镜像，失败自动回退）
// pymdownx.arithmatex(generic) 把公式输出为 <span/div class="arithmatex">\(..\)</span>，
// 下面只让 MathJax 处理这些元素，避免整页扫描，渲染更快。
window.MathJax = {
  tex: {
    inlineMath: [["\\(", "\\)"]],
    displayMath: [["\\[", "\\]"]],
    processEscapes: true,
    processEnvironments: true
  },
  options: {
    ignoreHtmlClass: ".*|",
    processHtmlClass: "arithmatex"
  }
};

(function () {
  // 依次尝试：阿里 npmmirror -> 饿了么 npm 镜像 -> BootCDN -> jsdelivr
  var sources = [
    "https://registry.npmmirror.com/mathjax/3.2.2/files/es5/tex-mml-chtml.js",
    "https://npm.elemecdn.com/mathjax@3.2.2/es5/tex-mml-chtml.js",
    "https://cdn.bootcdn.net/ajax/libs/mathjax/3.2.2/es5/tex-mml-chtml.js",
    "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"
  ];
  var PROBE_TIMEOUT = 4000;

  // 探测镜像是否可达：网络卡住时 fetch 会被中止，不会像 <script> 那样一直干等
  function probe(url) {
    return new Promise(function (resolve, reject) {
      var controller = new AbortController();
      var timer = setTimeout(function () {
        controller.abort();
        reject(new Error("timeout"));
      }, PROBE_TIMEOUT);
      fetch(url, { method: "HEAD", mode: "no-cors", signal: controller.signal }).then(
        function () {
          clearTimeout(timer);
          resolve(url);
        },
        function (err) {
          clearTimeout(timer);
          reject(err);
        }
      );
    });
  }

  function inject(url, index) {
    var script = document.createElement("script");
    script.src = url;
    script.async = true;
    script.onerror = function () {
      script.remove();
      if (index + 1 < sources.length) {
        inject(sources[index + 1], index + 1);
      }
    };
    document.head.appendChild(script);
  }

  (function pick(index) {
    if (index >= sources.length) {
      // 探测全部失败（例如浏览器禁用 fetch）：退回按顺序直接加载
      inject(sources[0], 0);
      return;
    }
    probe(sources[index]).then(
      function (url) {
        inject(url, index);
      },
      function () {
        pick(index + 1);
      }
    );
  })(0);
})();
