from rest_framework import serializers

from exp_tracker.models import Category, Expense


class ExpenseSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Expense
        fields = [
            'id',
            'name',
            'description',
            'amount',
            'date',
            'long_term',
            'interest_rate',
            'end_date',
            'monthly_expenses',
            'payment_method',
            'is_recurring',
            'category',
            'receipt',
        ]
        read_only_fields = ['id', 'monthly_expenses']

    def validate_category(self, category):
        request = self.context.get('request')
        if category and request and category.user != request.user:
            raise serializers.ValidationError('Invalid category.')
        return category
