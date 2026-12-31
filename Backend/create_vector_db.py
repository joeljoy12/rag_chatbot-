from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_community.vectorstores import FAISS
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
import os
import shutil


# ============================================================
# LOAD ENVIRONMENT VARIABLES
# ============================================================

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError(
        "GEMINI_API_KEY is not set in the .env file"
    )


# ============================================================
# PATHS
# ============================================================

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

PDF_FOLDER = os.path.join(
    BASE_DIR,
    "Data"
)

FAISS_FOLDER = os.path.join(
    BASE_DIR,
    "cloud desk ai"
)

print("PDF folder:")
print(PDF_FOLDER)

print("FAISS folder:")
print(FAISS_FOLDER)

# ============================================================
# CHECK DOCUMENT FOLDER
# ============================================================

if not os.path.exists(PDF_FOLDER):
    raise FileNotFoundError(
        f"Documents folder not found: {PDF_FOLDER}"
    )


# ============================================================
# LOAD PDF DOCUMENTS
# ============================================================

print("Loading documents...")

loader = PyPDFDirectoryLoader(
    PDF_FOLDER
)

documents = loader.load()

if not documents:
    raise ValueError(
        "No PDF documents found in the documents folder."
    )

print(
    f"Loaded {len(documents)} document pages."
)


# ============================================================
# SPLIT DOCUMENTS
# ============================================================

print("Splitting documents...")

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200
)

chunks = text_splitter.split_documents(
    documents
)

print(
    f"Created {len(chunks)} chunks."
)


# ============================================================
# GEMINI EMBEDDINGS
# ============================================================

print("Initializing Gemini embeddings...")

embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001",
    google_api_key=api_key
)


# ============================================================
# BACKUP OLD FAISS DATABASE
# ============================================================

if os.path.exists(FAISS_FOLDER):

    print("Backing up existing FAISS database...")

    


# ============================================================
# CREATE NEW FAISS DATABASE
# ============================================================

print("Creating FAISS database...")

vector_db = FAISS.from_documents(
    chunks,
    embeddings
)


# ============================================================
# SAVE FAISS DATABASE
# ============================================================

print("Saving FAISS database...")

vector_db.save_local(
    FAISS_FOLDER
)

print()
print("==========================================")
print("FAISS DATABASE CREATED SUCCESSFULLY")
print("==========================================")
print()
print(f"Location: {FAISS_FOLDER}")
print(f"Documents: {len(documents)}")
print(f"Chunks: {len(chunks)}")