import random, datetime
 
# 100 Payments, 47 failed orders to simulate 9 AM incident
PAYMENTS = []
ORDERS = []
EVENTS = []
LOGS = []
 
base = datetime.datetime(2026, 12, 16, 9, 0, 0)
 
for i in range(1, 101):
    txn_id = f"TXN-{1000+i}"
    pay_id = f"PAY-{2000+i}"
    order_id = f"ORD-{3000+i}" if i > 47 else None  # First 47 = failed
    amount = random.choice([499, 999, 1299, 1999])
    ts = base + datetime.timedelta(minutes=random.randint(0,45))
 
    PAYMENTS.append({
        "txn_id": txn_id, "payment_id": pay_id, "amount": amount,
        "status": "SUCCESS", "timestamp": str(ts), "user": f"user{i}@gmail.com"
    })
    if order_id:
        ORDERS.append({"order_id": order_id, "payment_id": pay_id, "status": "CREATED", "amount": amount})
    EVENTS.append({"payment_id": pay_id, "event": "payment.success", "order_created": bool(order_id), "timestamp": str(ts)})
 
LOGS = [
    {"time": "09:00:12", "service": "checkout", "level": "INFO", "msg": "Deployed v2.4.1 - new order validation"},
    {"time": "09:05:33", "service": "order-service", "level": "ERROR", "msg": "Timeout after 5s - order creation failed for PAY-2001"},
    {"time": "09:07:11", "service": "kafka", "level": "WARN", "msg": "Event order.created dropped - consumer lag 1200ms"},
    {"time": "09:10:45", "service": "payment-service", "level": "INFO", "msg": "Payment SUCCESS for PAY-2005 amount 999"},
    {"time": "09:15:02", "service": "order-service", "level": "ERROR", "msg": "DB rollback failed - transaction not committed"},
    {"time": "09:20:19", "service": "checkout", "level": "ERROR", "msg": "NullPointer in OrderValidator - order_id is null"},
]
 
DEPLOYMENTS = [
    {"version": "v2.4.0", "time": "08:00", "status": "Stable"},
    {"version": "v2.4.1", "time": "09:00", "status": "FAILED - Caused incident", "changes": "Added new OrderValidator, changed DB timeout to 5s"},
]
 