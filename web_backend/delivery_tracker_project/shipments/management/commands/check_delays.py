from django.core.management.base import BaseCommand
from django.utils import timezone
from shipments.models import Shipment


class Command(BaseCommand):
    help = 'Check all active shipments and mark as Delayed if ETA has passed'

    def handle(self, *args, **options):
        now = timezone.now()
        candidates = Shipment.objects.exclude(
            status__in=['Delivered', 'Delayed']
        ).filter(planned_eta__isnull=False, planned_eta__lt=now)

        count = 0
        for shipment in candidates:
            self.stdout.write(
                f'  ⚠️  {shipment.tracking_number} | ETA was {shipment.planned_eta} | now {now} → DELAYED'
            )
            shipment.status = 'Delayed'
            shipment.save(update_fields=['status'])
            count += 1

        if count == 0:
            self.stdout.write(self.style.SUCCESS('✅ No delays detected. All shipments on time.'))
        else:
            self.stdout.write(self.style.WARNING(f'⚠️  {count} shipment(s) marked as Delayed.'))
