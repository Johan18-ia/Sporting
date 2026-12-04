describe('Recuperación de contraseña por correo', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
    cy.intercept('POST', '**/api/users/forgot-password', {
      statusCode: 200,
      body: {
        success: true,
        message: 'Si el correo está registrado y activo, recibirás un código de recuperación válido por 15 minutos.'
      }
    }).as('requestRecovery')
  })

  it('redirige al formulario, bloquea el correo y permite reenviar el código', () => {
    const email = 'usuario@sporting.test'
    cy.visit('/forgot-password')
    cy.get('input[name="email"]').type(email)
    cy.contains('button', 'Generar código').click()

    cy.wait('@requestRecovery').its('request.body.email').should('eq', email)
    cy.location('pathname').should('eq', '/reset-password')
    cy.get('input[name="email"]')
      .should('have.value', email)
      .and('be.disabled')

    cy.contains('button', '¿No recibiste el código? Reenviar').click()
    cy.wait('@requestRecovery').its('request.body.email').should('eq', email)
    cy.get('.alert-success').should('contain.text', 'recibirás un código')
  })
})
