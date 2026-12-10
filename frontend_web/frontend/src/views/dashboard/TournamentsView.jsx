// src/views/dashboard/TournamentsView.jsx
import React, { useState, useEffect } from 'react';
import TournamentController from '../../controllers/TournamentController';
import TeamModel from '../../models/TeamModel';
import CategoryModel from '../../models/CategoryModel';
import AlertMessage from '../common/AlertMessage';
import PageHeader from '../ui/PageHeader';
import Card from '../ui/Card';
import Button from '../ui/Button';

const TournamentsView = () => {
  const [tournaments, setTournaments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const [newTournament, setNewTournament] = useState({
    name: '',
    id_category: '',
    tournament_date: '',
    start_time: '',
    end_time: '',
    location: ''
  });
  const [enrollment, setEnrollment] = useState({ tournamentId: '', teamId: '' });

  const loadInitialData = async () => {
    const [teamsRes, categoriesRes] = await Promise.all([
      TeamModel.getAllTeams(),
      CategoryModel.getAllCategories()
    ]);

    setTeams(teamsRes.data || []);
    if (!teamsRes.success) setError(teamsRes.error || 'No se pudieron cargar los equipos');
    if (categoriesRes.success) setCategories(categoriesRes.data);
    else setError(categoriesRes.error || 'No se pudieron cargar las categorías');

    TournamentController.getTournaments(
      (data) => {
        setTournaments(data);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    Promise.resolve().then(loadInitialData);
  }, []);

  const handleCreateTournament = (e) => {
    e.preventDefault();
    if (
      !newTournament.name.trim() ||
      !newTournament.id_category ||
      !newTournament.tournament_date ||
      !newTournament.start_time ||
      !newTournament.end_time ||
      !newTournament.location.trim()
    ) {
      setError('Completa el nombre, categoría, fecha, horario y lugar del torneo');
      return;
    }
    if (newTournament.end_time <= newTournament.start_time) {
      setError('La hora de finalización debe ser posterior a la hora de inicio');
      return;
    }
    TournamentController.create(
      {
        ...newTournament,
        name: newTournament.name.trim(),
        id_category: Number(newTournament.id_category),
        location: newTournament.location.trim(),
        max_teams: 0
      },
      () => {
        setMessage('Torneo creado exitosamente');
        setNewTournament({
          name: '',
          id_category: '',
          tournament_date: '',
          start_time: '',
          end_time: '',
          location: ''
        });
        setLoading(true);
        loadInitialData();
      },
      (err) => setError(err)
    );
  };

  const handleEnrollTeam = (e) => {
    e.preventDefault();
    if (!enrollment.tournamentId || !enrollment.teamId) {
      setError('Seleccione el torneo y el equipo que desea inscribir');
      return;
    }

    TournamentController.registerTeam(
      enrollment.tournamentId,
      enrollment.teamId,
      () => {
        setMessage('Equipo inscrito exitosamente en el torneo');
        setEnrollment({ tournamentId: '', teamId: '' });
        setLoading(true);
        loadInitialData();
      },
      (err) => setError(err)
    );
  };

  const handleRemoveTeam = (tournament, team) => {
    if (!window.confirm(`¿Quitar al equipo "${team.name}" de "${tournament.name}"?`)) return;

    TournamentController.removeTeam(
      tournament.id,
      team.id,
      () => {
        setMessage(`Equipo "${team.name}" retirado del torneo`);
        setLoading(true);
        loadInitialData();
      },
      (err) => setError(err)
    );
  };

  const handleDeleteTournament = (tournament) => {
    if (!window.confirm(
      `¿Eliminar permanentemente el torneo "${tournament.name}" y sus inscripciones de equipos?`
    )) return;

    TournamentController.deleteTournament(
      tournament.id,
      () => {
        setMessage(`Torneo "${tournament.name}" eliminado`);
        setLoading(true);
        loadInitialData();
      },
      (err) => setError(err)
    );
  };

  const activeTournaments = tournaments.filter((t) => (t.status || 'Activo') === 'Activo').length;

  return (
    <div>
      <PageHeader
        title="Mis Torneos"
        description="Organice campeonatos y registre equipos para cada competición."
      />

      <div className="panel-summary-grid">
        <div className="panel-summary-card">
          <div className="panel-summary-icon">T</div>
          <div className="panel-summary-meta">
            <span className="panel-summary-value">{tournaments.length}</span>
            <span className="panel-summary-label">Torneos</span>
          </div>
        </div>
        <div className="panel-summary-card">
          <div className="panel-summary-icon">A</div>
          <div className="panel-summary-meta">
            <span className="panel-summary-value">{activeTournaments}</span>
            <span className="panel-summary-label">Activos</span>
          </div>
        </div>
        <div className="panel-summary-card">
          <div className="panel-summary-icon">C</div>
          <div className="panel-summary-meta">
            <span className="panel-summary-value">{categories.length}</span>
            <span className="panel-summary-label">Categorías</span>
          </div>
        </div>
      </div>

      {message && <AlertMessage type="success" message={message} onClose={() => setMessage(null)} />}
      {error && <AlertMessage type="error" message={error} onClose={() => setError(null)} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        <Card title="Nuevo Torneo Interno">
          <form onSubmit={handleCreateTournament}>
            <div className="ui-field">
              <label>Nombre del Torneo</label>
              <input
                type="text"
                value={newTournament.name}
                onChange={(e) => { setNewTournament({ ...newTournament, name: e.target.value }); setError(null); }}
                placeholder="Ej: Copa Oro Sporting"
                className={!newTournament.name.trim() && newTournament.name.length > 0 ? 'field-invalid' : ''}
                required
              />
              {!newTournament.name.trim() && newTournament.name.length > 0 && <small className="field-error-message">El nombre no puede contener solo espacios.</small>}
            </div>
            <div className="ui-field">
              <label>Categoría Permitida (Año)</label>
              <select
                value={newTournament.id_category}
                onChange={(e) => setNewTournament({ ...newTournament, id_category: e.target.value })}
                required
              >
                <option value="">Seleccione una categoria</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.description || `Categoría ${c.category_year ?? c.name_year}`}
                    {' '}({c.category_year ?? c.name_year})
                  </option>
                ))}
              </select>
            </div>
            <div className="ui-field">
              <label>Fecha del torneo *</label>
              <input
                type="date"
                value={newTournament.tournament_date}
                onChange={(e) => setNewTournament({ ...newTournament, tournament_date: e.target.value })}
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="ui-field">
                <label>Hora de inicio *</label>
                <input
                  type="time"
                  value={newTournament.start_time}
                  onChange={(e) => setNewTournament({ ...newTournament, start_time: e.target.value })}
                  required
                />
              </div>
              <div className="ui-field">
                <label>Hora de finalización *</label>
                <input
                  type="time"
                  value={newTournament.end_time}
                  onChange={(e) => setNewTournament({ ...newTournament, end_time: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="ui-field">
              <label>Lugar del torneo *</label>
              <input
                type="text"
                value={newTournament.location}
                onChange={(e) => setNewTournament({ ...newTournament, location: e.target.value })}
                placeholder="Ej: Cancha principal"
                required
              />
            </div>
            <Button type="submit" fullWidth>Crear Torneo Competitivo</Button>
          </form>
        </Card>

        <Card title="Inscribir Equipo">
          <form onSubmit={handleEnrollTeam}>
            <div className="ui-field">
              <label>Seleccionar Torneo</label>
              <select
                value={enrollment.tournamentId}
                onChange={(e) => setEnrollment({ ...enrollment, tournamentId: e.target.value })}
                required
              >
                <option value="">Seleccione un campeonato</option>
                {tournaments.map(t => (
                  <option key={t.id} value={t.id}>{t.name} - Cat. {t.category}</option>
                ))}
              </select>
            </div>

            <div className="ui-field">
              <label>Seleccionar Equipo</label>
              <select
                value={enrollment.teamId}
                onChange={(e) => setEnrollment({ ...enrollment, teamId: e.target.value })}
                required
              >
                <option value="">Seleccione un equipo</option>
                {teams.map(team => (
                  <option key={team.id} value={team.id}>{team.name}</option>
                ))}
              </select>
            </div>

            <Button type="submit" fullWidth>Inscribir Equipo</Button>
          </form>
        </Card>
      </div>

      <h3 className="ui-card-title" style={{ margin: '24px 0 12px 0' }}>Participantes y encuentros</h3>

      {loading ? (
        <p style={{ color: 'var(--sporting-text-muted)', fontStyle: 'italic' }}>Procesando registros deportivos...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {tournaments.map(tournament => (
            <div key={tournament.id} className="ui-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{
                background: 'var(--sporting-red)', color: 'white', padding: '12px 20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px'
              }}>
                <span style={{ fontWeight: 600, fontSize: '15px' }}>{tournament.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge-sporting" style={{ background: 'rgba(255,255,255,0.2)' }}>
                    {tournament.category || 'Sin categoría'}
                  </span>
                  <Button
                    type="button"
                    variant="danger"
                    aria-label={`Eliminar torneo ${tournament.name}`}
                    onClick={() => handleDeleteTournament(tournament)}
                    style={{ background: '#fff', color: 'var(--sporting-red)', padding: '7px 10px' }}
                  >
                    Eliminar
                  </Button>
                </div>
              </div>
              <div style={{ padding: '16px' }}>
                <div style={{ marginBottom: '12px', color: 'var(--sporting-text-muted)', fontSize: '13px' }}>
                  <div>Fecha: {tournament.tournament_date || 'Sin definir'}</div>
                  <div>Horario: {tournament.start_time || '--:--'} - {tournament.end_time || '--:--'}</div>
                  <div>Lugar: {tournament.location || 'Sin definir'}</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <h4 style={{ margin: 0, fontSize: '13px', color: 'var(--sporting-text-muted)', textTransform: 'uppercase' }}>
                    Equipos participantes
                  </h4>
                  <span className="pill pill-success">{(tournament.teams || []).length} equipos</span>
                </div>
                {(tournament.teams || []).length === 0 ? (
                  <p style={{ margin: 0, color: '#999', fontSize: '13px', fontStyle: 'italic' }}>
                    Todavía no hay equipos inscritos en este torneo.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                    {(tournament.teams || []).map((team) => (
                      <div key={team.id} style={{
                        background: 'var(--sporting-light-gray)', padding: '10px',
                        borderRadius: 'var(--sporting-radius)', border: '1px solid var(--sporting-border)',
                        fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px'
                      }}>
                        <div style={{ fontWeight: 600, color: 'var(--sporting-text)' }}>{team.name}</div>
                        <Button
                          variant="danger"
                          onClick={() => handleRemoveTeam(tournament, team)}
                        >
                          Quitar del torneo
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TournamentsView;