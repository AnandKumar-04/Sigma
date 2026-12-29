# SigmaGPT

SigmaGPT is a React chat app with an Express and MongoDB backend. It sends normal questions to the text model and routes prompts such as “generate an image of a tiger” to OpenAI image generation.

## Run locally

1. Install dependencies from the project root:

   ```powershell
   npm --prefix Frontend install
   npm --prefix Backend install
   ```

2. Create the backend environment file and fill in your own values:

   ```powershell
   Copy-Item Backend/.env.example Backend/.env
   ```

   In `Backend/.env`, set `OPENAI_API_KEY` to your OpenAI API key. `MONGODB_URI` is optional: without it, chat history stays in memory and clears when the backend stops. Add a running local MongoDB URI or your MongoDB connection string if you want persistent history. Keep this file private; it is ignored by Git.

3. Start both services from the project root:

   ```powershell
   npm run dev
   ```

This starts the frontend and backend together. The backend health check is available at `http://localhost:8080/api/health`. Vite forwards API requests and generated images to the backend.

To run either service by itself, use `npm run dev:frontend` or `npm run dev:backend`.

The backend needs a valid OpenAI API key. MongoDB is optional. Image requests use `gpt-image-2.6-flare` by default; set `OPENAI_IMAGE_MODEL` in `Backend/.env` to choose another supported image model.

Image API access may require OpenAI organization verification. If a request fails, the API error appears in the chat and the backend terminal.
