// src/controllers/TournamentController.js
import TournamentModel from '../models/TournamentModel';

class TournamentController {
  static async getTournaments(onSuccess, onError) {
    const res = await TournamentModel.getAllTournaments();
    if (res.success) {
      onSuccess(res.data);
    } else {
      onError(res.message);
    }
  }

  static async create(formData, onSuccess, onError) {
    if (
      !formData.name?.trim() ||
      !formData.id_category ||
      !formData.tournament_date ||
      !formData.start_time ||
      !formData.end_time ||
      !formData.location?.trim()
    ) {
      return onError('Nombre, categoría, fecha, horario y lugar son obligatorios');
    }
    const res = await TournamentModel.createTournament(formData);
    if (res.success) {
      onSuccess(res.data);
    } else {
      onError(res.message);
    }
  }

  static async deleteTournament(tournamentId, onSuccess, onError) {
    const id = Number(tournamentId)
    if (!Number.isSafeInteger(id) || id <= 0) {
      return onError('No se pudo identificar el torneo')
    }
    const res = await TournamentModel.deleteTournament(id)
    if (res.success) {
      onSuccess(res.data)
    } else {
      onError(res.message)
    }
  }

  static async registerTeam(tournamentId, teamId, onSuccess, onError) {
    if (!tournamentId || !teamId) {
      return onError('Seleccione un torneo y un equipo');
    }
    const res = await TournamentModel.addTeamToTournament(tournamentId, teamId);
    if (res.success) {
      onSuccess(res.data);
    } else {
      onError(res.message);
    }
  }

  static async removeTeam(tournamentId, teamId, onSuccess, onError) {
    if (!tournamentId || !teamId) {
      return onError('No se pudo identificar el torneo y el equipo');
    }
    const res = await TournamentModel.removeTeamFromTournament(tournamentId, teamId);
    if (res.success) {
      onSuccess(res.data);
    } else {
      onError(res.message);
    }
  }
}

export default TournamentController;