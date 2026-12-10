import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ReportsView from './ReportsView'

jest.mock('../../models/StudentModel', () => ({
  __esModule: true,
  default: { getAllStudents: jest.fn().mockResolvedValue({ success: true, data: [] }) },
}))
jest.mock('../../models/CategoryModel', () => ({
  __esModule: true,
  default: { getAllCategories: jest.fn().mockResolvedValue({ success: true, data: [] }) },
}))
jest.mock('../../models/ScheduleModel', () => ({
  __esModule: true,
  default: { getAllSchedules: jest.fn().mockResolvedValue({ success: true, data: [] }) },
}))
jest.mock('../../models/TournamentModel', () => ({
  __esModule: true,
  default: { getAllTournaments: jest.fn().mockResolvedValue({ success: true, data: [] }) },
}))
jest.mock('../../models/ProductModel', () => ({
  __esModule: true,
  default: { getAllProducts: jest.fn().mockResolvedValue({ success: true, data: [] }) },
}))
jest.mock('../../models/UserModel', () => ({
  __esModule: true,
  default: { getAllUsers: jest.fn().mockResolvedValue({ success: true, data: [] }) },
}))
jest.mock('../../models/TeamModel', () => ({
  __esModule: true,
  default: { getAllTeams: jest.fn().mockResolvedValue({ success: true, data: [] }) },
}))

describe('ReportsView', () => {
  beforeEach(() => {
    jest.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('mantiene el regreso accesible desde el detalle y vuelve a la lista', async () => {
    const user = userEvent.setup()
    render(<ReportsView />)

    await user.click(await screen.findByRole('button', { name: /Usuarios/ }))
    await user.click(screen.getByRole('button', { name: 'Volver a la lista de reportes' }))

    expect(screen.getByRole('heading', { name: 'Reportes' })).toBeVisible()
    expect(screen.getByRole('button', { name: /Usuarios/ })).toBeVisible()
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })
})
