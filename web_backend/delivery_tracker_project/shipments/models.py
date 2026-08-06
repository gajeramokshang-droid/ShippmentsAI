from django.db import models
from django.utils import timezone

class Shipment(models.Model):

    tracking_number  = models.CharField(max_length=50, unique=True)
    sender_name      = models.CharField(max_length=100)
    receiver_name    = models.CharField(max_length=100)
    pickup_address   = models.TextField()
    delivery_address = models.TextField()

    STATUS_CHOICES = [
        ('Pending',          'Pending'),
        ('In Transit',       'In Transit'),
        ('Out for Delivery', 'Out for Delivery'),
        ('Delayed',          'Delayed'),
        ('Delivered',        'Delivered'),
    ]
    status = models.CharField(
        max_length=30, choices=STATUS_CHOICES, default='Pending'
    )

    # When the shipment is expected to arrive
    planned_eta = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

#   created_at = models.DateTimeField(auto_now_add=True)  When you create a new object (row in the database), Django automatically sets the field to the current date/time.

# It only happens once at creation — it does not update later when you edit the object.

    def is_delayed(self):
        """
        Returns True if:
        - planned_eta is set
        - current time has passed the ETA
        - shipment is NOT yet delivered
        """
        
        if self.planned_eta and self.status not in ('Delivered',):
            return timezone.now() > self.planned_eta
        return False

    def auto_update_delay(self):
        """
        Automatically sets status to 'Delayed' if ETA has passed.
        Call this before returning shipment data to the frontend.
        """
        if self.is_delayed() and self.status not in ('Delayed', 'Delivered'):
            self.status = 'Delayed'
            self.save(update_fields=['status'])

    def __str__(self):
        return f"{self.tracking_number} — {self.status}"

