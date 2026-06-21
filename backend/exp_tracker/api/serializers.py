from django.contrib.auth.models import User
from rest_framework import serializers
from exp_tracker.models import Expense


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = [
            'id',
            'name',
            'amount',
            'date',
            'long_term',
            'interest_rate',
            'end_date',
            'monthly_expenses',
            'receipt',
        ]
        read_only_fields = ['id', 'monthly_expenses']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
