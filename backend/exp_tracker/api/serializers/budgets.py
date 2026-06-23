from rest_framework import serializers

from exp_tracker.models import MonthlyBudget


class BudgetSerializer(serializers.ModelSerializer):
    class Meta:
        model = MonthlyBudget
        fields = ['id', 'amount', 'month']
        read_only_fields = ['id']
