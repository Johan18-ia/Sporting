// ====================================================
// MODELO: TOURNAMENT
// ====================================================
// Importa la configuración de la base de datos
const db = require('../config/config');
// Objeto del modelo Tournament
const Tournament = {};

const withTransaction = (work, result) => {
    db.getConnection((connectionError, connection) => {
        if (connectionError) return result(connectionError, null);

        connection.beginTransaction((beginError) => {
            if (beginError) {
                connection.release();
                return result(beginError, null);
            }

            work(connection, (workError, data) => {
                if (workError) {
                    return connection.rollback(() => {
                        connection.release();
                        result(workError, null);
                    });
                }

                connection.commit((commitError) => {
                    if (commitError) {
                        return connection.rollback(() => {
                            connection.release();
                            result(commitError, null);
                        });
                    }

                    connection.release();
                    result(null, data);
                });
            });
        });
    });
};

// ====================================================
// CREAR UN NUEVO TORNEO
// ====================================================
Tournament.create = (tournament, result) => {
    const insertSql = `
        INSERT INTO tournaments (
            name, description, id_category, tournament_date,
            start_time, end_time, location, max_teams, status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const teamIds = [...new Set((tournament.team_ids || []).map(Number))];

    withTransaction((connection, done) => {
        connection.query(insertSql, [
            tournament.name,
            tournament.description || null,
            tournament.id_category,
            tournament.tournament_date,
            tournament.start_time,
            tournament.end_time,
            tournament.location,
            tournament.max_teams || 0,
            tournament.status || 'Pendiente'
        ], (insertError, insertResult) => {
            if (insertError) return done(insertError, null);

            const tournamentId = insertResult.insertId;
            if (teamIds.length === 0) {
                return done(null, { id: tournamentId, ...tournament, teams: [] });
            }

            const placeholders = teamIds.map(() => '(?, ?)').join(', ');
            const values = teamIds.flatMap((teamId) => [tournamentId, teamId]);
            connection.query(
                `INSERT INTO tournament_teams (tournament_id, team_id) VALUES ${placeholders}`,
                values,
                (teamError) => {
                    if (teamError) return done(teamError, null);
                    done(null, {
                        id: tournamentId,
                        ...tournament,
                        teams: teamIds.map((id) => ({ id }))
                    });
                }
            );
        });
    }, result);
};
// ====================================================
// OBTENER TODOS LOS TORNEOS
// ====================================================
Tournament.getAll = (result) => {
    const tournamentsSql = `
        SELECT t.*, c.category_year
        FROM tournaments t
        LEFT JOIN categories c ON t.id_category = c.id
        ORDER BY t.tournament_date, t.id DESC
    `;
    db.query(tournamentsSql, (err, tournaments) => {
        if (err) return result(err, null);
        if (tournaments.length === 0) return result(null, []);

        const teamsSql = `
            SELECT tt.tournament_id, t.id, t.name, t.category_id
            FROM tournament_teams tt
            INNER JOIN teams t ON t.id = tt.team_id
            ORDER BY t.name
        `;
        db.query(teamsSql, (teamsError, rows) => {
            if (teamsError) return result(teamsError, null);

            const teamsByTournament = new Map();
            rows.forEach((team) => {
                const teams = teamsByTournament.get(team.tournament_id) || [];
                teams.push({
                    id: team.id,
                    name: team.name,
                    category_id: team.category_id
                });
                teamsByTournament.set(team.tournament_id, teams);
            });

            result(null, tournaments.map((tournament) => ({
                ...tournament,
                category: tournament.category_year,
                teams: teamsByTournament.get(tournament.id) || []
            })));
        });
    });
};

Tournament.removeTeam = (tournamentId, teamId, result) => {
    db.query(
        'DELETE FROM tournament_teams WHERE tournament_id = ? AND team_id = ?',
        [tournamentId, teamId],
        (err, response) => {
            if (err) return result(err, null);
            if (!response.affectedRows) {
                const notFoundError = new Error('El equipo no está inscrito en este torneo');
                notFoundError.code = 'ER_NOT_FOUND';
                return result(notFoundError, null);
            }
            result(null, response);
        }
    );
};

Tournament.addTeam = (tournamentId, teamId, result) => {
    const sql = 'INSERT INTO tournament_teams (tournament_id, team_id) VALUES (?, ?)';
    db.query(sql, [tournamentId, teamId], (err) => {
        if (err) return result(err, null);
        result(null, { tournament_id: tournamentId, team_id: teamId });
    });
};

Tournament.delete = (tournamentId, result) => {
    db.query('DELETE FROM tournament_students WHERE tournament_id = ?', [tournamentId], (err) => {
        if (err) return result(err, null);

        db.query('DELETE FROM tournaments WHERE id = ?', [tournamentId], (deleteErr, res) => {
            if (deleteErr) return result(deleteErr, null);
            result(null, res);
        });
    });
};
// Exporta el modelo
module.exports = Tournament;