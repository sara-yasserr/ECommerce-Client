import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ProfileComponent } from './profile.component';
import { UserService } from '../../services/user.service';
describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let userService: jest.Mocked<UserService>;

  beforeEach(async () => {
    const userServiceMock = {
      getProfile: jest.fn(),
      updateProfile: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [ProfileComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: UserService, useValue: userServiceMock }
      ]
    }).compileComponents();

    userService = TestBed.inject(UserService) as jest.Mocked<UserService>;
    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load profile on init', () => {
    const mockUser = {
      id: 1,
      userName: 'testuser',
      email: 'test@example.com',
      lastLoginTime: new Date(),
      createdAt: new Date()
    };

    userService.getProfile.mockReturnValue(of(mockUser));

    component.ngOnInit();

    expect(userService.getProfile).toHaveBeenCalled();
    expect(component.user).toEqual(mockUser);
    expect(component.profileForm.value).toEqual({
      userName: 'testuser',
      email: 'test@example.com'
    });
  });

  it('should update profile successfully', () => {
    const mockUser = {
      id: 1,
      userName: 'updateduser',
      email: 'updated@example.com',
      lastLoginTime: new Date(),
      createdAt: new Date()
    };

    userService.updateProfile.mockReturnValue(of(mockUser));
    userService.getProfile.mockReturnValue(of(mockUser));

    component.profileForm.patchValue({
      userName: 'updateduser',
      email: 'updated@example.com'
    });

    component.onSubmit();

    expect(userService.updateProfile).toHaveBeenCalledWith({
      userName: 'updateduser',
      email: 'updated@example.com'
    });
    expect(component.successMessage).toBe('Profile updated successfully');
  });

  it('should display error on update failure', () => {
    const errorResponse = {
      error: { message: 'Update failed' }
    };

    userService.updateProfile.mockReturnValue(throwError(() => errorResponse));

    component.profileForm.patchValue({
      userName: 'testuser',
      email: 'test@example.com'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Update failed');
  });
});