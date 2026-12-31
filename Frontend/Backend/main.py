from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaEmbeddings, ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser


app = FastAPI()


# -------------------------
# CORS
# -------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------
# REQUEST MODEL
# -------------------------

class ChatRequest(BaseModel):
    question: str


# -------------------------
# LOAD FAISS
# -------------------------

embeddings = OllamaEmbeddings(
    model="bge-m3"
)

vector_db = FAISS.load_local(
    "cloud desk ai",
    embeddings,
    allow_dangerous_deserialization=True
)

retriever = vector_db.as_retriever(
    search_kwargs={"k": 3}
)


# -------------------------
# LLM
# -------------------------

llm = ChatOllama(
    model="qwen2.5:1.5b"
)


# -------------------------
# PROMPT
# -------------------------

prompt = ChatPromptTemplate.from_template("""
You are a helpful assistant for CloudDesk AI.

Answer the user's question using ONLY the context provided below.

IMPORTANT RULES:
- Use only information from the context.
- Do not invent or assume information.
- Separate each distinct point into its own section.
- Put the heading or main point on its own line.
- Put the explanation underneath the heading.
- Leave one blank line between each section.
- Do not combine different points into one paragraph.
- Keep the answer clear, concise, and easy to read.
- If the answer cannot be found in the context, say:
  "I couldn't find that information in the provided documents."

Context:
{context}

Question:
{question}

Answer:
""")


chain = prompt | llm | StrOutputParser()


def format_docs(docs):
    return "\n\n".join(
        doc.page_content
        for doc in docs
    )


# -------------------------
# CHAT ENDPOINT
# -------------------------

@app.post("/chat")
def chat(request: ChatRequest):

    question = request.question

    # Retrieve relevant PDF chunks
    retrieved_docs = retriever.invoke(question)

    # Convert chunks into context
    context = format_docs(retrieved_docs)

    # Ask Qwen
    answer = chain.invoke({
        "context": context,
        "question": question
    })

    # Get source filenames
    sources = []

    for doc in retrieved_docs:

        source = doc.metadata.get("source")

        if source:
            sources.append(source)

    sources = list(set(sources))

    return {
        "answer": answer,
        "sources": sources
    }