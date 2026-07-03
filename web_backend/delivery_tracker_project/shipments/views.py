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
        import json
        from django.utils.dateparse import parse_datetime
        try:
            body = json.loads(request.body)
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
           #upperone This interacts with the database via Django's ORM to map the JSON keys to your Shipment database columns Shipment.objects.create(...): This is the step that finally takes that data and saves it into your database.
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
