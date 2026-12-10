import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import StudentModel from '../../models/StudentModel'
import TeamModel from '../../models/TeamModel'
import CategoryModel from '../../models/CategoryModel'
import TeamsView from './TeamsView'

jest.mock('../../models/StudentModel', () => ({
  __esModule: true,
  default: { getAllStudents: jest.fn() }
}))

jest.mock('../../models/TeamModel', () => ({
  __esModule: true,
  default: { getAllTeams: jest.fn() }
}))

jest.mock('../../models/CategoryModel', () => ({
  __esModule: true,
  default: { getAllCategories: jest.fn() }
}))

describe('TeamsView', () => {
  beforeEach(() => {
    TeamModel.getAllTeams.mockResolvedValue({
      success: true,
      data: [{
        id: 3,
        name: 'Los Halcones',
        category_id: 14,
        category_name: 2015,
        description: '',
        studentIds: []
      }]
    })
    StudentModel.getAllStudents.mockResolvedValue({
      success: true,
      data: [
        { user_id: 101, name: 'Ana', lastname: 'Rojas', document: 'DOC101', category_id: 14, category_year: 2015 },
        { user_id: 102, name: 'Luis', lastname: 'Gomez', document: 'DOC102', category_id: 15, category_year: 2016 }
      ]
    })
    CategoryModel.getAllCategories.mockResolvedValue({
      success: true,
      data: [
        { id: 14, category_year: 2015, description: 'Infantil' },
        { id: 15, category_year: 2016, description: 'Juvenil' }
      ]
    })
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('filtra estudiantes opcionalmente por categoría y muestra la categoría junto al equipo', async () => {
    const user = userEvent.setup()
    render(<TeamsView />)

    expect(await screen.findByRole('heading', { name: 'Los Halcones Categoría 2015' })).toBeVisible()

    await user.click(screen.getByRole('button', { name: '+ Nuevo Equipo' }))
    await user.selectOptions(
      screen.getByLabelText('Filtrar por categoría (opcional)'),
      '14'
    )

    expect(screen.getByText('Ana Rojas')).toBeVisible()
    expect(screen.getByText('DOC101 · Categoría 2015')).toBeVisible()
    expect(screen.queryByText('Luis Gomez')).not.toBeInTheDocument()
  })
})
