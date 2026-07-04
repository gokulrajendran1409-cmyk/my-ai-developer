# AI Developer Stage 2.2

This project now uses Ollama locally through FastAPI so the chat experience is backed by a real model instead of a stub.

## Project Structure

- backend/: FastAPI server, routes, services, config, and providers
- frontend/: Next.js app with the chat UI
- docs/: Project documentation

## How Ollama Works Here

1. The frontend sends a message to the backend at /chat.
2. The route passes the request to the chat service.
3. The chat service calls the AI service.
4. The AI service uses the Ollama service to communicate with the local model server.
5. The response flows back to the frontend and appears in the chat window.

## Environment Variables

Create a backend .env file with values such as:

```env
AI_PROVIDER=ollama
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b
REQUEST_TIMEOUT=60
```

Environment variables keep important runtime values out of the code and make it easier to swap models or hosts later.

## Backend

The backend exposes:

- GET / for a welcome message
- GET /health for health checks
- POST /chat for chat requests

## Frontend

The frontend uses a dark UI with chat history, timestamps, auto-scroll, loading states, and error messages.

## Run Ollama

Make sure Ollama is installed and running locally.

```bash
ollama serve
```

Then confirm your model is available:

```bash
ollama list
```

## Run Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:3000.

## Test the API

```bash
curl -X POST http://127.0.0.1:8000/chat -H "Content-Type: application/json" -d "{\"message\":\"Hello\"}"
```

## Troubleshooting

- If Ollama is not reachable, start it with ollama serve.
- If the model is missing, run ollama pull qwen2.5:7b.
- If the backend cannot connect, check that the URL and model name in .env are correct.
