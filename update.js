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
      method: "shell.run",
      params: {
        path: "app/backend",
        venv: "env",
        venv_python: "3.12",
        message: [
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
    },
    // AMD on Windows: PyPI/CUDA torch only runs on CPU there. Same versions as the app's
    // requirements-rocm.txt; must come last because requirements.txt installs a newer CUDA torch.
    {
      when: "{{gpu === 'amd' && platform === 'win32'}}",
      method: "shell.run",
      params: {
        path: "app/backend",
        venv: "env",
        venv_python: "3.12",
        message: "uv pip install torch==2.9.1+rocm7.2.1 torchaudio==2.9.1+rocm7.2.1 torchvision==0.24.1+rocm7.2.1 --find-links https://repo.radeon.com/rocm/windows/rocm-rel-7.2.1/"
      }
    }
  ]
}
