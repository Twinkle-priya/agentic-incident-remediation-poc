# Simple RAG - No vector DB needed for POC, keyword search is enough to demo
RUNBOOKS = [
    {"id": "RB-01", "title": "Payment deducted but order failed - 2024", "content": "Root cause was order-service timeout. Fix: Retry order creation with idempotency_key = payment_id. Verify payment SUCCESS before retry. Alert if payment without order > 2 min."},
    {"id": "RB-02", "title": "Kafka event dropped", "content": "If order.created event missing, check Kafka consumer lag. Re-emit event from payment.success. Do not double-charge customer."},
    {"id": "RB-03", "title": "DB rollback issue", "content": "If DB transaction not committed, check OrderValidator null error. Fix validator, then retry order creation."},
]
 
def search_runbooks(query: str):
    # Simple keyword RAG
    results = []
    q = query.lower()
    for r in RUNBOOKS:
        if any(w in r["content"].lower() for w in q.split()):
            results.append(r)
    return results if results else RUNBOOKS