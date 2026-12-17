from synthetic_data import PAYMENTS, ORDERS, EVENTS, LOGS, DEPLOYMENTS
 
# Tool 1: Get Logs
def get_logs():
    return LOGS
 
# Tool 2: Get Deployments
def get_deployments():
    return DEPLOYMENTS
 
# Tool 3: Get Payments
def get_payments():
    return PAYMENTS
 
# Tool 4: Get Orders
def get_orders():
    return ORDERS
 
# Tool 5: Get Events
def get_events():
    return EVENTS
 
# Tool 6: Reconcile - Core Logic
def reconcile():
    order_pay_ids = {o["payment_id"] for o in ORDERS}
    affected = [p for p in PAYMENTS if p["payment_id"] not in order_pay_ids]
    return affected
 
# Tool 7: Recreate Order with Idempotency
RECOVERED = {}
def recreate_order(payment_id, idempotency_key):
    # Idempotency: If already recovered, return same order, don't duplicate
    if idempotency_key in RECOVERED:
        return {"status": "ALREADY_RECOVERED", "order": RECOVERED[idempotency_key], "note": "Idempotency prevented duplicate"}
    new_order = {"order_id": f"ORD-RECOVERED-{payment_id}", "payment_id": payment_id, "status": "CREATED"}
    RECOVERED[idempotency_key] = new_order
    ORDERS.append(new_order)
    return {"status": "RECOVERED", "order": new_order}