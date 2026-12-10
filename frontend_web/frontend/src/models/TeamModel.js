// src/models/TeamModel.js
import httpService from '../services/httpService'
import API_CONFIG from '../config/api'

const LEGACY_STORAGE_KEY = 'sporting_teams_local'

const normalizeTeam = (team) => {
    const rawStudentIds = Array.isArray(team.studentIds)
        ? team.studentIds
        : String(team.student_ids || '').split(',').filter(Boolean)

    return {
        ...team,
        id: Number(team.id),
        studentIds: rawStudentIds.map(Number)
    }
}

const migrateLegacyTeams = async (serverTeams) => {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return serverTeams

    let legacyTeams
    try {
        legacyTeams = JSON.parse(raw)
    } catch {
        throw new Error('No se pudieron leer los equipos locales antiguos; sus datos siguen guardados en este navegador')
    }

    if (!Array.isArray(legacyTeams)) {
        throw new Error('Los equipos locales antiguos tienen un formato inválido; sus datos siguen guardados')
    }
    if (legacyTeams.length === 0) {
        localStorage.removeItem(LEGACY_STORAGE_KEY)
        return serverTeams
    }

    const studentsResponse = await httpService.get(API_CONFIG.ENDPOINTS.STUDENTS, true)
    const students = Array.isArray(studentsResponse?.data) ? studentsResponse.data : []
    const userIdByProfileId = new Map(
        students.map((student) => [Number(student.id), Number(student.user_id)])
    )
    const migratedTeams = [...serverTeams]

    for (const legacyTeam of legacyTeams) {
        if (!legacyTeam?.name || !Array.isArray(legacyTeam.studentIds)) {
            throw new Error('Un equipo local antiguo tiene datos incompletos; sus datos siguen guardados')
        }
        if (migratedTeams.some((team) => team.name === legacyTeam.name)) continue

        const studentIds = [...new Set(legacyTeam.studentIds
            .map((id) => userIdByProfileId.get(Number(id)))
            .filter((id) => Number.isSafeInteger(id) && id > 0))]

        if (studentIds.length < 4) {
            throw new Error(`No se pudieron vincular al menos 4 integrantes de "${legacyTeam.name}"; sus datos siguen guardados`)
        }

        const response = await httpService.post(API_CONFIG.ENDPOINTS.TEAMS, {
            name: legacyTeam.name,
            description: legacyTeam.description || '',
            studentIds
        }, true)
        migratedTeams.push(normalizeTeam(response.data || response))
    }

    localStorage.removeItem(LEGACY_STORAGE_KEY)
    return migratedTeams
}

const TeamModel = {
    async getAllTeams() {
        let teams
        try {
            const response = await httpService.get(API_CONFIG.ENDPOINTS.TEAMS, true)
            teams = Array.isArray(response?.data) ? response.data.map(normalizeTeam) : []
        } catch (error) {
            return { success: false, data: [], error: error.message || 'Error al cargar equipos' }
        }

        try {
            const migratedTeams = await migrateLegacyTeams(teams)
            return { success: true, data: migratedTeams }
        } catch (error) {
            return { success: false, data: teams, error: error.message || 'Error al migrar equipos antiguos' }
        }
    },

    async createTeam(input) {
        try {
            const response = await httpService.post(API_CONFIG.ENDPOINTS.TEAMS, input, true)
            return { success: true, data: normalizeTeam(response.data || response) }
        } catch (error) {
            return { success: false, message: error.message || 'Error al crear el equipo' }
        }
    },

    async updateTeam(id, input) {
        try {
            const endpoint = API_CONFIG.ENDPOINTS.TEAM_BY_ID.replace(':id', id)
            const response = await httpService.put(endpoint, { ...input, id }, true)
            return { success: true, data: normalizeTeam(response.data || response) }
        } catch (error) {
            return { success: false, message: error.message || 'Error al actualizar el equipo' }
        }
    },

    async deleteTeam(id) {
        try {
            const endpoint = API_CONFIG.ENDPOINTS.TEAM_BY_ID.replace(':id', id)
            await httpService.delete(endpoint, true)
            return { success: true }
        } catch (error) {
            return { success: false, message: error.message || 'Error al eliminar el equipo' }
        }
    }
}

export default TeamModel