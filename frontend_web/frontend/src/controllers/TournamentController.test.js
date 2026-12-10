import { describe, expect, it, jest } from '@jest/globals'
import TournamentController from './TournamentController'
import TournamentModel from '../models/TournamentModel'

jest.mock('../models/TournamentModel', () => ({
  __esModule: true,
  default: {
    createTournament: jest.fn()
  }
}))

describe('TournamentController', () => {
  it('requiere fecha, inicio, fin y lugar antes de crear un torneo', async () => {
    const onError = jest.fn()
    const tournament = {
      name: 'Copa Sporting',
      id_category: 1,
      tournament_date: '2026-12-20',
      start_time: '09:00',
      location: 'Cancha principal'
    }

    await TournamentController.create(tournament, jest.fn(), onError)

    expect(onError).toHaveBeenCalledWith(
      'Nombre, categoría, fecha, horario y lugar son obligatorios'
    )
    expect(TournamentModel.createTournament).not.toHaveBeenCalled()
  })

  it('permite crear con todos los datos obligatorios del torneo', async () => {
    const onSuccess = jest.fn()
    const tournament = {
      name: 'Copa Sporting',
      id_category: 1,
      tournament_date: '2026-12-20',
      start_time: '09:00',
      end_time: '12:00',
      location: 'Cancha principal'
    }
    TournamentModel.createTournament.mockResolvedValue({
      success: true,
      data: { id: 18 }
    })

    await TournamentController.create(tournament, onSuccess, jest.fn())

    expect(TournamentModel.createTournament).toHaveBeenCalledWith(tournament)
    expect(onSuccess).toHaveBeenCalledWith({ id: 18 })
  })
})
