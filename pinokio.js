module.exports = {
  version: "5.0",
  title: "Voicebox",
  description: "Open-source voice cloning and text-to-speech studio.",
  menu: async (kernel, info) => {
    // "Installed" used to mean only that app/backend/env exists -- but Pinokio
    // creates that folder before pip runs, so an install that died on the
    // Python 3.10 resolver error still flipped the menu to Start, and Start
    // then failed on missing deps. Require the env to actually be Python 3.12
    // (upstream pin: >=3.12,<3.13) with requirements installed (onnx_asr is
    // pinned in requirements.txt and only lands on a completed install).
    // A missing pyvenv.cfg counts as not installed; if fs is unavailable or
    // the version line is unparseable, fall back to the plain exists check.
    const envPythonOk = () => {
      let fs, path
      try {
        fs = require("fs")
        path = require("path")
      } catch {
        return true
      }
      let cfg
      try {
        cfg = fs.readFileSync(path.join(__dirname, "app/backend/env/pyvenv.cfg"), "utf8")
      } catch {
        return false
      }
      const m = /^\s*version(?:_info)?\s*=\s*(\d+)\.(\d+)/m.exec(cfg)
      if (!m) return true
      return Number(m[1]) === 3 && Number(m[2]) === 12
    }
    const depsInstalled = () => info.exists(
      process.platform === "win32"
        ? "app/backend/env/Lib/site-packages/onnx_asr"
        : "app/backend/env/lib/python3.12/site-packages/onnx_asr"
    )
    const installed = info.exists("app") && info.exists("app/backend/env") && envPythonOk() && depsInstalled()
    const running = {
      install: info.running("install.js"),
      start: info.running("start.js"),
      update: info.running("update.js"),
      reset: info.running("reset.js")
    }

    const apiEndpoint = (local) => {
      if (local && local.apiUrl) {
        return `${local.apiUrl}/docs`
      }
      return "http://127.0.0.1:17493/docs"
    }

    if (running.install) {
      return [{
        default: true,
        icon: "fa-solid fa-plug",
        text: "Installing",
        href: "install.js"
      }]
    }

    if (installed) {
      if (running.start) {
        const local = info.local("start.js")
        if (local && local.url) {
          return [{
            default: true,
            icon: "fa-solid fa-rocket",
            text: "Open Voicebox",
            href: local.url
          }, {
            icon: "fa-solid fa-book",
            text: "Open API Docs",
            href: apiEndpoint(local)
          }, {
            icon: "fa-solid fa-terminal",
            text: "Terminal",
            href: "start.js"
          }]
        }
        if (local && local.apiUrl) {
          return [{
            default: true,
            icon: "fa-solid fa-terminal",
            text: "Terminal",
            href: "start.js"
          }, {
            icon: "fa-solid fa-book",
            text: "Open API Docs",
            href: apiEndpoint(local)
          }]
        }
        return [{
          default: true,
          icon: "fa-solid fa-terminal",
          text: "Terminal",
          href: "start.js"
        }]
      } else if (running.update) {
        return [{
          default: true,
          icon: "fa-solid fa-terminal",
          text: "Updating",
          href: "update.js"
        }]
      } else if (running.reset) {
        return [{
          default: true,
          icon: "fa-solid fa-terminal",
          text: "Resetting",
          href: "reset.js"
        }]
      }

      return [{
        default: true,
        icon: "fa-solid fa-power-off",
        text: "Start",
        href: "start.js"
      }, {
        icon: "fa-solid fa-book",
        text: "Open API Docs",
        href: "http://127.0.0.1:17493/docs"
      }, {
        icon: "fa-solid fa-plug",
        text: "Update",
        href: "update.js"
      }, {
        icon: "fa-solid fa-plug",
        text: "Install",
        href: "install.js"
      }, {
        icon: "fa-regular fa-circle-xmark",
        text: "Reset",
        href: "reset.js"
      }]
    }

    return [{
      default: true,
      icon: "fa-solid fa-plug",
      text: "Install",
      href: "install.js"
    }]
  }
}
