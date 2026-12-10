import { getReportMetadata, prepareReportData } from './reportExcelData'

describe('report Excel data formatting', () => {
  it('combines user names, labels columns, formats status and dates, and excludes secrets', () => {
    const report = prepareReportData('users', [{
      id: 7,
      email: 'ana@example.test',
      name: 'Ana',
      lastname: 'Rojas',
      is_active: 1,
      created_at: '2026-12-10T12:30:00.000Z',
      password: 'must-not-export'
    }])

    expect(report.columns.map((column) => column.header)).toEqual([
      'ID',
      'Nombre Completo',
      'Correo Electrónico',
      'Estado de Cuenta',
      'Fecha de Creación'
    ])
    expect(report.rows[0][1]).toBe('Ana Rojas')
    expect(report.rows[0][3]).toBe('Activo')
    expect(report.rows[0][4]).toEqual(new Date('2026-12-10T12:30:00.000Z'))
  })

  it('converts money strings into numeric Excel values', () => {
    const report = prepareReportData('products', [{ precio: '150000.00' }])

    expect(report.columns[0].header).toBe('Precio')
    expect(report.rows[0][0]).toBe(150000)
  })

  it('translates account roles for readable Spanish exports', () => {
    const report = prepareReportData('users', [{ role: 'user', user_type: 'parent' }])

    expect(report.rows[0]).toEqual(['Usuario', 'Acudiente'])
  })

  it('formats inactive accounts and keeps nested report values readable', () => {
    const report = prepareReportData('teams', [{
      is_active: 0,
      studentIds: [1, 2, 3, 4]
    }])

    expect(report.rows[0]).toEqual(['Inactivo', '1, 2, 3, 4'])
    expect(getReportMetadata('teams', 'Equipos')).toEqual({
      title: 'Equipos Registrados',
      subtitle: 'Listado de equipos del sistema'
    })
  })
})
