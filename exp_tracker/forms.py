from django import forms
from .models import Expense, MonthlyBudget
from django.contrib.auth.models import User
from django.contrib.auth.forms import UserCreationForm
from django.core.exceptions import ValidationError



class CustomUserCreationForm(UserCreationForm):
    class Meta:
        model = User
        fields = ['username', 'password1', 'password2']

    def clean_password2(self):
        password1 = self.cleaned_data.get("password1")
        password2 = self.cleaned_data.get("password2")
        if password1 and password2 and password1 != password2:
            raise ValidationError("Passwords don't match")
        return password2

    def clean_username(self):
        username = self.cleaned_data['username']
        if User.objects.filter(username=username).exists():
            raise ValidationError("This username is already taken.")
        return username

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data['password1'])
        if commit:
            user.save()
        return user


class ExpenseForm(forms.ModelForm):
    long_term = forms.BooleanField(required=False)

    class Meta:
        model = Expense
        fields = ['name', 'amount', 'interest_rate', 'date', 'end_date', 'long_term', 'receipt']

        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control'}),
            'amount': forms.NumberInput(attrs={'class': 'form-control'}),
            'interest_rate': forms.NumberInput(attrs={'class': 'form-control'}),
            'date': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
            'end_date': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
            'long_term': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }

    def clean(self):
        cleaned_data = super().clean()
        long_term = cleaned_data.get("long_term")
        start_date = cleaned_data.get('date')

        if long_term:
            interest_rate = cleaned_data.get('interest_rate')
            end_date = cleaned_data.get('end_date')
            amount = cleaned_data.get('amount')

            if not end_date:
                self.add_error('end_date', 'End date is required for long-term expenses.')
            if not interest_rate:
                self.add_error('interest_rate', 'Interest rate is required for long-term expenses.')
            if not amount or amount <= 0:
                self.add_error('amount', 'Amount must be greater than zero.')

            cleaned_data['long_term'] = True
        else:
            cleaned_data['end_date'] = None
            cleaned_data['interest_rate'] = None
            cleaned_data['long_term'] = False

        return cleaned_data

class ReceiptUploadForm(forms.Form):
    file = forms.FileField(label='Upload Receipt (PDF)')

class BudgetForm(forms.ModelForm):
    class Meta:
        model = MonthlyBudget
        fields = ['amount']
        widgets = {
            'amount': forms.NumberInput(attrs={'class': 'form-control', 'placeholder': 'Enter monthly budget'})
        }

class BudgetForm(forms.ModelForm):
    class Meta:
        model = MonthlyBudget
        fields = ['amount']
        widgets = {
            'amount': forms.NumberInput(attrs={
                'class': 'form-control',
                'placeholder': 'Enter monthly budget',
                'required': True
            }),
        }
