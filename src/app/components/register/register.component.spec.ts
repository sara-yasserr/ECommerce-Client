import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { from, of, throwError } from 'rxjs';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../services/auth.service';
describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;

  beforeEach(async () => {
    const authServiceMock = {
      register: jest.fn()
    };

    const routerMock = {
      navigate: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [RegisterComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    authService = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.registerForm.value).toEqual({
      userName: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  });

  it('should validate email format', () => {
    const emailControl = component.registerForm.get('email');
    
    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('email')).toBeTruthy();
    
    emailControl?.setValue('valid@email.com');
    expect(emailControl?.hasError('email')).toBeFalsy();
  });

  it('should validate password match', () => {
    component.registerForm.patchValue({
      password: 'password123',
      confirmPassword: 'different'
    });
    
    expect(component.registerForm.hasError('mismatch')).toBeTruthy();
    
    component.registerForm.patchValue({
      password: 'password123',
      confirmPassword: 'password123'
    });
    
    expect(component.registerForm.hasError('mismatch')).toBeFalsy();
  });

  it('should call authService.register on form submit', () => {
    const mockResponse = {
      success: true,
      accessToken: 'token',
      refreshToken: 'refresh',
      user: { id: 1, userName: 'test' }
    };

    authService.register.mockReturnValue(of(mockResponse));

    component.registerForm.patchValue({
      userName: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123'
    });

    component.onSubmit();

    expect(authService.register).toHaveBeenCalledWith({
      userName: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123'
    });
  });

  it('should navigate to products on successful registration', () => {
    const mockResponse = {
      success: true,
      accessToken: 'token',
      refreshToken: 'refresh',
      user: { id: 1, userName: 'test' }
    };

    authService.register.mockReturnValue(of(mockResponse));

    component.registerForm.patchValue({
      userName: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123'
    });

    component.onSubmit();

    expect(router.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('should display error on registration failure', () => {
    const errorResponse = {
      error: { message: 'Username already exists' }
    };

    authService.register.mockReturnValue(throwError(() => errorResponse));

    component.registerForm.patchValue({
      userName: 'existinguser',
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Username already exists');
  });

  it('should navigate to login when goToLogin is called', () => {
    component.goToLogin();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});