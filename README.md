# EcoStack: AI-Powered Sustainability Dashboard

EcoStack is a full-stack green-ops web application that helps track and analyze carbon emissions from automated tasks. It features a custom AI Advisor powered by Retrieval-Augmented Generation (RAG) to instantly answer questions about historical task data.

## Features
* **Interactive Dashboard:** View real-time logs of server tasks and their carbon footprint.
* **AI Advisor (RAG):** Ask natural language questions about past tasks, powered by Groq and a local Pinecone vector database.
* **Modern UI:** Built with HTML, Tailwind CSS, and EJS templates.

## Tech Stack
* **Frontend:** HTML, Tailwind CSS, JavaScript
* **Backend (Web):** Node.js, Express
* **Backend (AI Microservice):** Python, FastAPI, Uvicorn
* **AI & Database:** Groq API (Llama-3), Sentence-Transformers (Local Embeddings), Pinecone DB

## How to Run Locally
1. Clone this repository.
2. Add your `.env` files with your `PINECONE_API_KEY` and `GROQ_API_KEY`.
3. Start the Node.js server: `node server.js`
4. Start the Python AI API: `uvicorn chat:app --reload`