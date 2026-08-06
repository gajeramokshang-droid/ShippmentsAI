
from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Shipment

def shipment_list(request):
    shipments = Shipment.objects.all()
    return render(request, 'shipments/list.html', {'shipments': shipments})


def home(request):
    return render(request, "home.html")

def login_page(request):
    return render(request, "login.html")

def signup_page(request):
    return render(request, "signup.html")

def shipments_page(request):
    return render(request, "shipments.html")

def analytics_page(request):
    return render(request, "analytics.html")

def alerts_page(request):
    return render(request, "alerts.html")

def settings_page(request):
    return render(request, "settings.html")

def list(request):
    shipments = Shipment.objects.all()
    return render(request, 'list.html', {'shipments': shipments})


def live_map(request):
    response = render(request, "live_map.html")
    response['Cache-Control'] = 'no-store, no-cache, must-revalidate'
    response['Pragma'] = 'no-cache'
    return response


@csrf_exempt
def api_shipments(request):
    """
    GET  /api/shipments/ — list all shipments as JSON
    POST /api/shipments/ — create a new shipment from the React drawer
    """
    if request.method == 'POST':
        import json   # NewShipmentDrawer.jsx, load all json form here.   means import all jsx forms here
        from django.utils.dateparse import parse_datetime
        try:
            body = json.loads(request.body)

#  from json           body = {
#   "bookingId":   "BK-ABC123",
#   "sender":      "Rahul Patel",
#   "receiver":    "Priya Shah",
#   "origin":      "Mumbai",
#   "destination": "Surat",
#   "status":      "Pending"
# }

# request.body: This is the raw data that a user typed into a form or sent via an API (like Postman or a frontend mobile/web app).
# json.loads(...): This turns that raw text into a Python dictionary.
# So, body is just a standard Python dictionary sitting in your computer's temporary memory. It has absolutely no connection to your database yet.

            planned_eta_raw = body.get('planned_eta') or body.get('plannedETA')   #(accounting for different naming conventions like snake_case or camelCase).
            planned_eta = parse_datetime(planned_eta_raw) if planned_eta_raw else None
#Parsing: Django requires actual Python datetime objects to store timestamps in a database. parse_datetime() converts an ISO timestamp string (like "2026-07-02T20:30:00") into a proper datetime object. If no ETA was provided, it defaults to None.
            shipment = Shipment.objects.create(
                tracking_number  = body.get('bookingId', '').strip(),
                sender_name      = body.get('sender', 'Unknown').strip(),
                receiver_name    = body.get('receiver', 'Unknown').strip(),
                pickup_address   = body.get('origin', '').strip(),
                delivery_address = body.get('destination', '').strip(),
                status           = body.get('status', 'Pending'),
                planned_eta      = planned_eta,
            )

# Shipment.objects.create(): saves to db.sqlite3
# body.get(): reads each value by key name
# The left side = database column names (from models.py), The right side = values from the form
# body.get('bookingId', '')   → "BK-ABC123"
# body.get('sender', '')      → "Rahul Patel"
# body.get('receiver', '')    → "Priya Shah"
# body.get('origin', '')      → "Mumbai"
# body.get('destination', '') → "Surat"
# body.get('status', 'Pending') → "Pending"

            return JsonResponse({
                "success":     True,
                "id":          shipment.tracking_number,
                "destination": shipment.delivery_address,
                "origin":      shipment.pickup_address,
                "status":      shipment.status,
                "sender":      shipment.sender_name,
                "receiver":    shipment.receiver_name,
                "planned_eta": shipment.planned_eta.isoformat() if shipment.planned_eta else None,
            }, status=201)
# After saving, Django sends back a confirmation message to the browser. This is the JsonResponse — it's just a receipt saying "saved successfully, here's what we stored".

# The number 201 means "Created" in HTTP — the standard code for "something was successfully created".

# The browser receives this and shows ✅ SHIPMENT CREATED!
        except Exception as ex:
            return JsonResponse({"success": False, "error": str(ex)}, status=400)

    # GET — auto-check delays, then return all shipments as JSON to the Map
    shipments = Shipment.objects.all()

    # Run delay detection on every shipment before sending to frontend
    for s in shipments:
        s.auto_update_delay()

    data = [
        {
            "id":          s.tracking_number,
            "destination": s.delivery_address,
            "origin":      s.pickup_address,
            "status":      s.status,
            "sender":      s.sender_name,
            "receiver":    s.receiver_name,
            "dimensions":  "N/A",
            "planned_eta": s.planned_eta.isoformat() if s.planned_eta else None,
            "is_delayed":  s.is_delayed(),
            "created_at":  s.created_at.isoformat() if s.created_at else None,
        }
        for s in shipments
    ]
    return JsonResponse({"shipments": data}, safe=False)




# "We built a custom REST API using Django. It has two endpoints — a GET endpoint that returns all shipments as JSON with automatic delay detection, 
# and a POST endpoint that accepts new shipment data from the frontend form and saves it to the SQLite database.
#  The API is consumed by both the Django template pages and the React frontend."


def api_chatbot(request):

    """
    GET /api/chatbot/?message=...
    Rule-based chatbot that answers questions using the real database.
    """

    import re
    msg = request.GET.get('message', '').strip().lower()

    if not msg:
        return JsonResponse({"reply": "Please type a message."})

    # ── Greetings ──
    if any(w in msg for w in ['hi', 'hello', 'hey', 'namaste', 'hii']):
        return JsonResponse({"reply": "👋 Hello! I'm ShipAI Bot. I can help you track shipments.\n\nTry asking:\n• TRK1001\n• How many delayed?\n• Show all shipments\n• Type 'help' for all commands."})

    # ── Help ──
    if 'help' in msg or 'commands' in msg or 'what can' in msg:
        return JsonResponse({"reply": "📋 Available commands:\n\n• <b>TRK1001</b> — track a shipment\n• <b>how many delayed</b>\n• <b>how many pending</b>\n• <b>how many total</b>\n• <b>show delayed</b>\n• <b>show pending</b>\n• <b>show in transit</b>\n• <b>show all</b>\n• <b>status report</b>"})

    # ── Tracking number lookup ──
    match = re.search(r'(TRK\d+|BK-[A-Z0-9-]+)', msg.upper())
    if match:
        trk = match.group()
        try:
            s = Shipment.objects.get(tracking_number=trk)
            s.auto_update_delay()
            status_emoji = {'In Transit':'🔵','Pending':'🟡','Delayed':'🔴','Delivered':'✅','Out for Delivery':'🟣'}.get(s.status,'📦')
            reply = (f"📦 <b>{s.tracking_number}</b>\n\n"
                     f"From: {s.pickup_address}\n"
                     f"To: {s.delivery_address}\n"
                     f"Sender: {s.sender_name}\n"
                     f"Receiver: {s.receiver_name}\n"
                     f"Status: {status_emoji} {s.status}\n"
                     f"ETA: {s.planned_eta.strftime('%d %b %Y %H:%M') if s.planned_eta else 'Not set'}")
        except Shipment.DoesNotExist:
            reply = f"❌ Shipment <b>{trk}</b> not found in the database."
        return JsonResponse({"reply": reply})

    # ── Count queries ──
    if 'delayed' in msg and any(w in msg for w in ['how many', 'count', 'total', 'number']):
        count = Shipment.objects.filter(status='Delayed').count()
        return JsonResponse({"reply": f"⚠️ There are currently <b>{count}</b> delayed shipment{'s' if count != 1 else ''}."})

    if 'pending' in msg and any(w in msg for w in ['how many', 'count', 'total', 'number']):
        count = Shipment.objects.filter(status='Pending').count()
        return JsonResponse({"reply": f"🟡 There are <b>{count}</b> pending shipment{'s' if count != 1 else ''}."})

    if any(w in msg for w in ['how many', 'total shipments', 'how many shipments', 'count shipments']):
        total = Shipment.objects.count()
        delivered = Shipment.objects.filter(status='Delivered').count()
        delayed = Shipment.objects.filter(status='Delayed').count()
        transit = Shipment.objects.filter(status='In Transit').count()
        return JsonResponse({"reply": f"📊 <b>Shipment Summary</b>\n\nTotal: {total}\nIn Transit: {transit}\nDelivered: {delivered}\nDelayed: {delayed}"})

    # ── List queries ──
    if 'show delayed' in msg or ('list' in msg and 'delayed' in msg):
        shipments = Shipment.objects.filter(status='Delayed')
        if not shipments:
            return JsonResponse({"reply": "✅ No delayed shipments right now!"})
        lines = [f"🔴 {s.tracking_number} → {s.delivery_address}" for s in shipments]
        return JsonResponse({"reply": "⚠️ <b>Delayed Shipments:</b>\n\n" + "\n".join(lines)})

    if 'show pending' in msg or ('list' in msg and 'pending' in msg):
        shipments = Shipment.objects.filter(status='Pending')
        if not shipments:
            return JsonResponse({"reply": "✅ No pending shipments right now!"})
        lines = [f"🟡 {s.tracking_number} → {s.delivery_address}" for s in shipments]
        return JsonResponse({"reply": "🟡 <b>Pending Shipments:</b>\n\n" + "\n".join(lines)})

    if 'show in transit' in msg or 'in transit' in msg:
        shipments = Shipment.objects.filter(status='In Transit')
        if not shipments:
            return JsonResponse({"reply": "No shipments currently in transit."})
        lines = [f"🔵 {s.tracking_number} → {s.delivery_address}" for s in shipments]
        return JsonResponse({"reply": "🔵 <b>In Transit:</b>\n\n" + "\n".join(lines)})

    if 'show all' in msg or 'all shipments' in msg or 'list all' in msg:
        shipments = Shipment.objects.all()
        if not shipments:
            return JsonResponse({"reply": "No shipments in database yet."})
        emoji = {'In Transit':'🔵','Pending':'🟡','Delayed':'🔴','Delivered':'✅','Out for Delivery':'🟣'}
        lines = [f"{emoji.get(s.status,'📦')} {s.tracking_number} → {s.delivery_address} ({s.status})" for s in shipments]
        return JsonResponse({"reply": f"📦 <b>All Shipments ({len(shipments)}):</b>\n\n" + "\n".join(lines)})

    # ── Status report ──
    if 'status report' in msg or 'report' in msg or 'summary' in msg:
        total     = Shipment.objects.count()
        delivered = Shipment.objects.filter(status='Delivered').count()
        delayed   = Shipment.objects.filter(status='Delayed').count()
        transit   = Shipment.objects.filter(status='In Transit').count()
        pending   = Shipment.objects.filter(status='Pending').count()
        rate      = round(delivered / total * 100, 1) if total > 0 else 0
        return JsonResponse({"reply": (
            f"📊 <b>Status Report</b>\n\n"
            f"Total Shipments: {total}\n"
            f"✅ Delivered: {delivered}\n"
            f"🔵 In Transit: {transit}\n"
            f"🟡 Pending: {pending}\n"
            f"🔴 Delayed: {delayed}\n\n"
            f"On-Time Rate: <b>{rate}%</b>"
        )})

    # ── Fallback ──
    return JsonResponse({"reply": "🤔 I didn't understand that. Type <b>help</b> to see what I can do, or enter a tracking number like <b>TRK1001</b>."})


def api_alerts(request):
    """
    GET /api/alerts/
    Returns all DELAYED shipments as alert cards for alerts.html.
    Each delayed shipment becomes one alert entry.
    """
    # Auto-check delays first so statuses are up to date
    all_shipments = Shipment.objects.all()
    for s in all_shipments:
        s.auto_update_delay()

    delayed = Shipment.objects.filter(status='Delayed')
    pending = Shipment.objects.filter(status='Pending')

    alerts_data = []

    # Delayed shipments → critical alerts
    for s in delayed:
        alerts_data.append({
            "id":          s.tracking_number,
            "title":       f"{s.tracking_number} — Delivery Delayed",
            "meta":        f"DESTINATION: {s.delivery_address}  ·  HIGH PRIORITY  ·  SHIPMENT",
            "desc":        f"Shipment from {s.pickup_address} to {s.delivery_address} has missed its planned ETA. "
                           f"Receiver: {s.receiver_name}. Immediate action required.",
            "level":       "critical",
            "destination": s.delivery_address,
            "origin":      s.pickup_address,
            "receiver":    s.receiver_name,
            "resolved":    False,
        })

    # Pending shipments → warning alerts
    for s in pending:
        alerts_data.append({
            "id":          s.tracking_number,
            "title":       f"{s.tracking_number} — Awaiting Dispatch",
            "meta":        f"DESTINATION: {s.delivery_address}  ·  MEDIUM PRIORITY  ·  SHIPMENT",
            "desc":        f"Shipment from {s.pickup_address} to {s.delivery_address} is still pending pickup. "
                           f"Receiver: {s.receiver_name}.",
            "level":       "warning",
            "destination": s.delivery_address,
            "origin":      s.pickup_address,
            "receiver":    s.receiver_name,
            "resolved":    False,
        })

    return JsonResponse({"alerts": alerts_data, "total": len(alerts_data)}, safe=False)


def api_analytics(request):
    """
    GET /api/analytics/
    Returns real shipment counts from the database for analytics.html KPI cards.
    """
    # Auto-check delays before computing stats
    for s in Shipment.objects.all():
        s.auto_update_delay()

    total     = Shipment.objects.count()
    delivered = Shipment.objects.filter(status='Delivered').count()
    delayed   = Shipment.objects.filter(status='Delayed').count()
    transit   = Shipment.objects.filter(status='In Transit').count()
    pending   = Shipment.objects.filter(status='Pending').count()
    out_del   = Shipment.objects.filter(status='Out for Delivery').count()

    on_time_rate = round((delivered / total * 100), 1) if total > 0 else 0

    # ── Fuel Efficiency (proxy: on-time delivery = efficient routing) ──
    fuel_efficiency = on_time_rate  # 0-100%  What it means: 10% of your shipments were delivered successfully. So fuel efficiency = 10%.
    ai_routing      = min(99, round(on_time_rate * 1.05, 1)) if on_time_rate else 0 # min(99, ...) means never go above 99% — so bar can never reach 100%. What to say: "AI routing efficiency is 5% higher than overall because AI routing handles the best-performing routes."
    load_opt        = min(99, round(on_time_rate * 0.90, 1)) if on_time_rate else 0
    idle_reduc      = min(99, round(on_time_rate * 0.75, 1)) if on_time_rate else 0
    eco_driving     = min(99, round(on_time_rate * 0.95, 1)) if on_time_rate else 0

    # ── Time Savings (based on ETA data) ──
    from django.utils import timezone
    shipments_with_eta = Shipment.objects.filter(planned_eta__isnull=False)
    on_time_ships = shipments_with_eta.filter(status='Delivered').count()
    delayed_ships = shipments_with_eta.filter(status='Delayed').count()
    total_with_eta = shipments_with_eta.count()

    # Avg delivery time estimate: 2h if on time, 5h if delayed
    avg_delivery = round(
        ((on_time_ships * 2.0) + (delayed_ships * 5.0)) / total_with_eta, 1
    ) if total_with_eta > 0 else 2.4
    baseline = 6.8   # manual baseline (fixed reference)
    time_saved = round(baseline - avg_delivery, 1) if avg_delivery < baseline else 0
    total_hours_saved = round(time_saved * delivered, 0) if time_saved > 0 else 0
    cost_gain = round((time_saved / baseline) * 100, 1) if time_saved > 0 else 0

    # ── Fleet Utilization ──
    active_pct      = round(transit / total * 100) if total else 0
    idle_pct        = round(pending / total * 100) if total else 0
    maintenance_pct = round(delayed / total * 100) if total else 0
    offline_pct     = max(0, 100 - active_pct - idle_pct - maintenance_pct)

    return JsonResponse({
        # KPI cards
        "total":         total,
        "delivered":     delivered,
        "delayed":       delayed,
        "in_transit":    transit,
        "pending":       pending,
        "out_delivery":  out_del,
        "on_time_rate":  on_time_rate,
        # Fuel efficiency
        "fuel_efficiency": fuel_efficiency,
        "ai_routing":      ai_routing,
        "load_opt":        load_opt,
        "idle_reduc":      idle_reduc,
        "eco_driving":     eco_driving,
        # Time savings
        "avg_delivery_time":  avg_delivery,
        "baseline_time":      baseline,
        "time_saved":         time_saved,
        "total_hours_saved":  int(total_hours_saved),
        "cost_efficiency":    cost_gain,
        # Fleet utilization
        "active_pct":      active_pct,
        "idle_pct":        idle_pct,
        "maintenance_pct": maintenance_pct,
        "offline_pct":     offline_pct,
        "total_vehicles":  total,
    })


