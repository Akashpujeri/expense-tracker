from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response

from exp_tracker.api.serializers import BudgetSerializer
from exp_tracker.models import MonthlyBudget


class BudgetViewSet(viewsets.ModelViewSet):
    serializer_class = BudgetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return MonthlyBudget.objects.filter(user=self.request.user).order_by('-month')

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        month_value = serializer.validated_data.get('month') or timezone.now().date()
        budget, created = MonthlyBudget.objects.update_or_create(
            user=request.user,
            month__year=month_value.year,
            month__month=month_value.month,
            defaults={
                'amount': serializer.validated_data['amount'],
                'month': month_value,
            },
        )

        response_serializer = self.get_serializer(budget)
        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )
