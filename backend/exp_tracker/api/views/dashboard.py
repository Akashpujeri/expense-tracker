from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from exp_tracker.api.services.dashboard import get_monthly_dashboard_summary


class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(get_monthly_dashboard_summary(request.user))
