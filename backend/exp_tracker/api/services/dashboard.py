from django.db.models import Sum
from django.utils import timezone

from exp_tracker.models import Expense, MonthlyBudget
from exp_tracker.api.serializers import ExpenseSerializer


def get_monthly_dashboard_summary(user):
    today = timezone.now()
    current_month = today.month
    current_year = today.year

    expenses = Expense.objects.filter(
        user=user,
        date__month=current_month,
        date__year=current_year,
    )
    total_spend = expenses.aggregate(total=Sum('amount'))['total'] or 0

    budget = MonthlyBudget.objects.filter(
        user=user,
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

    return {
        'total_spend': total_spend,
        'budget_amount': budget_amount,
        'remaining_budget': budget_amount - total_spend,
        'recent_expenses': ExpenseSerializer(
            expenses.order_by('-date', '-id')[:5],
            many=True,
        ).data,
        'category_totals': list(category_totals),
    }
