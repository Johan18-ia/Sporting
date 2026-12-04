// frontend_web/frontend/src/views/dashboard/StudentDashboardView.jsx
// ====================================================
// VISTA: DASHBOARD DEL ESTUDIANTE (ROL USER)
// Recibe "activeTab" para mostrar una seccion a la vez,
// igual que el panel de administracion.
// ====================================================
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import useAuth from '../../hooks/useAuth';
import TournamentModel from '../../models/TournamentModel';
import ScheduleModel from '../../models/ScheduleModel';
import PageHeader from '../ui/PageHeader';
import Card from '../ui/Card';
import DashboardStats from './DashboardStats';
import CatalogoView from '../public/CatalogoView';
import {
    IconTrophy, IconClock, IconCheckCircle, IconCalendar, IconMapPin, IconChevronRight
} from '../layouts/NavIcons';
import '../../styles/StudentSchedules.css';

const WEEKDAY_ORDER = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
const WEEKDAY_INDEX = {
    domingo: 0,
    lunes: 1,
    martes: 2,
    miercoles: 3,
    jueves: 4,
    viernes: 5,
    sabado: 6
};

const normalizeWeekday = (day) => String(day || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

const getTimeMinutes = (time) => {
    const match = String(time || '').match(/^(\d{1,2}):(\d{2})/);
    if (!match) return null;
    return Number(match[1]) * 60 + Number(match[2]);
};

const formatTime = (time) => {
    const minutes = getTimeMinutes(time);
    if (minutes === null) return '--:--';
    const hours = Math.floor(minutes / 60).toString().padStart(2, '0');
    const remainder = (minutes % 60).toString().padStart(2, '0');
    return `${hours}:${remainder}`;
};

const getScheduleDuration = (schedule) => {
    const start = getTimeMinutes(schedule.start_time);
    const end = getTimeMinutes(schedule.end_time);
    return start === null || end === null || end <= start ? 0 : (end - start) / 60;
};

const getNextTraining = (schedules) => {
    const now = new Date();
    return schedules
        .map((schedule) => {
            const weekdayIndex = WEEKDAY_INDEX[normalizeWeekday(schedule.day_of_week)];
            const startMinutes = getTimeMinutes(schedule.start_time);
            if (weekdayIndex === undefined || startMinutes === null) return null;

            const daysUntil = (weekdayIndex - now.getDay() + 7) % 7;
            const startsAt = new Date(now);
            startsAt.setDate(startsAt.getDate() + daysUntil);
            startsAt.setHours(Math.floor(startMinutes / 60), startMinutes % 60, 0, 0);
            if (startsAt <= now) startsAt.setDate(startsAt.getDate() + 7);

            return { schedule, startsAt };
        })
        .filter(Boolean)
        .sort((a, b) => a.startsAt - b.startsAt)[0] || null;
};

const StudentDashboardView = ({ activeTab = 'dashboard' }) => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [myTournaments, setMyTournaments] = useState([]);
    const [mySchedules, setMySchedules] = useState([]);

    if (!currentUser) {
        return (
            <div>
                <PageHeader
                    title="Sesión no disponible"
                    description="La información del estudiante aún no está cargada."
                />
                <Card>
                    <p style={{ color: 'var(--sporting-text-muted)', margin: 0 }}>
                        Intenta recargar la página o volver a iniciar sesión.
                    </p>
                </Card>
            </div>
        );
    }

    const normalizeStudentId = (value) => Number(value ?? 0);

    const isCurrentStudentInTournament = (tournament) => {
        if (!tournament) return false;
        const students = Array.isArray(tournament.students) ? tournament.students : [];
        const currentId = normalizeStudentId(currentUser?.id);

        return students.some((student) => {
            const studentId = normalizeStudentId(student?.id ?? student?.user_id ?? student?.student_id);
            const sameName = (
                student?.name === currentUser?.name &&
                student?.lastname === currentUser?.lastname
            );

            return studentId === currentId || sameName;
        });
    };

    const matchesCategory = (schedule) => {
        if (!schedule) return false;
        const scheduleCategory = schedule.id_category ?? schedule.category_id ?? schedule.categoryId;
        const currentCategory = currentUser?.category_id ?? currentUser?.categoryId;

        if (scheduleCategory !== undefined && currentCategory !== undefined) {
            return Number(scheduleCategory) === Number(currentCategory);
        }

        return true;
    };

    useEffect(() => {
        const fetchStudentData = async () => {
            setLoading(true);
            setError(null);
            try {
                const tournamentsResult = await TournamentModel.getAllTournaments();
                if (tournamentsResult.success) {
                    const userTournaments = (Array.isArray(tournamentsResult.data) ? tournamentsResult.data : []).filter(
                        (tournament) => isCurrentStudentInTournament(tournament)
                    );
                    setMyTournaments(userTournaments);
                }

                const schedulesResult = await ScheduleModel.getAllSchedules();
                if (schedulesResult.success) {
                    const userSchedules = (Array.isArray(schedulesResult.data) ? schedulesResult.data : []).filter(
                        (schedule) => matchesCategory(schedule)
                    );
                    setMySchedules(userSchedules);
                }
            } catch (err) {
                setError('No se pudieron cargar los datos del estudiante');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        if (currentUser) {
            fetchStudentData();
        }
    }, [currentUser]);

    const activeTournaments = myTournaments.filter((t) => (t.status || 'Activo') === 'Activo').length;
    const orderedSchedules = [...mySchedules].sort((a, b) => {
        const aDay = WEEKDAY_ORDER.indexOf(normalizeWeekday(a.day_of_week));
        const bDay = WEEKDAY_ORDER.indexOf(normalizeWeekday(b.day_of_week));
        const dayOrder = (aDay < 0 ? WEEKDAY_ORDER.length : aDay) - (bDay < 0 ? WEEKDAY_ORDER.length : bDay);
        return dayOrder || (getTimeMinutes(a.start_time) ?? 0) - (getTimeMinutes(b.start_time) ?? 0);
    });
    const nextTraining = getNextTraining(mySchedules);
    const weeklyHours = mySchedules.reduce((total, schedule) => total + getScheduleDuration(schedule), 0);
    const venueCount = new Set(
        mySchedules.map((schedule) => String(schedule.field_name || '').trim()).filter(Boolean)
    ).size;
    const formatHours = weeklyHours % 1 === 0
        ? `${weeklyHours} h`
        : `${weeklyHours.toLocaleString('es-CO', { maximumFractionDigits: 1 })} h`;
    const getCategoryLabel = (schedule) => {
        const category = schedule.category_name ?? schedule.category_year ?? schedule.id_category ?? schedule.category_id;
        return category ? `Categoría ${category}` : 'Categoría sin asignar';
    };

    if (loading) {
        return <p style={{ color: 'var(--sporting-text-muted)' }}>Cargando información del estudiante...</p>;
    }

    if (error) {
        return <p style={{ color: '#dc3545' }}>Error: {error}</p>;
    }

    // ============================================
    // MI PANEL — resumen general
    // ============================================
    if (activeTab === 'profile') {
        return (
            <div>
                <PageHeader
                    title="Mi Perfil"
                    description="Resumen de tu información personal y deportiva."
                />
                <Card>
                    <div className="ui-account-row">
                        <span className="label">Nombre</span>
                        <span className="value">{currentUser?.name} {currentUser?.lastname}</span>
                    </div>
                    <div className="ui-account-row">
                        <span className="label">Email</span>
                        <span className="value">{currentUser?.email}</span>
                    </div>
                    <div className="ui-account-row">
                        <span className="label">Teléfono</span>
                        <span className="value">{currentUser?.phone || 'No registrado'}</span>
                    </div>
                    <div className="ui-account-row">
                        <span className="label">Categoría (Año)</span>
                        <span className="value">{currentUser?.category_id || 'Sin asignar'}</span>
                    </div>
                    <div className="ui-account-row">
                        <span className="label">Rol</span>
                        <span className="badge-sporting badge-sporting-user">Estudiante</span>
                    </div>
                    <button
                        type="button"
                        className="btn-sporting-secondary"
                        onClick={() => navigate(ROUTES.CHANGE_PASSWORD)}
                        style={{ marginTop: 12, width: '100%' }}
                    >
                        Cambiar contraseña
                    </button>
                </Card>
            </div>
        );
    }

    if (activeTab === 'schedules') {
        return (
            <div className="student-schedules-page">
                <header className="student-schedules-header">
                    <div>
                        <h1>Mis horarios</h1>
                        <p>Organiza tus entrenamientos y consulta tus próximas prácticas.</p>
                    </div>
                    <span className="student-season-badge">Temporada activa</span>
                </header>

                <section className="student-next-training" aria-label="Próximo entrenamiento">
                    <div className="student-next-training-heading">
                        <span>Próximo entrenamiento</span>
                        <IconCalendar />
                    </div>
                    {nextTraining ? (
                        <>
                            <h2>{nextTraining.schedule.day_of_week || 'Día por confirmar'}</h2>
                            <p className="student-next-training-time">
                                {formatTime(nextTraining.schedule.start_time)} - {formatTime(nextTraining.schedule.end_time)}
                            </p>
                            <p className="student-next-training-location">
                                <IconMapPin />
                                <span>
                                    {nextTraining.schedule.field_name || 'Cancha por confirmar'} · {getCategoryLabel(nextTraining.schedule)}
                                </span>
                            </p>
                            <div className="student-next-training-footer">
                                <span>Prepara tu próximo entrenamiento</span>
                                <span className="student-next-training-tag">Próximo</span>
                            </div>
                        </>
                    ) : (
                        <>
                            <h2>Sin entrenamientos</h2>
                            <p className="student-next-training-time">Aún no tienes prácticas asignadas.</p>
                            <div className="student-next-training-footer">
                                <span>Cuando te asignen un horario, aparecerá aquí.</span>
                            </div>
                        </>
                    )}
                </section>

                <section className="student-week-summary" aria-labelledby="student-week-summary-title">
                    <div className="student-schedule-section-heading">
                        <h2 id="student-week-summary-title">Resumen semanal</h2>
                        <span>{mySchedules.length} {mySchedules.length === 1 ? 'entrenamiento' : 'entrenamientos'}</span>
                    </div>
                    <div className="student-week-summary-grid">
                        <article className="student-week-summary-card">
                            <strong>{mySchedules.length}</strong>
                            <span>Sesiones</span>
                        </article>
                        <article className="student-week-summary-card">
                            <strong>{formatHours}</strong>
                            <span>Por semana</span>
                        </article>
                        <article className="student-week-summary-card">
                            <strong>{venueCount}</strong>
                            <span>{venueCount === 1 ? 'Cancha' : 'Canchas'}</span>
                        </article>
                    </div>
                </section>

                <section className="student-week-schedule" aria-labelledby="student-week-schedule-title">
                    <h2 id="student-week-schedule-title">Horario de la semana</h2>
                    <div className="student-week-schedule-list">
                        {orderedSchedules.length === 0 ? (
                            <p className="student-schedule-empty">
                                Tu categoría actual es {currentUser?.category_id || 'sin asignar'}. Aún no tienes horarios asignados.
                            </p>
                        ) : (
                            orderedSchedules.map((schedule, index) => (
                                <article className="student-week-schedule-row" key={schedule.id || `${schedule.day_of_week}-${schedule.start_time}-${index}`}>
                                    <span className="student-week-schedule-icon"><IconCalendar /></span>
                                    <div className="student-week-schedule-details">
                                        <strong>{schedule.day_of_week || 'Día no definido'}</strong>
                                        <span>{formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}</span>
                                        <span>
                                            {schedule.field_name || 'Cancha por confirmar'} · {getCategoryLabel(schedule)}
                                        </span>
                                    </div>
                                    <span className="student-week-schedule-chevron" aria-hidden="true">
                                        <IconChevronRight />
                                    </span>
                                </article>
                            ))
                        )}
                    </div>
                </section>

                <aside className="student-schedule-reminder">
                    <span className="student-schedule-reminder-icon"><IconCheckCircle /></span>
                    <div>
                        <strong>Recuerda</strong>
                        <p>Llega con anticipación, lleva tu hidratación y utiliza la indumentaria deportiva correspondiente.</p>
                    </div>
                </aside>
            </div>
        );
    }

    if (activeTab === 'tournaments') {
        return (
            <div>
                <PageHeader
                    title="Mis Torneos"
                    description="Lista de torneos en los que participas."
                />
                <Card>
                    {myTournaments.length === 0 ? (
                        <div style={{ display: 'grid', gap: '8px' }}>
                            <p style={{ color: 'var(--sporting-text-muted)', fontStyle: 'italic', fontSize: '13.5px', margin: 0 }}>
                                No estás inscrito en ningún torneo actualmente.
                            </p>
                            <span style={{ color: 'var(--sporting-text-muted)', fontSize: '12.5px' }}>
                                Puedes inscribirte desde la sección de torneos del administrador o desde un torneo disponible.
                            </span>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {myTournaments.map((tournament) => (
                                <div key={tournament.id} style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    padding: '10px 0', borderBottom: '1px solid var(--sporting-border)', gap: '12px'
                                }}>
                                    <div>
                                        <strong style={{ color: 'var(--sporting-text)' }}>{tournament.name}</strong>
                                        <div style={{ fontSize: '12.5px', color: 'var(--sporting-text-muted)' }}>
                                            Categoría: {tournament.category || 'N/A'} · Participantes: {(tournament.students || []).length}
                                        </div>
                                    </div>
                                    <span className="badge-sporting badge-sporting-admin">
                                        {tournament.status || 'Activo'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        );
    }

    // ============================================
    // MI PANEL (dashboard) — resumen general, por defecto
    // ============================================
    return (
        <div>
            <PageHeader
                title={`Bienvenido, ${currentUser?.name || 'Estudiante'}`}
                description="Este es tu panel de control. Aquí puedes ver tu información y actividades."
            />

            <DashboardStats
                items={[
                    { label: 'Mis Horarios', value: mySchedules.length, icon: IconClock },
                    { label: 'Mis Torneos', value: myTournaments.length, icon: IconTrophy },
                    { label: 'Torneos Activos', value: activeTournaments, icon: IconCheckCircle }
                ]}
            />

            <Card title="Cuenta">
                <div className="ui-account-row">
                    <span className="label">Usuario</span>
                    <span className="value">{currentUser?.email}</span>
                </div>
                <div className="ui-account-row">
                    <span className="label">Rol</span>
                    <span className="badge-sporting badge-sporting-user">Estudiante</span>
                </div>
            </Card>
            <CatalogoView />
        </div>
    );
};

export default StudentDashboardView;