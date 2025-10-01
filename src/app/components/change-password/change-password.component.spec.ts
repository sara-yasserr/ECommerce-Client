import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ChangePasswordComponent } from './change-password.component';
import { UserService } from '../../services/user.service';
describe('ChangePasswordComponent', () => {
  let component: ChangePasswordComponent;
  let fixture: ComponentFixture<ChangePasswordComponent>;
  let userService: jest.Mocked<UserService>;

  beforeEach(async () => {
    const userServiceMock = {
      changePassword: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [ChangePasswordComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: UserService, useValue: userServiceMock }
      ]
    }).compileComponents();

    userService = TestBed.inject(UserService) as jest.Mocked<UserService>;
    fixture = TestBed.createComponent(ChangePasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.passwordForm.value).toEqual({
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: ''
    });
  });

  it('should validate password match', () => {
    component.passwordForm.patchValue({
      newPassword: 'newpass123',
      confirmNewPassword: 'different'
    });

    expect(component.passwordForm.hasError('mismatch')).toBeTruthy();

    component.passwordForm.patchValue({
      newPassword: 'newpass123',
      confirmNewPassword: 'newpass123'
    });

    expect(component.passwordForm.hasError('mismatch')).toBeFalsy();
  });

  it('should change password successfully', () => {
    userService.changePassword.mockReturnValue(of({}));

    component.passwordForm.patchValue({
      currentPassword: 'oldpass',
      newPassword: 'newpass123',
      confirmNewPassword: 'newpass123'
    });

    component.onSubmit();

    expect(userService.changePassword).toHaveBeenCalledWith({
      currentPassword: 'oldpass',
      newPassword: 'newpass123',
      confirmNewPassword: 'newpass123'
    });
    expect(component.successMessage).toBe('Password changed successfully');
  });

  it('should reset form after successful password change', () => {
    userService.changePassword.mockReturnValue(of({}));

    component.passwordForm.patchValue({
      currentPassword: 'oldpass',
      newPassword: 'newpass123',
      confirmNewPassword: 'newpass123'
    });

    component.onSubmit();

    expect(component.passwordForm.value).toEqual({
      currentPassword: null,
      newPassword: null,
      confirmNewPassword: null
    });
  });

  it('should display error on password change failure', () => {
    const errorResponse = {
      error: { message: 'Current password is incorrect' }
    };

    userService.changePassword.mockReturnValue(throwError(() => errorResponse));

    component.passwordForm.patchValue({
      currentPassword: 'wrongpass',
      newPassword: 'newpass123',
      confirmNewPassword: 'newpass123'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Current password is incorrect');
  });
});