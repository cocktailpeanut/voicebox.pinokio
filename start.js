module.exports = {
  daemon: true,
  run: [
    {
      method: "shell.run",
      params: {
        path: "app",
        venv: "backend/env",
        message: [
          "python -m uvicorn backend.main:app --host 127.0.0.1 --port 17493"
        ],
        on: [{
          event: "/(http:\\/\\/[0-9.:]+)/",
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
          "cd web && npm exec -- vite --host 127.0.0.1"
        ],
        on: [{
          event: "/(http:\\/\\/[0-9.:]+)/",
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
