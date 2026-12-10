const db = require('../config/config');

const Team = {};

const normalizeStudentIds = (ids) => [...new Set((Array.isArray(ids) ? ids : []).map(Number))];

const insertMembers = (connection, teamId, studentIds, callback) => {
    if (studentIds.length === 0) return callback(null);

    const placeholders = studentIds.map(() => '(?, ?, 1)').join(', ');
    const values = studentIds.flatMap((studentId) => [teamId, studentId]);
    connection.query(
        `INSERT INTO team_members (team_id, student_id, is_active) VALUES ${placeholders}`,
        values,
        callback
    );
};

const withTransaction = (work, callback) => {
    db.getConnection((connectionError, connection) => {
        if (connectionError) return callback(connectionError, null);

        connection.beginTransaction((beginError) => {
            if (beginError) {
                connection.release();
                return callback(beginError, null);
            }

            work(connection, (workError, data) => {
                if (workError) {
                    return connection.rollback(() => {
                        connection.release();
                        callback(workError, null);
                    });
                }

                connection.commit((commitError) => {
                    if (commitError) {
                        return connection.rollback(() => {
                            connection.release();
                            callback(commitError, null);
                        });
                    }

                    connection.release();
                    callback(null, data);
                });
            });
        });
    });
};

Team.findAll = (callback) => {
    const sql = `
        SELECT t.*, c.category_year AS category_name, u.name AS coach_name, u.lastname AS coach_lastname,
               COALESCE(m.student_ids, '') AS student_ids
        FROM teams t
        LEFT JOIN categories c ON c.id = t.category_id
        LEFT JOIN users u ON u.id = t.coach_id
        LEFT JOIN (
            SELECT team_id, GROUP_CONCAT(DISTINCT student_id ORDER BY student_id) AS student_ids
            FROM team_members
            WHERE is_active = 1
            GROUP BY team_id
        ) m ON m.team_id = t.id
        ORDER BY t.id DESC
    `;
    db.query(sql, (err, rows) => callback(err, err ? null : rows));
};

Team.findById = (id, callback) => {
    const sql = `
        SELECT t.*, c.category_year AS category_name, u.name AS coach_name, u.lastname AS coach_lastname
        FROM teams t
        LEFT JOIN categories c ON c.id = t.category_id
        LEFT JOIN users u ON u.id = t.coach_id
        WHERE t.id = ?
    `;
    db.query(sql, [id], (err, rows) => callback(err, err ? null : rows[0]));
};

Team.findMembers = (teamId, callback) => {
    const sql = `
        SELECT tm.id, tm.team_id, tm.student_id, tm.jersey_number, tm.position, tm.is_active,
               tm.joined_at, u.name, u.lastname, u.email, u.phone,
               sp.document, sp.birth_date, sp.category_id, c.category_year AS category_name
        FROM team_members tm
        INNER JOIN users u ON u.id = tm.student_id
        LEFT JOIN student_profiles sp ON sp.user_id = u.id
        LEFT JOIN categories c ON c.id = sp.category_id
        WHERE tm.team_id = ?
        ORDER BY u.lastname, u.name
    `;
    db.query(sql, [teamId], (err, rows) => callback(err, err ? null : rows));
};

Team.create = (team, callback) => {
    const sql = `
        INSERT INTO teams (name, category_id, coach_id, logo, description, is_active)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    withTransaction((connection, done) => {
        connection.query(sql, [
            team.name,
            team.category_id || null,
            team.coach_id || null,
            team.logo || null,
            team.description || null,
            team.is_active !== undefined ? team.is_active : 1
        ], (err, res) => {
            if (err) return done(err, null);

            const studentIds = normalizeStudentIds(team.studentIds);
            insertMembers(connection, res.insertId, studentIds, (memberError) => {
                if (memberError) return done(memberError, null);
                done(null, { id: res.insertId, ...team, studentIds });
            });
        });
    }, callback);
};

Team.update = (team, callback) => {
    const sql = `
        UPDATE teams
        SET name = ?, category_id = ?, coach_id = ?, logo = ?, description = ?, is_active = ?, updated_at = NOW()
        WHERE id = ?
    `;

    withTransaction((connection, done) => {
        connection.query(sql, [
            team.name,
            team.category_id || null,
            team.coach_id || null,
            team.logo || null,
            team.description || null,
            team.is_active !== undefined ? team.is_active : 1,
            team.id
        ], (err) => {
            if (err) return done(err, null);

            connection.query('DELETE FROM team_members WHERE team_id = ?', [team.id], (deleteError) => {
                if (deleteError) return done(deleteError, null);

                const studentIds = normalizeStudentIds(team.studentIds);
                insertMembers(connection, team.id, studentIds, (memberError) => {
                    if (memberError) return done(memberError, null);
                    done(null, { id: team.id, ...team, studentIds });
                });
            });
        });
    }, callback);
};

Team.delete = (id, callback) => {
    db.query('DELETE FROM teams WHERE id = ?', [id], (err, res) => {
        if (err) return callback(err, null);
        callback(null, res);
    });
};

Team.addMember = (teamId, member, callback) => {
    const sql = `
        INSERT INTO team_members (team_id, student_id, jersey_number, position, joined_at, is_active, created_at)
        VALUES (?, ?, ?, ?, NOW(), 1, NOW())
    `;

    db.query(sql, [
        teamId,
        member.student_id,
        member.jersey_number || null,
        member.position || null
    ], (err, res) => {
        if (err) return callback(err, null);
        callback(null, { id: res.insertId, team_id: teamId, ...member });
    });
};

Team.removeMember = (teamId, studentId, callback) => {
    db.query('DELETE FROM team_members WHERE team_id = ? AND student_id = ?', [teamId, studentId], (err, res) => {
        if (err) return callback(err, null);
        callback(null, res);
    });
};

module.exports = Team;
