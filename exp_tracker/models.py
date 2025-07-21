from django.db import models
from django.contrib.auth.models import User
from datetime import datetime, date

class Accounts(models.Model):
    name = models.CharField(max_length=50)
    expense = models.FloatField(default=0)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    expense_list = models.ManyToManyField('Expense', blank=True)

    def __str__(self):
        return self.name

class Expense(models.Model):
    name = models.CharField(max_length=50)
    account = models.FloatField(default=0)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    date = models.DateField(null=False, default=datetime.now)
    long_term = models.BooleanField(default=False)
    interest_rate = models.FloatField(default=0, null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    monthly_expenses = models.FloatField(default=0, null=True, blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    receipt = models.FileField(upload_to='receipts/', null=True, blank=True)

    def save(self, *args, **kwargs):
        if self.long_term and self.end_date:
            self.monthly_expenses = self.calculate_monthly_expenses()
        super().save(*args, **kwargs)

    def calculate_monthly_expenses(self):
        if not self.date or not self.end_date or self.amount <= 0:
            return 0

        total_months = (self.end_date.year - self.date.year) * 12 + (self.end_date.month - self.date.month)
        if total_months <= 0:
            return float(self.amount)

        if not self.interest_rate or self.interest_rate == 0:
            return float(self.amount) / total_months

        monthly_rate = self.interest_rate / 12 / 100
        monthly_expense = float(self.amount) * monthly_rate / (1 - (1 + monthly_rate) ** -total_months)
        return monthly_expense

    def __str__(self):
        return self.name


class MonthlyBudget(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    month = models.DateField(default=date.today)

    class Meta:
        unique_together = ('user', 'month')  # One budget per user per month

    def __str__(self):
        return f"{self.user.username} - {self.month.strftime('%B %Y')}"