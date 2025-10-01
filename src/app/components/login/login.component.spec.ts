import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;

  beforeEach(async () => {
    const authServiceMock = {
      login: jest.fn()
    };

    const routerMock = {
      navigate: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    authService = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.loginForm.value).toEqual({
      userName: '',
      password: ''
    });
  });

  it('should validate required fields', () => {
    expect(component.loginForm.valid).toBeFalsy();

    component.loginForm.patchValue({
      userName: 'testuser',
      password: 'password123'
    });

    expect(component.loginForm.valid).toBeTruthy();
  });

  it('should call authService.login on form submit', () => {
    const mockResponse = {
      success: true,
      accessToken: 'token',
      refreshToken: 'refresh',
      user: { id: 1, userName: 'test' }
    };

    authService.login.mockReturnValue(of(mockResponse));

    component.loginForm.patchValue({
      userName: 'testuser',
      password: 'password123'
    });

    component.onSubmit();

    expect(authService.login).toHaveBeenCalledWith({
      userName: 'testuser',
      password: 'password123'
    });
  });

  it('should navigate to products on successful login', () => {
    const mockResponse = {
      success: true,
      accessToken: 'token',
      refreshToken: 'refresh',
      user: { id: 1, userName: 'test' }
    };

    authService.login.mockReturnValue(of(mockResponse));

    component.loginForm.patchValue({
      userName: 'testuser',
      password: 'password123'
    });

    component.onSubmit();

    expect(router.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('should display error on login failure', () => {
    const errorResponse = {
      error: { message: 'Invalid credentials' }
    };

    authService.login.mockReturnValue(throwError(() => errorResponse));

    component.loginForm.patchValue({
      userName: 'testuser',
      password: 'wrong'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Invalid credentials');
  });
});