from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from agents import graph, executor, verifier
from tools import get_payments, get_orders, get_deployments, get_logs, get_events, reconcile
 
app = FastAPI()
 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
 
LAST_STATE = {}
 
@app.get("/")
def home():
    return {"status": "Agent Running - Gemini Enabled"}
 
@app.post("/investigate")
def investigate():
    global LAST_STATE
    # Graph runs: investigator -> reconciler -> planner -> END (stops for human approval)
    result = graph.invoke({
        "affected": [],
        "logs": [],
        "root_cause": "",
        "runbooks": [],
        "plan": "",
        "recovered": [],
        "verification": "",
        "report": "",
        "trace": []
    })
    LAST_STATE = result
 
    return {
        "payments": get_payments(),
        "orders": get_orders(),
        "affected": result.get("affected", []),
        "deployments": get_deployments(),
        "logs": get_logs(),
        "events": get_events(),
        "root_cause": result.get("root_cause", ""),
        "hypotheses": "Gemini analyzed logs + deployments + RAG runbooks",
        "trace": result.get("trace", []),
        "plan": result.get("plan", ""),
        "runbooks": result.get("runbooks", []),
    }
 
@app.post("/approve")
def approve(body: dict):
    global LAST_STATE
    if body.get("decision") != "APPROVED":
        return {"status": "REJECTED", "message": "Human rejected, no recovery done"}
 
    # Run executor + verifier manually after approval
    exec_result = executor(LAST_STATE)
    LAST_STATE.update(exec_result)
 
    ver_result = verifier(LAST_STATE)
    LAST_STATE.update(ver_result)
 
    return {
        "status": "RECOVERED",
        "recovered": exec_result.get("recovered", []),
        "verification": ver_result.get("verification", ""),
        "report": ver_result.get("report", ""),
        "trace": LAST_STATE.get("trace", []),
    }
 
@app.post("/verify")
def verify():
    remaining = reconcile()
    return {
        "remaining": len(remaining),
        "verification": f"{len(remaining)} remaining"
    }
 