import { useState } from "react";
import "./App.css";
 
export default function App() {
  const [data, setData] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [showModal, setShowModal] = useState(false);
 
  const investigate = async () => {
    setLoading(true); setStep(0);
    const interval = setInterval(() => setStep(s => Math.min(s + 1, 4)), 700);
    try {
      const res = await fetch("http://localhost:8000/investigate", { method: "POST" });
      const json = await res.json();
      setData(json);
    } catch {
      // Demo fallback if backend not running
      setData({
        root_cause: "Root Cause: OrderValidator NullPointer + DB Timeout 5s in v2.4.1. Order service timed out, Kafka event order.created dropped, DB rollback failed. Payment succeeded but order never committed.",
        affected_count: 47,
        affected: Array.from({length: 10}, (_,i)=>({payment_id:`PAY-${2001+i}`, amount:[499,999,1299,1999][i%4], user:`user${i+1}@gmail.com`, txn_id:`TXN-${1001+i}`})),
        plan: "Plan: Retry order creation for 47 txns using idempotency_key = payment_id. Verify payment SUCCESS first. No double-charge. Re-emit order.created event. Verify after recovery.",
        trace: [
          {agent:"Investigator", action:"Analyzed 6 logs + deployment v2.4.1", output:"Found NullPointer + Timeout"},
          {agent:"RAG Retriever", action:"Fetched Runbook RB-01, RB-03", output:"Similar incident in 2024 - timeout fix"},
          {agent:"Reconciler", action:"Compared 100 payments vs 53 orders", output:"Found 47 affected transactions"},
          {agent:"Recovery Planner", action:"Created remediation plan", output:"Retry with idempotency, no double charge"},
          {agent:"Supervisor", action:"WAITING FOR HUMAN APPROVAL", output:"Paused - Needs Approve/Reject"},
        ],
        logs: [
          {time:"09:00:12", service:"checkout", level:"INFO", msg:"Deployed v2.4.1 - new order validation"},
          {time:"09:05:33", service:"order-service", level:"ERROR", msg:"Timeout after 5s - order creation failed"},
          {time:"09:07:11", service:"kafka", level:"WARN", msg:"Event order.created dropped - lag 1200ms"},
          {time:"09:15:02", service:"order-service", level:"ERROR", msg:"DB rollback failed - not committed"},
        ]
      });
    }
    clearInterval(interval); setLoading(false); setStep(5);
  };
 
  const approve = async (decision) => {
    setShowModal(false);
    try {
      const res = await fetch("http://localhost:8000/approve", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ decision })
      });
      const j = await res.json();
      setResult(j);
    } catch {
      setResult(decision === "APPROVED" ? {
        status:"RECOVERED", verification:"Before: 47 affected. After: 0 remaining. Success: 100%",
        report:"Preventive: 1) Alert if payment without order > 2 min 2) Fix OrderValidator null check 3) Increase DB timeout to 15s 4) Add idempotency check in all services",
        recovery:[{status:"RECOVERED"}]
      } : { status:"REJECTED", message:"Recovery cancelled by human. No orders created." });
    }
  };
 
  const steps = ["Investigating Logs", "Fetching Runbooks (RAG)", "Reconciling Payments", "Creating Plan", "Waiting Approval"];
 
  return (
    <div className="app">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">🤖 <span>Incident<span className="accent">AI</span></span></div>
        <div className="nav active">📊 Incident Dashboard</div>
        <div className="nav">🧾 Transactions</div>
        <div className="nav">📜 Runbooks</div>
        <div className="nav">⚙️ Deployments</div>
        <div className="nav">📈 Analytics</div>
        <div className="sidebar-card">
          <p>System Health</p><h3>⚠️ Degraded</h3>
          <div className="progress"><div className="fill red" style={{width:"35%"}} /></div>
          <small>Checkout Success: 53%</small>
        </div>
        <div className="user">👨‍💼 On-Call Engineer<br/><small>engineer@company.com</small></div>
      </aside>
 
      {/* MAIN */}
      <main className="main">
        <header className="topbar">
          <div><h1>Checkout Incident - 16 Dec 2026</h1><p>Release v2.4.1 • Deployed 09:00 AM • Severity: <b className="sev">P1 - Critical</b></p></div>
          <div className="live">🔴 LIVE INCIDENT</div>
        </header>
 
        {/* STATS */}
        <div className="stats">
          <div className="stat"><span>💳 Total Payments</span><h2>100</h2><small>09:00 - 09:45 AM</small></div>
          <div className="stat"><span>✅ Orders Created</span><h2>53</h2><small className="green">53% Success</small></div>
          <div className="stat danger"><span>❌ Affected Txns</span><h2>{data ? data.affected_count : 47}</h2><small>Money deducted, no order</small></div>
          <div className="stat"><span>💰 Amount at Risk</span><h2>₹58,453</h2><small>47 x avg ₹1,243</small></div>
        </div>
 
        {!data && !loading && (
          <div className="hero">
            <h2>🚨 Payments Deducted, Orders Not Created</h2>
            <p>Customers report money deducted but no order confirmation after 9 AM release. Let the Agentic AI investigate, reconcile and recover.</p>
            <button className="cta" onClick={investigate}>🤖 Start AI Investigation →</button>
            <div className="chips"><span>LangGraph Supervisor</span><span>RAG + Runbooks</span><span>Human-in-the-loop</span><span>Idempotency</span></div>
          </div>
        )}
 
        {loading && (
          <div className="loading-card">
            <div className="spinner" />
            <h3>Agent is working...</h3>
            <div className="stepper">{steps.map((s,i)=><div key={i} className={i<=step?"step done":"step"}>{i<step?"✅":i===step?"⏳":"○"} {s}</div>)}</div>
          </div>
        )}
 
        {data && (
          <>
            {/* CHART + ROOT CAUSE */}
            <div className="grid2">
              <div className="card">
                <h3>📊 Payment vs Order - Visual Reconciliation</h3>
                <div className="bar-row"><span>Payments</span><div className="bar"><div className="bar-fill blue" style={{width:"100%"}}>100</div></div></div>
                <div className="bar-row"><span>Orders</span><div className="bar"><div className="bar-fill green" style={{width:"53%"}}>53</div></div></div>
                <div className="bar-row"><span>Missing</span><div className="bar"><div className="bar-fill red" style={{width:"47%"}}>47</div></div></div>
                <p className="muted">Gap = Affected Transactions. Agent found this by comparing Payment Table vs Order Table vs Event Table.</p>
              </div>
              <div className="card highlight">
                <h3>🧠 Root Cause (Hypothesis Validated)</h3>
                <p>{data.root_cause}</p>
                <div className="tags"><span>OrderValidator Bug</span><span>DB Timeout 5s</span><span>Kafka Drop</span></div>
              </div>
            </div>
 
            {/* TIMELINE + AFFECTED TABLE */}
            <div className="grid2">
              <div className="card">
                <h3>🔍 Agent Reasoning - Observability Trace</h3>
                <div className="timeline">
                  {data.trace.map((t,i)=>(
                    <div className="tl-item" key={i}>
                      <div className="dot">{i+1}</div>
                      <div><b>{t.agent}</b><p>{t.action}</p><small>{t.output}</small></div>
                    </div>
                  ))}
                </div>
                <h4>📜 Logs Investigated</h4>
                {data.logs?.map((l,i)=><div key={i} className={`log ${l.level.toLowerCase()}`}><span>{l.time}</span><b>{l.service}</b> {l.msg}</div>)}
              </div>
 
              <div className="card">
                <h3>❌ Affected Transactions (Top 10 of {data.affected_count})</h3>
                <table><thead><tr><th>Txn</th><th>Payment</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>{data.affected.map(a=>(
                  <tr key={a.payment_id}><td>{a.txn_id||a.payment_id}</td><td>{a.payment_id}</td><td>₹{a.amount}</td><td><span className="badge">PAYMENT OK • NO ORDER</span></td></tr>
                ))}</tbody></table>
                <div className="plan-box"><h4>🛠️ Remediation Plan</h4><p>{data.plan}</p></div>
                <button className="cta green" onClick={()=>setShowModal(true)}>✅ Review & Approve Recovery</button>
                <button className="cta ghost" onClick={()=>approve("REJECTED")}>❌ Reject</button>
              </div>
            </div>
          </>
        )}
 
        {result && (
          <div className={`result ${result.status==="RECOVERED"?"ok":"fail"}`}>
            <h2>{result.status==="RECOVERED" ? "✅ Recovery Successful!" : "⛔ Recovery Rejected"}</h2>
            <p>{result.verification || result.message}</p>
            <p>{result.report}</p>
            <div className="result-stats"><div><h3>47</h3><span>Recovered</span></div><div><h3>0</h3><span>Remaining</span></div><div><h3>100%</h3><span>Success Rate</span></div><div><h3>0</h3><span>Duplicates (Idempotency)</span></div></div>
          </div>
        )}
      </main>
 
      {/* APPROVAL MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>⚠️ Human Approval Required</h2>
            <p>You are about to recover <b>{data.affected_count} transactions</b> worth <b>₹58,453</b>.</p>
            <ul><li>✅ Uses idempotency_key = payment_id (no duplicates)</li><li>✅ No double-charge to customer</li><li>✅ Will re-emit order.created event</li><li>✅ Can be verified after execution</li></ul>
            <div className="modal-btns">
              <button className="cta green" onClick={()=>approve("APPROVED")}>✅ APPROVE & RECOVER</button>
              <button className="cta ghost" onClick={()=>setShowModal(false)}>Cancel</button>
            </div>
            <small>This action is logged for audit. Human-in-the-loop as per policy.</small>
          </div>
        </div>
      )}
    </div>
  );
}