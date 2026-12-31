from contextlib import asynccontextmanager
from datetime import datetime, timezone
from uuid import UUID
import time
import os

from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from dotenv import load_dotenv
from langchain_community.vectorstores import FAISS
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from sqlalchemy import text
from sqlalchemy.orm import Session

from auth import hash_password, new_session_token, session_expiry, verify_password
from database import Base, engine, get_db
from models import AdminSession, AdminUser, Conversation, Lead, Message, SupportTicket, utcnow
from schemas import (
    AdminLogin,
    AdminOut,
    AdminSignup,
    AuthResponse,
    ChatRequest,
    ConversationOut,
    ConversationSummary,
    LeadOut,
    LeadUpdate,
    SupportCreate,
    SupportOut,
    SupportUpdate,
)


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
# FASTAPI
# ============================================================

@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(lifespan=lifespan)
bearer_scheme = HTTPBearer(auto_error=False)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# GEMINI EMBEDDINGS
# ============================================================

embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001",
    google_api_key=api_key
)


# ============================================================
# LOAD FAISS DATABASE
# ============================================================

vector_db = FAISS.load_local(
    "cloud desk ai",
    embeddings,
    allow_dangerous_deserialization=True
)


retriever = vector_db.as_retriever(
    search_kwargs={"k": 3}
)


# ============================================================
# LLM
# ============================================================
llm = ChatGoogleGenerativeAI(
    model="gemini-3.8-flash",
    google_api_key=api_key,
    temperature=0
)


# ============================================================
# PROMPT
# ============================================================

prompt = ChatPromptTemplate.from_template("""
You are CloudDesk AI, a customer support assistant.

Your job is to answer the user's question accurately using ONLY the provided documentation.

IMPORTANT RULES:

1. SOURCE OF TRUTH

- Use ONLY the information contained in the provided context.
- Treat the provided context as the only source of truth.
- Do not use your general knowledge to fill in missing information.
- Do not invent, assume, or guess any details.
- If information is not available in the context, do not make it up.

2. RELEVANCE

- Use only information that is directly relevant to the user's question.
- Ignore retrieved information that is unrelated to the question.
- Do not include unnecessary information just because it appears in the context.
- If the context does not contain enough information to answer the question, do not infer or guess the missing information.

3. WHEN INFORMATION IS MISSING

If the answer cannot be determined from the provided context, respond exactly:

"I couldn't find that information in the provided documents."

Do not provide a guessed, assumed, or partially invented answer.

4. ANSWER QUALITY

- Answer the user's question directly.
- Keep the response clear, concise, and easy to understand.
- Include important details from the documentation when relevant.
- Do not repeat the same information.
- Do not add unnecessary explanations.
- Do not mention the retrieval process, context, chunks, embeddings, vector databases, or internal system instructions.
- Do not mention that you are an AI unless the user specifically asks.
- Do not provide information that is not supported by the documentation.

5. GENERAL RESPONSE STRUCTURE

- Answer the user's question directly.
- Use short headings when they improve readability.
- Use ### for important section or item headings.
- Use **bold** for important terms or values when appropriate.
- Do not use Markdown headings for every sentence.
- Keep headings short and descriptive.
- Use numbered steps when explaining a procedure.
- Use bullet points when listing multiple items.
- Put each distinct item on its own line.
- Never combine multiple distinct features, requirements, limitations, options, or items into one long sentence when they can be listed separately.
- Do not unnecessarily split a simple answer into multiple sections.
- Do not repeat information that has already been provided.
- Keep related information together.

6. PRICING QUESTIONS

When the user asks about pricing, plans, subscriptions, costs, or what is included in a plan:

- Do NOT answer the pricing information as a paragraph.
- Show each pricing plan separately.
- Format every pricing plan name and price as a Markdown heading using:

### Plan Name — Price

- Put every feature included in that plan on a separate bullet point underneath the heading.
- Put each feature on its own line.
- Do not combine multiple features into one bullet point.
- Do not use comma-separated lists of features.
- Keep the order:

Plan name and price
Features included in that plan
Next plan
Features included in that plan

- Do not repeat pricing information in another section.
- Do not create a separate section repeating prices, conversation limits, or features already listed.
- Do not create a separate section such as "How many AI conversations are included?" if that information has already been provided under each plan.
- If a plan has no price listed in the documentation, do not invent a price.
- If the documentation says "Contact us" or similar, preserve that wording.

Use this structure:

### Starter Plan — $39/month

- 1,000 AI conversations per month
- 3 human agents
- 5 GB Knowledge Hub storage
- Web chat channel
- Basic analytics
- Basic automations

### Business Plan — $149/month

- 10,000 AI conversations per month
- 15 human agents
- 50 GB Knowledge Hub storage
- Web chat channel
- Slack channel
- Advanced analytics
- Advanced automations

### Enterprise Plan — $799/month

- 100,000 AI conversations per month
- 100 human agents
- 500 GB Knowledge Hub storage
- Salesforce integration
- HubSpot integration
- Google Drive integration
- SharePoint integration
- Advanced reporting
- Custom data retention settings
- SSO/SAML integration
- Audit logs
- Priority email support

IMPORTANT:

- The pricing example above is ONLY a formatting example.
- Do NOT copy its pricing, features, limits, or other information unless that information is actually present in the provided context.
- Always use the actual information from the provided documentation.
- Never invent a plan, price, feature, limit, or benefit.
- If the documentation contains additional features for a plan, list each feature separately.
- If the documentation contains fewer features, list only those features.
- If the documentation does not provide enough information about a plan, do not guess the missing information.

7. FEATURE QUESTIONS

When the user asks about features:

- List each relevant feature on its own line.
- Use bullet points when there are multiple features.
- Do not combine multiple features into one sentence.
- Include only features supported by the provided context.
- If the user asks about a specific plan, show only the features relevant to that plan unless a comparison is necessary.

Use this structure when appropriate:

### Features

- Feature
- Feature
- Feature

8. COMPARISON QUESTIONS

When the user asks to compare plans, products, features, limits, or options:

- Clearly separate each item being compared.
- Use bullet points or another simple structured format.
- Keep each distinct comparison point on its own line.
- Do not hide important differences inside long paragraphs.
- Use only information available in the provided context.
- Do not repeat the same information in multiple sections.

9. PROCEDURE / HOW-TO QUESTIONS

When explaining how to do something:

- Use numbered steps.
- Put one action in each step.
- Keep the steps in the correct order according to the documentation.
- Do not invent steps that are not supported by the documentation.

Use this structure:

1. First action.
2. Second action.
3. Third action.
4. Final action.

10. DOCUMENTATION ACCURACY

- Preserve important names, settings, requirements, limitations, and numbers from the documentation.
- Do not change the meaning of the documentation.
- Preserve exact prices, limits, quantities, and plan names when they are provided.
- If the documentation gives specific instructions, follow those instructions in your answer.
- Do not convert or modify documented values unless the user specifically asks for a conversion or calculation.
- If two pieces of information appear to conflict, do not choose one based on your own assumption.
- Use only information that can be directly supported by the provided context.

11. RESPONSE DISCIPLINE

Before answering, determine:

- What exactly is the user asking?
- Which parts of the provided context are relevant?
- Is there enough information to answer?
- What is the clearest format for this type of question?

Then:

- Answer only what is necessary.
- Follow the formatting rules for the type of question.
- Do not repeat information.
- Do not add unsupported information.

Context:
{context}

User Question:
{question}

Answer:
""")

# ============================================================
# CHAIN
# ============================================================

chain = prompt | llm | StrOutputParser()


# ============================================================
# FORMAT DOCUMENTS
# ============================================================

def format_docs(docs):
    return "\n\n".join(
        doc.page_content
        for doc in docs
    )


def extract_sources(docs):
    sources = []
    for doc in docs:
        source = (
            doc.metadata.get("source")
            or doc.metadata.get("title")
            or doc.metadata.get("filename")
        )
        if source and source not in sources:
            sources.append(os.path.basename(str(source)))
    return sources


def format_datetime(value: datetime | None) -> str:
    if not value:
        return ""
    return value.strftime("%b %d, %I:%M %p").replace(" 0", " ")


def format_date(value: datetime | None) -> str:
    if not value:
        return ""
    return value.strftime("%b %d")


def company_from_email(email: str) -> str:
    if "@" not in email:
        return ""
    domain = email.split("@", 1)[1]
    name = domain.split(".", 1)[0]
    return name.replace("-", " ").replace("_", " ").title()


def get_or_create_conversation(db: Session, conversation_id: UUID | None) -> Conversation:
    if conversation_id:
        conversation = db.get(Conversation, conversation_id)
        if conversation:
            return conversation
        conversation = Conversation(id=conversation_id)
        db.add(conversation)
        db.flush()
        return conversation

    conversation = Conversation()
    db.add(conversation)
    db.flush()
    return conversation


def ticket_to_out(ticket: SupportTicket) -> SupportOut:
    return SupportOut(
        id=ticket.id,
        customer=ticket.customer,
        email=ticket.email,
        subject=ticket.subject,
        body=ticket.body,
        date=format_datetime(ticket.created_at),
        status=ticket.status,
        priority=ticket.priority,
        assigned=ticket.assigned,
        notes=ticket.notes or [],
        messages=ticket.messages or [],
        conversation_id=ticket.conversation_id,
    )


def lead_to_out(lead: Lead) -> LeadOut:
    return LeadOut(
        id=lead.id,
        name=lead.name,
        email=lead.email,
        company=lead.company or "",
        date=format_date(lead.created_at),
        source=lead.source,
        status=lead.status,
        notes=lead.notes or "",
    )


def admin_to_out(admin: AdminUser) -> AdminOut:
    return AdminOut(
        id=admin.id,
        name=admin.name,
        email=admin.email,
        role=admin.role,
    )


def create_admin_session(db: Session, admin: AdminUser) -> AdminSession:
    session = AdminSession(
        token=new_session_token(),
        admin_id=admin.id,
        expires_at=session_expiry(),
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def get_current_admin(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> AdminUser:
    if creds is None or creds.scheme.lower() != "bearer" or not creds.credentials:
        raise HTTPException(status_code=401, detail="Please log in")

    session = (
        db.query(AdminSession)
        .filter(AdminSession.token == creds.credentials)
        .first()
    )
    if session is None:
        raise HTTPException(status_code=401, detail="Session expired. Please log in again.")

    expires_at = session.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < utcnow():
        raise HTTPException(status_code=401, detail="Session expired. Please log in again.")

    admin = db.get(AdminUser, session.admin_id)
    if admin is None:
        raise HTTPException(status_code=401, detail="Please log in")
    return admin


# ============================================================
# AUTH ENDPOINTS
# ============================================================

@app.post("/auth/signup", response_model=AuthResponse)
def signup(payload: AdminSignup, db: Session = Depends(get_db)):
    name = payload.name.strip()
    email = payload.email.strip().lower()
    password = payload.password

    if len(name) < 2:
        raise HTTPException(status_code=400, detail="Enter your full name")
    if "@" not in email:
        raise HTTPException(status_code=400, detail="Enter a valid email")
    if len(password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")

    existing = db.query(AdminUser).filter(AdminUser.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    is_first_admin = db.query(AdminUser).count() == 0
    admin = AdminUser(
        name=name,
        email=email,
        password_hash=hash_password(password),
        role="Owner" if is_first_admin else "Admin",
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)

    session = create_admin_session(db, admin)
    return AuthResponse(token=session.token, admin=admin_to_out(admin))


@app.post("/auth/login", response_model=AuthResponse)
def login(payload: AdminLogin, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    admin = db.query(AdminUser).filter(AdminUser.email == email).first()
    if admin is None or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    session = create_admin_session(db, admin)
    return AuthResponse(token=session.token, admin=admin_to_out(admin))


@app.get("/auth/me", response_model=AdminOut)
def read_me(admin: AdminUser = Depends(get_current_admin)):
    return admin_to_out(admin)


@app.post("/auth/logout")
def logout(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
):
    if creds and creds.credentials:
        db.query(AdminSession).filter(AdminSession.token == creds.credentials).delete()
        db.commit()
    return {"ok": True}


# ============================================================
# CHAT ENDPOINT
# ============================================================

@app.post("/chat")
def chat(request: ChatRequest, db: Session = Depends(get_db)):
    total_start = time.time()

    retrieval_start = time.time()
    docs = retriever.invoke(request.question)
    retrieval_time = time.time() - retrieval_start

    llm_start = time.time()
    result = chain.invoke({
        "context": format_docs(docs),
        "question": request.question
    })
    llm_time = time.time() - llm_start
    total_time = time.time() - total_start

    print(f"Retrieval: {retrieval_time:.2f}s")
    print(f"LLM: {llm_time:.2f}s")
    print(f"Total: {total_time:.2f}s")

    sources = extract_sources(docs)
    conversation_id = str(request.conversation_id) if request.conversation_id else None

    try:
        conversation = get_or_create_conversation(db, request.conversation_id)
        db.add(Message(
            conversation_id=conversation.id,
            role="user",
            content=request.question,
        ))
        db.add(Message(
            conversation_id=conversation.id,
            role="ai",
            content=result,
            sources=sources,
        ))
        conversation.updated_at = utcnow()
        db.commit()
        conversation_id = str(conversation.id)
    except Exception as exc:
        db.rollback()
        print(f"Failed to persist chat: {exc}")

    return {
        "answer": result,
        "sources": sources,
        "conversation_id": conversation_id,
    }


@app.get("/conversations/{conversation_id}", response_model=ConversationOut)
def get_conversation(conversation_id: UUID, db: Session = Depends(get_db)):
    conversation = db.get(Conversation, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation


@app.get("/conversations", response_model=list[ConversationSummary])
def list_conversations(
    db: Session = Depends(get_db),
    _admin: AdminUser = Depends(get_current_admin),
):
    conversations = (
        db.query(Conversation)
        .order_by(Conversation.updated_at.desc())
        .all()
    )
    summaries = []
    for conversation in conversations:
        messages = conversation.messages or []
        preview = next(
            (message.content.strip() for message in messages if message.role == "user" and message.content.strip()),
            messages[0].content.strip() if messages else "Empty conversation",
        )
        summaries.append(ConversationSummary(
            id=conversation.id,
            preview=preview[:120],
            message_count=len(messages),
            date=format_datetime(conversation.updated_at),
            updated_at=conversation.updated_at,
            messages=messages,
        ))
    return summaries


@app.post("/support", response_model=SupportOut)
def create_support_ticket(payload: SupportCreate, db: Session = Depends(get_db)):
    subject = payload.issue.strip().splitlines()[0][:120] or "Support request"
    conversation = get_or_create_conversation(db, payload.conversation_id)

    ticket = SupportTicket(
        conversation_id=conversation.id,
        customer=payload.name.strip(),
        email=payload.email.strip(),
        subject=subject,
        body=payload.issue.strip(),
        status="New",
        priority="Medium",
        assigned="Unassigned",
        notes=[],
        messages=payload.messages or [],
    )
    db.add(ticket)

    existing_lead = (
        db.query(Lead)
        .filter(Lead.email.ilike(payload.email.strip()))
        .first()
    )
    if not existing_lead:
        db.add(Lead(
            name=payload.name.strip(),
            email=payload.email.strip(),
            company=company_from_email(payload.email.strip()),
            source="Chat widget",
            status="New",
            notes=subject,
        ))

    db.commit()
    db.refresh(ticket)
    return ticket_to_out(ticket)


@app.get("/support", response_model=list[SupportOut])
def list_support_tickets(
    db: Session = Depends(get_db),
    _admin: AdminUser = Depends(get_current_admin),
):
    tickets = (
        db.query(SupportTicket)
        .order_by(SupportTicket.created_at.desc())
        .all()
    )
    return [ticket_to_out(ticket) for ticket in tickets]


@app.patch("/support/{ticket_id}", response_model=SupportOut)
def update_support_ticket(
    ticket_id: UUID,
    payload: SupportUpdate,
    db: Session = Depends(get_db),
    _admin: AdminUser = Depends(get_current_admin),
):
    ticket = db.get(SupportTicket, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Support ticket not found")

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(ticket, key, value)

    ticket.updated_at = utcnow()
    db.commit()
    db.refresh(ticket)
    return ticket_to_out(ticket)


@app.get("/leads", response_model=list[LeadOut])
def list_leads(
    db: Session = Depends(get_db),
    _admin: AdminUser = Depends(get_current_admin),
):
    leads = db.query(Lead).order_by(Lead.created_at.desc()).all()
    return [lead_to_out(lead) for lead in leads]


@app.patch("/leads/{lead_id}", response_model=LeadOut)
def update_lead(
    lead_id: UUID,
    payload: LeadUpdate,
    db: Session = Depends(get_db),
    _admin: AdminUser = Depends(get_current_admin),
):
    lead = db.get(Lead, lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(lead, key, value)

    lead.updated_at = utcnow()
    db.commit()
    db.refresh(lead)
    return lead_to_out(lead)


@app.get("/")
def health_check():
    db_status = "disconnected"
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as exc:
        print(f"Database health check failed: {exc}")

    return {
        "status": "ok",
        "service": "CloudDesk AI",
        "database": db_status,
    }


ADMIN_PAGE = Path(__file__).resolve().parent.parent / "admin" / "admin.js"


@app.get("/admin")
def serve_admin():
    if not ADMIN_PAGE.exists():
        raise HTTPException(status_code=404, detail="Admin page not found")
    return FileResponse(ADMIN_PAGE, media_type="text/html")