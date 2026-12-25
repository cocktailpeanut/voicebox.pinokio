module.exports = {
  run: [
    {
      method: "shell.run",
      params: {
        message: "git pull",
      }
    },
    {
      method: "shell.run",
      params: {
        message: "git pull",
        path: "app"
      }
    },
    {
      method: "shell.run",
      params: {
        path: "app",
        message: [
          "npm install"
        ]
      }
    },
    {
      // Same retire step as install.js: an env on the wrong Python is reused
      // as-is by Pinokio, so move it aside before venv_python recreates it.
      method: "shell.run",
      params: {
        message: [
          "node scripts/retire-old-env.js"
        ]
      }
    },
    {
      method: "shell.run",
      params: {
        path: "app/backend",
        venv: "env",
        venv_python: "3.12",
        message: [
          "uv pip install -r requirements.txt"
        ]
      }
    },
    {
      when: "{{platform === 'darwin' && arch === 'arm64' && exists('app/backend/requirements-mlx.txt')}}",
      method: "shell.run",
      params: {
        path: "app/backend",
        venv: "env",
        venv_python: "3.12",
        message: [
          "uv pip install --prerelease=allow -r requirements-mlx.txt"
        ]
      }
    },
    {
      method: "shell.run",
      params: {
        path: "app/backend",
        venv: "env",
        venv_python: "3.12",
        message: [
          "uv pip install --upgrade git+https://github.com/QwenLM/Qwen3-TTS.git"
        ]
      }
    }
  ]
}
