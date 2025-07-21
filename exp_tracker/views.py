from django.shortcuts import render, redirect, get_object_or_404
from django.http import HttpResponse
from django.contrib.auth import login, logout
from django.contrib import messages
from django.contrib.auth.forms import UserCreationForm
from .models import Expense, Accounts, MonthlyBudget
from .forms import ExpenseForm, ReceiptUploadForm,BudgetForm
from django.views.generic.edit import FormView
from decimal import Decimal
from datetime import date
from dateutil.relativedelta import relativedelta
import plotly.express as px
from django.utils.safestring import mark_safe
import csv
from django.db.models import Sum
from pdf2image import convert_from_bytes
import pytesseract
import re
from django.contrib.auth.decorators import login_required
from .forms import CustomUserCreationForm
from django.template.loader import render_to_string

# Home page (can redirect to dashboard if authenticated)
def home_redirect(request):
    if request.user.is_authenticated:
        return redirect('dashboard')
    else:
        return redirect('login')
    
def logout_view(request):
    logout(request)
    return redirect('login')  # or your home page

def register(request):
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, 'Account created successfully. Please log in.')
            return redirect('login')
    else:
        form = UserCreationForm()
    context = {'form': form}
    return render(request, 'registration/register.html', context)

def user_logout(request):
    logout(request)
    return render(request, 'registration/logout_confirm.html')

def add_expense(request):
    if request.method == 'POST':
        form = ExpenseForm(request.POST, request.FILES)
        if form.is_valid():
            expense = form.save(commit=False)
            expense.user = request.user
            expense.save()
            account, created = Accounts.objects.get_or_create(user=request.user)
            account.expense_list.add(expense)
            return redirect('dashboard')
    else:
        form = ExpenseForm()
    return render(request, 'expenses/add_expenses.html', {'form': form})


def delete_expense(request, expense_id):
    if not request.user.is_authenticated:
        return HttpResponse("Unauthorized", status=401)
    expense = get_object_or_404(Expense, id=expense_id, user=request.user)
    expense.delete()
    return redirect('dashboard')

@login_required
def set_budget(request):
    today = date.today()
    first_of_month = today.replace(day=1)

    try:
        budget = MonthlyBudget.objects.get(user=request.user, month=first_of_month)
    except MonthlyBudget.DoesNotExist:
        budget = None

    if request.method == 'POST':
        form = BudgetForm(request.POST, instance=budget)
        if form.is_valid():
            budget_obj = form.save(commit=False)
            budget_obj.user = request.user
            budget_obj.month = first_of_month
            budget_obj.save()
           
            return redirect('dashboard')
    else:
        form = BudgetForm(instance=budget)

    return render(request, 'expenses/budget.html', {'form': form})
def expense_view(request):
    expenses = Expense.objects.filter(user=request.user).order_by('-date')
    grouped_expenses = {}
    for exp in expenses:
        key = exp.date.strftime('%Y-%m')
        if key not in grouped_expenses:
            grouped_expenses[key] = []
        grouped_expenses[key].append(exp)
    return render(request, 'expenses/expense_view.html', {'expense_data': grouped_expenses})

@login_required
def dashboard(request):
    total_expenses = Expense.objects.filter(user=request.user).aggregate(Sum('amount'))['amount__sum'] or 0
    monthly_budget = MonthlyBudget.objects.filter(user=request.user).first()
    remaining_budget = monthly_budget.amount - total_expenses if monthly_budget else 0

    # Example for Chart.js
    current_month = date.today().month
    monthly_expenses = Expense.objects.filter(user=request.user, date__month=current_month)
    chart_labels = [exp.date.strftime('%d %b') for exp in monthly_expenses]
    chart_data = [float(exp.amount) for exp in monthly_expenses]

    return render(request, 'dashboard.html', {
        'total_expenses': total_expenses,
        'monthly_budget': monthly_budget,
        'remaining_budget': remaining_budget,
        'recent_expenses': monthly_expenses.order_by('-date')[:5],
        'chart_labels': chart_labels,
        'chart_data': chart_data
    })

def short_term_expenses(request):
    expenses = Expense.objects.filter(user=request.user, long_term=False).order_by('-date')
    return render(request, 'expenses/short_term.html', {'expenses': expenses})

def long_term_expenses(request):
    expenses = Expense.objects.filter(user=request.user, long_term=True).order_by('-date')
    return render(request, 'expenses/long_term.html', {'expenses': expenses})

def upload_receipt(request):
    extracted_data = None
    if request.method == 'POST':
        form = ReceiptUploadForm(request.POST, request.FILES)
        if form.is_valid():
            file = request.FILES['receipt']
            images = convert_from_bytes(file.read())
            full_text = ''.join([pytesseract.image_to_string(img) for img in images])
            name = re.search(r'(?:Item|Description)[:\-]?\s*(.*)', full_text)
            amount = re.search(r'\$?\d+\.\d{2}', full_text)
            date_match = re.search(r'\d{4}-\d{2}-\d{2}', full_text)
            extracted_data = {
                'name': name.group(1).strip() if name else '',
                'amount': amount.group() if amount else '',
                'date': date_match.group() if date_match else '',
            }
    else:
        form = ReceiptUploadForm()
    return render(request, 'expenses/upload_receipt.html', {'form': form, 'data': extracted_data})


def smartwatch_dashboard(request):
    return render(request, 'smartwatch/dashboard.html')


def export_expenses_csv(request):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="expenses.csv"'
    writer = csv.writer(response)
    writer.writerow(['Name', 'Amount', 'Date', 'Long Term', 'End Date', 'Interest Rate'])
    expenses = Expense.objects.filter(user=request.user)
    for exp in expenses:
        writer.writerow([exp.name, exp.amount, exp.date, exp.long_term, exp.end_date, exp.interest_rate])
    return response

def export_expenses_pdf(request):
    expenses = Expense.objects.filter(user=request.user)
    html_string = render_to_string('expenses/export_pdf_template.html', {'expenses': expenses})
    html = HTML(string=html_string)
    pdf_file = html.write_pdf()
    response = HttpResponse(pdf_file, content_type='application/pdf')
    response['Content-Disposition'] = 'attachment; filename="expenses.pdf"'
    return response

@login_required
def delete_expense(request, expense_id):
    expense = get_object_or_404(Expense, id=expense_id, user=request.user)
    expense.delete()
    messages.success(request, "Expense deleted successfully.")
    return redirect(request.META.get('HTTP_REFERER', 'dashboard'))

@login_required
def edit_expense(request, expense_id):
    expense = get_object_or_404(Expense, id=expense_id, user=request.user)
    if request.method == 'POST':
        form = ExpenseForm(request.POST, request.FILES, instance=expense)
        if form.is_valid():
            form.save()
            messages.success(request, "Expense updated successfully.")
            return redirect(request.META.get('HTTP_REFERER', 'dashboard'))
    else:
        form = ExpenseForm(instance=expense)
    return render(request, 'expenses/add_expenses.html', {'form': form})