# SigmaGPT frontend

The React and Vite frontend sends chat requests to the Express backend. The root Vite config proxies `/api` and `/generated` to that backend.

For the complete setup, including MongoDB and the OpenAI key, follow the project [README](../README.md). Start both services from the project root with `npm run dev`.
