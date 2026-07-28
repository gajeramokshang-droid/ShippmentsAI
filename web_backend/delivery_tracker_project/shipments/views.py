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
#             body.get('bookingId', '')   → "BK-ABC123"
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
# and a POST endpoint that accepts new shipment data from the frontend form and saves it to the SQLite database. The API is consumed by both the Django template pages and the React frontend."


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
        alerts_data.append
        ({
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

    return JsonResponse({
        "total":         total,
        "delivered":     delivered,
        "delayed":       delayed,
        "in_transit":    transit,
        "pending":       pending,
        "out_delivery":  out_del,
        "on_time_rate":  on_time_rate,
    })


