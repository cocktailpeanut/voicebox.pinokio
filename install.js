module.exports = {
  requires: {
    bundle: "ai"
  },
  run: [
    {
      when: "{{!exists('app')}}",
      method: "shell.run",
      params: {
        message: [
          "git clone https://github.com/jamiepine/voicebox.git app"
        ]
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
      method: "shell.run",
      params: {
        path: "app/backend",
        venv: "env",
        venv_python: "3.12",
        message: [
          "uv pip install --upgrade pip",
          "uv pip install -r requirements.txt",
          "uv pip install --no-deps -r requirements-nodeps.txt"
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
          "uv pip install -r requirements-mlx.txt",
          "uv pip install --no-deps mlx-lm==0.31.1 mlx-audio==0.4.1 parakeet-mlx==0.8.1"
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
          "uv pip install git+https://github.com/QwenLM/Qwen3-TTS.git"
        ]
      }
    },
    {
      when: "{{gpu === 'nvidia' && (platform === 'win32' || platform === 'linux')}}",
      method: "shell.run",
      params: {
        path: "app/backend",
        venv: "env",
        venv_python: "3.12",
        message: "uv pip install \"torch>=2.10.0\" \"torchvision>=0.25.0\" \"torchaudio>=2.10.0\" --index-url https://download.pytorch.org/whl/cu128 --reinstall-package torch --reinstall-package torchvision --reinstall-package torchaudio"
      }
    },
    {
      when: "{{gpu === 'amd' && platform === 'linux'}}",
      method: "shell.run",
      params: {
        path: "app/backend",
        venv: "env",
        venv_python: "3.12",
        message: "uv pip install \"torch>=2.10.0\" \"torchvision>=0.25.0\" \"torchaudio>=2.10.0\" --index-url https://download.pytorch.org/whl/rocm7.2 --reinstall-package torch --reinstall-package torchvision --reinstall-package torchaudio"
      }
    }
  ]
}
