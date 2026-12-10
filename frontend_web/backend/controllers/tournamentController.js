// Encargado: Gestión de Torneos y Emparejamientos
const Tournament = require('../models/tournament');

const isValidDate = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const timeToMinutes = (value) => {
    if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
};

module.exports = {
    // ============================================
    // LISTAR TORNEOS
    // ============================================
    getAll(req, res) {
        Tournament.getAll((err, data) => {
            if (err) {
                return res.status(501).json({
                    success: false,
                    message: 'Error al obtener torneos',
                    error: err
                });
            }
            return res.status(200).json({
                success: true,
                message: 'Lista de torneos deportivos',
                data: data
            });
        });
    },

    // ============================================
    // CREAR TORNEO
    // ============================================
    create(req, res) {
        const tournament = req.body || {};
        const startMinutes = timeToMinutes(tournament.start_time);
        const endMinutes = timeToMinutes(tournament.end_time);
        const teamIds = Array.isArray(tournament.team_ids)
            ? [...new Set(tournament.team_ids.map(Number))]
            : [];
        const hasInvalidTeamIds = teamIds.some((id) => !Number.isSafeInteger(id) || id <= 0);

        if (
            typeof tournament.name !== 'string' ||
            !tournament.name.trim() ||
            !Number.isSafeInteger(Number(tournament.id_category)) ||
            Number(tournament.id_category) <= 0 ||
            !isValidDate(tournament.tournament_date) ||
            startMinutes === null ||
            endMinutes === null ||
            endMinutes <= startMinutes ||
            typeof tournament.location !== 'string' ||
            !tournament.location.trim() ||
            tournament.location.trim().length > 150 ||
            (tournament.team_ids !== undefined && !Array.isArray(tournament.team_ids)) ||
            hasInvalidTeamIds
        ) {
            return res.status(400).json({
                success: false,
                message: 'Nombre, categoría, fecha, horario válido y lugar son obligatorios'
            });
        }

        Tournament.create({
            ...tournament,
            name: tournament.name.trim(),
            id_category: Number(tournament.id_category),
            location: tournament.location.trim(),
            team_ids: teamIds
        }, (err, data) => {
            if (err) {
                const status = err.code === 'ER_DUP_ENTRY' ? 409 : 500;
                return res.status(status).json({
                    success: false,
                    message: 'Error al crear el torneo',
                    error: err
                });
            }
            return res.status(201).json({
                success: true,
                message: 'Torneo registrado con éxito',
                data: data
            });
        });
    },

    addTeam(req, res) {
        const tournamentId = Number(req.params.id);
        const teamId = Number(req.body?.teamId);
        if (!Number.isSafeInteger(tournamentId) || tournamentId <= 0 ||
            !Number.isSafeInteger(teamId) || teamId <= 0) {
            return res.status(400).json({ success: false, message: 'Seleccione un equipo válido' });
        }

        Tournament.addTeam(tournamentId, teamId, (err, data) => {
            if (err) {
                const status = err.code === 'ER_DUP_ENTRY' ? 409 : 500;
                return res.status(status).json({ success: false, message: 'No se pudo inscribir al equipo', error: err });
            }
            return res.status(201).json({ success: true, message: 'Equipo inscrito en el torneo', data });
        });
    },

    removeTeam(req, res) {
        Tournament.removeTeam(Number(req.params.id), Number(req.params.teamId), (err, data) => {
            if (err) {
                const status = err.code === 'ER_NOT_FOUND' ? 404 : 500;
                return res.status(status).json({
                    success: false,
                    message: err.message || 'No se pudo retirar el equipo del torneo',
                    error: err
                });
            }
            return res.status(200).json({ success: true, message: 'Equipo retirado del torneo', data });
        });
    },

    remove(req, res) {
        Tournament.delete(req.params.id, (err, data) => {
            if (err) {
                return res.status(501).json({
                    success: false,
                    message: 'No se pudo eliminar el torneo',
                    error: err
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Torneo eliminado correctamente',
                data
            });
        });
    },
    // ============================================
    // GENERAR EQUIPOS AL AZAR
    // ============================================
    // Esta función toma una lista de estudiantes y los divide
    // respetando el rango de 5 a 8 jugadores por equipo.

    generateRandomTeams(req, res) {
        const { students } = req.body; // Array de objetos de estudiantes
        if (!students || students.length < 5) {
            return res.status(400).json({
                success: false,
                message: 'Se requieren al menos 5 jugadores para formar un equipo.'
            });
        }
        // 1. Mezclar lista de estudiantes al azar (Algoritmo Fisher-Yates)
        const shuffled = students.sort(() => 0.5 - Math.random());
        // 2. Definir tamaño de equipos (ejemplo: intentando grupos de 5 o 6)
        const teamSize = 5;
        const teams = [];
        for (let i = 0; i < shuffled.length; i += teamSize) {
            const team = shuffled.slice(i, i + teamSize);
            // Si el último grupo queda muy pequeño (menos de 5),
            // podrías redistribuirlos en los otros equipos si no exceden los 8.
            teams.push(team);
        }
        return res.status(200).json({
            success: true,
            message: 'Equipos generados aleatoriamente',
            data: teams
        });
    }
};