import os
from dotenv import load_dotenv
from pinecone import Pinecone
from sentence_transformers import SentenceTransformer
from openai import OpenAI
from fastapi import FastAPI
from pydantic import BaseModel

# 1. SETUP THE VAULT & SERVICES
load_dotenv()
pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))
index = pc.Index("ecostack-logs")

groq_client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)

print("Loading local AI model (Ready for incoming requests)...")
embedder = SentenceTransformer('all-MiniLM-L6-v2')

# 2. INITIALIZE THE FASTAPI SERVER
app = FastAPI()

# Define the exact shape of the data we expect from Node.js
class ChatRequest(BaseModel):
    question: str

# 3. THE API ENDPOINT
@app.post("/ask")
def ask_advisor(request: ChatRequest):
    print(f"\n[RECEIVED QUESTION]: {request.question}")
    
    # --- RETRIEVAL ---
    query_vector = embedder.encode(request.question).tolist()
    search_results = index.query(
        vector=query_vector,
        top_k=3, # Let's grab the top 3 most relevant logs now!
        include_metadata=True
    )
    
    # Smush all the found memories together into one big text block
    retrieved_text = "\n".join([match.metadata["text"] for match in search_results.matches])
    print(f"[FOUND CONTEXT]: Found {len(search_results.matches)} related logs.")
    
    # --- GENERATION ---
    prompt = f"""
    You are the EcoStack AI Advisor. Answer the user's question based strictly on this retrieved database context:

    Context:
    {retrieved_text}

    User Question: {request.question}
    """
    
    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are a professional, helpful sustainability AI assistant."},
            {"role": "user", "content": prompt}
        ]
    )
    
    # Send the answer back to Node.js!
    answer = response.choices[0].message.content
    print("[SENT ANSWER BACK TO FRONTEND]")
    
    return {"answer": answer}