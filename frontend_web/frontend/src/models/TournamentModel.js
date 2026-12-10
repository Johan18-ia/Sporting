
import httpService from '../services/httpService'
import API_CONFIG from '../config/api'

class TournamentModel {
  static async getAllTournaments() {
    try {
      const response = await httpService.get(API_CONFIG.ENDPOINTS.TOURNAMENTS, true)
      return { success: true, data: Array.isArray(response?.data) ? response.data : [] }
    } catch (error) {
      return { success: false, message: error.message || 'Error al recuperar los torneos' }
    }
  }

  static async createTournament(tournamentData) {
    try {
      const response = await httpService.post(
        API_CONFIG.ENDPOINTS.TOURNAMENT_CREATE,
        tournamentData,
        true
      )
      return { success: true, data: response.data || response }
    } catch (error) {
      return { success: false, message: error.message || 'Error al guardar el torneo' }
    }
  }

  static async deleteTournament(tournamentId) {
    try {
      const endpoint = API_CONFIG.ENDPOINTS.TOURNAMENT_DELETE.replace(':id', tournamentId)
      const response = await httpService.delete(endpoint, true)
      return { success: true, data: response.data || response }
    } catch (error) {
      return { success: false, message: error.message || 'Error al eliminar el torneo' }
    }
  }

  static async addTeamToTournament(tournamentId, teamId) {
    try {
      const endpoint = API_CONFIG.ENDPOINTS.TOURNAMENT_TEAM_REGISTER.replace(':id', tournamentId)
      const response = await httpService.post(endpoint, { teamId }, true)
      return { success: true, data: response.data || response }
    } catch (error) {
      return { success: false, message: error.message || 'Error al inscribir al equipo' }
    }
  }

  static async removeTeamFromTournament(tournamentId, teamId) {
    try {
      const endpoint = API_CONFIG.ENDPOINTS.TOURNAMENT_TEAM_REMOVE
        .replace(':id', tournamentId)
        .replace(':teamId', teamId)
      const response = await httpService.delete(endpoint, true)
      return { success: true, data: response.data || response }
    } catch (error) {
      return { success: false, message: error.message || 'Error al retirar el equipo' }
    }
  }

  static async getMyTournaments() {
    try {
      const response = await httpService.get(API_CONFIG.ENDPOINTS.STUDENT_MY_TOURNAMENTS, true)
      return { success: true, data: Array.isArray(response?.data) ? response.data : [] }
    } catch (error) {
      return { success: false, message: error.message || 'Error al cargar tus torneos' }
    }
  }
}

export default TournamentModel;