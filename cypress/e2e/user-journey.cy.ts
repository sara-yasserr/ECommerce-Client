describe('Complete User Journey', () => {
  it('should complete full user flow', () => {
    // 1. Register
    cy.visit('/register');
    cy.intercept('POST', '**/api/auth/register', {
      statusCode: 200,
      body: {
        success: true,
        accessToken: 'token',
        refreshToken: 'refresh',
        user: { id: 1, userName: 'journeyuser' }
      }
    });

    cy.get('input[formControlName="userName"]').type('journeyuser');
    cy.get('input[formControlName="email"]').type('journey@example.com');
    cy.get('input[formControlName="password"]').type('password123');
    cy.get('input[formControlName="confirmPassword"]').type('password123');
    cy.get('button[type="submit"]').click();

    // 2. View Products
    cy.intercept('GET', '**/api/products*', {
      body: [{
        id: 1,
        name: 'Product 1',
        category: 'Electronics',
        productCode: 'P001',
        price: 100,
        discountRate: 10,
        minimumQuantity: 1
      }]
    });
    cy.intercept('GET', '**/api/products/categories', { body: ['Electronics'] });

    cy.url().should('include', '/products');
    cy.get('.product-card').should('exist');

    // 3. Go to Profile
    cy.get('.btn-secondary').contains('Profile').click();
    cy.intercept('GET', '**/api/users/profile', {
      body: {
        id: 1,
        userName: 'journeyuser',
        email: 'journey@example.com',
        createdAt: new Date().toISOString()
      }
    });

    cy.url().should('include', '/profile');

    // 4. Change Password
    cy.visit('/products');
    cy.get('.btn-secondary').contains('Change Password').click();
    cy.url().should('include', '/change-password');

    // 5. Logout
    cy.visit('/products');
    cy.get('.logout-btn').click();
    cy.url().should('include', '/login');
  });
});