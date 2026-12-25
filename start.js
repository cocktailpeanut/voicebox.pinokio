module.exports = {
  daemon: true,
  run: [
    {
      method: "shell.run",
      params: {
        path: "app",
        venv: "backend/env",
        venv_python: "3.12",
        message: [
          "python -m uvicorn backend.main:app --port 17493"
        ],
        on: [{
          event: "/(http:\\/\\/\\S+)/",
          done: true
        }]
      }
    },
    {
      method: "local.set",
      params: {
        apiUrl: "{{input.event[1]}}"
      }
    },
    {
      method: "shell.run",
      params: {
        path: "app",
        env: {
          BROWSER: "none",
          VITE_SERVER_URL: "{{local.apiUrl}}"
        },
        message: [
          "cd web && npm exec vite"
        ],
        on: [{
          event: "/(http:\\/\\/\\S+)/",
          done: true
        }]
      }
    },
    {
      method: "local.set",
      params: {
        url: "{{input.event[1]}}",
        apiUrl: "{{local.apiUrl}}"
      }
    }
  ]
}
