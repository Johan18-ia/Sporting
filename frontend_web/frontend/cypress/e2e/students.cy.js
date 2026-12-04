describe('Gestión de estudiantes', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
    cy.on('window:confirm', () => true)
    cy.loginAsAdmin()
    cy.get('.app-sidebar-nav').contains('Estudiantes').click()
  })

  it('HU - lista estudiantes y categorías', () => {
    cy.get('.stu-grid .stu-card').should('have.length', 2)
    cy.get('.stu-grid').should('contain.text', 'Ana Pérez')
    cy.get('.stu-stats').should('contain.text', 'Categorías')
  })

  it('HU - filtra estudiantes por categoría', () => {
    cy.get('.stu-chips').contains('button', '2014').click()
    cy.get('.stu-grid .stu-card').should('have.length', 1).and('contain.text', 'Ana Pérez')
    cy.get('.stu-grid').should('not.contain.text', 'Luis Gómez')
  })

  it('HU - crea un estudiante con una categoría existente', () => {
    cy.intercept('POST', '**/api/students/create', { statusCode: 201, body: { success: true, data: { id: 43 } } }).as('createStudent')
    cy.contains('button', '+ Nuevo Estudiante').click()
    cy.get('.stu-form-card [name="name"]').type('Nuevo')
    cy.get('.stu-form-card [name="lastname"]').type('Deportista')
    cy.get('.stu-form-card [name="document"]').type('1001001099')
    cy.get('.stu-form-card [name="category_id"]').select('1')
    cy.get('.stu-form-card button[type="submit"]').click()
    cy.wait('@createStudent').its('request.body.category_id').should('eq', 1)
    cy.get('.alert-success').should('contain.text', 'Estudiante registrado exitosamente')
  })
})

describe('Panel del estudiante', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
    cy.on('window:confirm', () => true)
    cy.loginAsUser()
  })

  it('muestra la portada completa y el catálogo de productos dentro de Mi Panel', () => {
    cy.intercept('GET', '**/api/products', {
      statusCode: 200,
      body: {
        success: true,
        data: [{ id: 501, nombre: 'Camiseta Sporting', descripcion: 'Uniforme oficial', precio: 50000 }]
      }
    }).as('getStudentCatalog')

    cy.visit('/dashboard')
    cy.wait('@getStudentCatalog')
    cy.get('.public-home .ph-hero h1')
      .should('contain.text', 'Forma tus campeones con Sporting')
    cy.get('.public-home .ph-pillars-grid .ph-pillar-card').should('have.length', 4)
    cy.get('.public-home .ph-highlights-grid .ph-highlight-card').should('have.length', 3)
    cy.get('.public-home .ph-catalog .ph-product-card')
      .should('contain.text', 'Camiseta Sporting')
  })

  it('presenta el próximo entrenamiento y el resumen semanal', () => {
    cy.intercept('GET', '**/api/schedules', {
      statusCode: 200,
      body: {
        success: true,
        data: [
          { id: 61, id_category: 1, category_name: '1', day_of_week: 'Lunes', start_time: '16:00', end_time: '18:00', field_name: 'Cancha Principal' },
          { id: 62, id_category: 1, category_name: '1', day_of_week: 'Miércoles', start_time: '15:00', end_time: '17:00', field_name: 'Cancha Sintética' },
          { id: 63, id_category: 1, category_name: '1', day_of_week: 'Viernes', start_time: '14:00', end_time: '16:00', field_name: 'Cancha Principal' }
        ]
      }
    }).as('getStudentSchedules')
    cy.clock(new Date('2026-11-30T12:00:00'))

    cy.visit('/dashboard')
    cy.wait('@getStudentSchedules')
    cy.get('.app-sidebar-nav').contains('Mis Horarios').click()

    cy.get('.student-next-training h2').should('contain.text', 'Lunes')
    cy.get('.student-next-training-time').should('contain.text', '16:00 - 18:00')
    cy.get('.student-week-summary-card').eq(0).should('contain.text', '3')
    cy.get('.student-week-summary-card').eq(1).should('contain.text', '6 h')
    cy.get('.student-week-summary-card').eq(2).should('contain.text', '2')
    cy.get('.student-week-schedule-row').should('have.length', 3)
    cy.contains('Llega con anticipación').should('be.visible')
  })
})
