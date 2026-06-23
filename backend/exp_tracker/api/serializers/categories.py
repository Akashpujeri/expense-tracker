from rest_framework import serializers

from exp_tracker.models import Category


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'color', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_name(self, value):
        normalized_name = value.strip()
        if not normalized_name:
            raise serializers.ValidationError('Category name cannot be empty.')

        user = self.context['request'].user
        if Category.objects.filter(user=user, name__iexact=normalized_name).exists():
            raise serializers.ValidationError('You already have a category with this name.')

        return normalized_name
