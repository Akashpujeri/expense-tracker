from django.contrib.auth import authenticate
from django.db.models import Sum
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView

from exp_tracker.models import Category, Expense, MonthlyBudget
from .serializers import (
    BudgetSerializer,
    CategorySerializer,
    ExpenseSerializer,
    LoginSerializer,
    RegisterSerializer,
)


class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Expense.objects.filter(user=self.request.user).order_by('-date', '-id')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Category.objects.filter(user=self.request.user).order_by('name')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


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


class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        today = timezone.now()
        current_month = today.month
        current_year = today.year

        expenses = Expense.objects.filter(
            user=request.user,
            date__month=current_month,
            date__year=current_year,
        )
        total_spend = expenses.aggregate(total=Sum('amount'))['total'] or 0

        budget = MonthlyBudget.objects.filter(
            user=request.user,
            month__month=current_month,
            month__year=current_year,
        ).first()
        budget_amount = budget.amount if budget else 0

        category_totals = (
            expenses.exclude(category__isnull=True)
            .values('category__name')
            .annotate(total=Sum('amount'))
            .order_by('-total')
        )

        response = {
            'total_spend': total_spend,
            'budget_amount': budget_amount,
            'remaining_budget': budget_amount - total_spend,
            'recent_expenses': ExpenseSerializer(
                expenses.order_by('-date', '-id')[:5],
                many=True,
            ).data,
            'category_totals': list(category_totals),
        }
        return Response(response)


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)
            return Response(
                {
                    'message': 'User created successfully',
                    'token': token.key,
                    'user': {
                        'id': user.id,
                        'username': user.username,
                        'email': user.email,
                    },
                },
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = authenticate(
                username=serializer.validated_data['username'],
                password=serializer.validated_data['password']
            )
            if user is not None:
                token, _ = Token.objects.get_or_create(user=user)
                return Response(
                    {
                        'token': token.key,
                        'user': {
                            'id': user.id,
                            'username': user.username,
                            'email': user.email,
                        },
                    }
                )
            return Response(
                {'detail': 'Invalid username or password'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()
        return Response({'message': 'Logged out successfully'})

