import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserService } from './user.service';
import 'jest-preset-angular/setup-jest';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserService]
    });

    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get user profile', () => {
    const mockUser = {
      id: 1,
      userName: 'testuser',
      email: 'test@example.com'
    };

    service.getProfile().subscribe(user => {
      expect(user).toEqual(mockUser);
    });

    const req = httpMock.expectOne('https://localhost:7000/api/users/profile');
    expect(req.request.method).toBe('GET');
    req.flush(mockUser);
  });

  it('should update user profile', () => {
    const updateData = {
      userName: 'newusername',
      email: 'new@example.com'
    };

    const mockResponse = {
      id: 1,
      userName: 'newusername',
      email: 'new@example.com'
    };

    service.updateProfile(updateData).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('https://localhost:7000/api/users/profile');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateData);
    req.flush(mockResponse);
  });

  it('should change password', () => {
    const passwordData = {
      currentPassword: 'oldpass',
      newPassword: 'newpass',
      confirmNewPassword: 'newpass'
    };

    service.changePassword(passwordData).subscribe(response => {
      expect(response).toBeTruthy();
    });

    const req = httpMock.expectOne('https://localhost:7000/api/users/change-password');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(passwordData);
    req.flush({ message: 'Success' });
  });
});
