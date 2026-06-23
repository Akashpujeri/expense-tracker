from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIRequestFactory

from exp_tracker.api.serializers.categories import CategorySerializer
from exp_tracker.models import Category


class CategorySerializerTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='alice', password='password123')
        self.existing_category = Category.objects.create(user=self.user, name='Food')

    def build_serializer(self, data):
        request = APIRequestFactory().get('/')
        request.user = self.user
        return CategorySerializer(data=data, context={'request': request})

    def test_blank_category_name_is_rejected(self):
        serializer = self.build_serializer({'name': '   ', 'color': '#123456'})

        self.assertFalse(serializer.is_valid())
        self.assertIn('name', serializer.errors)

    def test_duplicate_category_name_is_rejected_case_insensitively(self):
        serializer = self.build_serializer({'name': 'food', 'color': '#123456'})

        self.assertFalse(serializer.is_valid())
        self.assertIn('name', serializer.errors)
