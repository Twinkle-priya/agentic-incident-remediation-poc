# Agentic AI Incident Remediation POC
 
An agentic AI system that investigates production incidents, finds root cause using Gemini, and safely recovers affected transactions with human approval.
 
## Problem
After deployment v2.4.1, 100 payments succeeded but only 53 orders were created. 47 payments were affected - money deducted, no order created.
 
## Solution - Multi-Agent Workflow
Investigator -> Reconciler -> Planner -> Human Approval -> Executor -> Verifier
 
- **Investigator:** Analyzes logs + deployments via Gemini 3.8 Flash
- **Reconciler:** Reconciles payments vs orders, searches RAG runbooks
- **Planner:** Creates safe recovery plan with idempotency
- **Executor:** Recovers orders only after human approval
- **Verifier:** Verifies 47 affected -> 0 remaining
 
## Tech Stack
- Frontend: React
- Backend: FastAPI (Python)
- Orchestration: LangGraph
- LLM: Google Gemini 3.8 Flash
- RAG: Runbook search
- Data: Synthetic data simulating production DB
 
## How to Run
 
### Backend
cd backend
pip install -r requirements.txt
# Create .env from .env.example and add your GEMINI_API_KEY
python -m uvicorn main:app --reload --port 8000
 
### Frontend
cd frontend
npm install
npm run dev
 
Open http://localhost:5173
 
