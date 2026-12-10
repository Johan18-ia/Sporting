import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TournamentController from '../../controllers/TournamentController'
import TeamModel from '../../models/TeamModel'
import CategoryModel from '../../models/CategoryModel'
import TournamentsView from './TournamentsView'

jest.mock('../../controllers/TournamentController', () => ({
  __esModule: true,
  default: {
    getTournaments: jest.fn(),
    deleteTournament: jest.fn()
  }
}))

jest.mock('../../models/TeamModel', () => ({
  __esModule: true,
  default: { getAllTeams: jest.fn() }
}))

jest.mock('../../models/CategoryModel', () => ({
  __esModule: true,
  default: { getAllCategories: jest.fn() }
}))

describe('TournamentsView', () => {
  const tournament = {
    id: 8,
    name: 'Copa Infantil 2026',
    category: 2015,
    tournament_date: '2026-06-15',
    start_time: '09:00',
    end_time: '12:00',
    location: 'Cancha principal',
    teams: []
  }

  beforeEach(() => {
    jest.spyOn(window, 'confirm').mockReturnValue(true)
    TeamModel.getAllTeams.mockResolvedValue({ success: true, data: [] })
    CategoryModel.getAllCategories.mockResolvedValue({ success: true, data: [] })
    TournamentController.getTournaments.mockImplementation((onSuccess) => onSuccess([tournament]))
    TournamentController.deleteTournament.mockImplementation((_id, onSuccess) => onSuccess())
  })

  afterEach(() => {
    jest.restoreAllMocks()
    jest.clearAllMocks()
  })

  it('elimina el torneo solo después de confirmar', async () => {
    const user = userEvent.setup()
    render(<TournamentsView />)

    await user.click(await screen.findByRole('button', { name: 'Eliminar torneo Copa Infantil 2026' }))

    expect(window.confirm).toHaveBeenCalledWith(
      '¿Eliminar permanentemente el torneo "Copa Infantil 2026" y sus inscripciones de equipos?'
    )
    expect(TournamentController.deleteTournament).toHaveBeenCalledWith(
      tournament.id,
      expect.any(Function),
      expect.any(Function)
    )
    expect(await screen.findByText('Torneo "Copa Infantil 2026" eliminado')).toBeVisible()
  })
})
