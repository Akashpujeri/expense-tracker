from django.urls import path, include
from django.contrib.auth.decorators import login_required
from django.views.generic import TemplateView
from django.contrib.auth import views as auth_views
from django.contrib.auth.views import LogoutView
from .views import smartwatch_dashboard
from . import views

urlpatterns = [
    path('', views.dashboard, name='home'), 
    path('login/', auth_views.LoginView.as_view(template_name='registration/login.html'), name='login'),
    path('logout/', auth_views.LogoutView.as_view(next_page='login'), name='logout'),
    path('register/', views.register, name='register'),
    path('dashboard/', login_required(views.dashboard), name='dashboard'),

    # Expense Views
    path('expenses/add/', login_required(views.add_expense), name='add_expense'),
    path('expenses/<int:expense_id>/edit/', views.edit_expense, name='edit_expense'),
    path('expenses/delete/<int:expense_id>/', views.delete_expense, name='delete_expense'),
    path('expenses/short-term/', login_required(views.short_term_expenses), name='short_term_expenses'),
    path('expenses/long-term/', login_required(views.long_term_expenses), name='long_term_expenses'),

    

    # Auth
    path('accounts/register/', views.register, name='register'),
    path('accounts/', include('django.contrib.auth.urls')),
    path('logout/', views.user_logout, name='logout'),
    path('accounts/logout-success/', TemplateView.as_view(template_name='logged_out.html'), name='logout_success'),

    # Delete
    path('expenses/delete/<int:expense_id>/', login_required(views.delete_expense), name='delete_expense'),

    # OCR Upload
    path('upload-receipt/', login_required(views.upload_receipt), name='upload_receipt'),

    # Budget
    path('budget/', login_required(views.set_budget), name='set_budget'),

    path('api/', include('exp_tracker.api.urls')),           # DRF API
    path('smartwatch/', smartwatch_dashboard, name='smartwatch_dashboard'),
    
]

