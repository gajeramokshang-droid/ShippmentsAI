from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('login/', views.login_page, name='login'),
    path('signup/', views.signup_page, name='signup'),
    path('shipments/', views.shipments_page, name='shipments'),
    path('analytics/', views.analytics_page, name='analytics'),
    path('alerts/', views.alerts_page, name='alerts'),
    path('settings/', views.settings_page, name='settings'),
    path('list/', views.list, name='list'),
    path('live-map/', views.live_map, name='live_map'),
    # JSON API consumed by the React frontend LiveMapView
    path('api/shipments/', views.api_shipments, name='api_shipments'),
    path('api/alerts/',    views.api_alerts,    name='api_alerts'),
    path('api/analytics/', views.api_analytics, name='api_analytics'),
    path('api/chatbot/',   views.api_chatbot,   name='api_chatbot'),
]

