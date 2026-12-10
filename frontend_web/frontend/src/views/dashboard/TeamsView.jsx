// src/views/dashboard/TeamsView.jsx
import React, { useState, useEffect } from 'react'
import StudentModel from '../../models/StudentModel'
import TeamModel from '../../models/TeamModel'
import CategoryModel from '../../models/CategoryModel'
import AlertMessage from '../common/AlertMessage'
import PageHeader from '../ui/PageHeader'
import Card from '../ui/Card'
import Button from '../ui/Button'

const MIN_MEMBERS = 4

const emptyForm = { name: '', category_id: '', description: '', studentIds: [] }
const toNumberId = (value) => Number(value)

const TeamsView = () => {
    const [teams, setTeams] = useState([])
    const [students, setStudents] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [editingTeam, setEditingTeam] = useState(null)
    const [formData, setFormData] = useState(emptyForm)
    const [studentSearch, setStudentSearch] = useState('')
    const [studentCategoryFilter, setStudentCategoryFilter] = useState('')

    const loadData = async () => {
        const [teamsRes, studentsRes, categoriesRes] = await Promise.all([
            TeamModel.getAllTeams(),
            StudentModel.getAllStudents(),
            CategoryModel.getAllCategories()
        ])
        if (teamsRes.success) setTeams(teamsRes.data)
        else {
            setTeams(teamsRes.data || [])
            setMessage({ type: 'error', text: teamsRes.error || 'No se pudieron cargar los equipos' })
        }
        if (studentsRes.success) setStudents(studentsRes.data)
        else setMessage({ type: 'error', text: studentsRes.error || 'No se pudieron cargar los estudiantes' })
        if (categoriesRes.success) setCategories(categoriesRes.data)
        else setMessage({ type: 'error', text: categoriesRes.error || 'No se pudieron cargar las categorías' })
        setLoading(false)
    }

    useEffect(() => {
        Promise.resolve().then(loadData)
    }, [])

    const studentsById = students.reduce((acc, s) => {
        acc[toNumberId(s.user_id)] = s
        return acc
    }, {})

    const toggleStudent = (id) => {
        const numericId = toNumberId(id)
        setFormData(prev => {
            const isSelected = prev.studentIds.some(sid => toNumberId(sid) === numericId)
            return {
                ...prev,
                studentIds: isSelected
                    ? prev.studentIds.filter(sid => toNumberId(sid) !== numericId)
                    : [...prev.studentIds, numericId]
            }
        })
    }

    const openNewForm = () => {
        setEditingTeam(null)
        setFormData(emptyForm)
        setStudentSearch('')
        setStudentCategoryFilter('')
        setShowForm(true)
    }

    const openEditForm = (team) => {
        setEditingTeam(team)
        setFormData({
            name: team.name,
            category_id: team.category_id || '',
            description: team.description,
            studentIds: Array.isArray(team.studentIds) ? team.studentIds.map((id) => toNumberId(id)) : []
        })
        setStudentSearch('')
        setStudentCategoryFilter('')
        setShowForm(true)
    }

    const closeForm = () => {
        setShowForm(false)
        setEditingTeam(null)
        setFormData(emptyForm)
        setStudentSearch('')
        setStudentCategoryFilter('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!formData.name.trim()) {
            setMessage({ type: 'error', text: 'El nombre del equipo es obligatorio' })
            return
        }

        if (formData.studentIds.length < MIN_MEMBERS) {
            setMessage({ type: 'error', text: `Selecciona al menos ${MIN_MEMBERS} estudiantes para el equipo` })
            setTimeout(() => setMessage(null), 3500)
            return
        }

        const payload = {
            name: formData.name.trim(),
            category_id: formData.category_id ? Number(formData.category_id) : null,
            description: formData.description.trim(),
            studentIds: [...new Set(formData.studentIds.map((id) => toNumberId(id)))]
        }

        const result = editingTeam
            ? await TeamModel.updateTeam(editingTeam.id, payload)
            : await TeamModel.createTeam(payload)

        if (result.success) {
            setMessage({ type: 'success', text: editingTeam ? 'Equipo actualizado exitosamente' : 'Equipo creado exitosamente' })
            closeForm()
            setLoading(true)
            loadData()
        } else {
            setMessage({ type: 'error', text: result.message })
        }
        setTimeout(() => setMessage(null), 3500)
    }

    const handleDelete = async (team) => {
        if (window.confirm(`¿Eliminar el equipo "${team.name}"?`)) {
            const result = await TeamModel.deleteTeam(team.id)
            if (result.success) {
                setMessage({ type: 'success', text: 'Equipo eliminado' })
                setLoading(true)
                loadData()
            } else {
                setMessage({ type: 'error', text: result.message })
            }
            setTimeout(() => setMessage(null), 3500)
        }
    }

    const filteredStudents = students.filter(s => {
        const term = studentSearch.trim().toLowerCase()
        const matchesSearch = (
            s.name?.toLowerCase().includes(term) ||
            s.lastname?.toLowerCase().includes(term) ||
            s.document?.includes(term)
        )
        const matchesCategory = !studentCategoryFilter ||
            Number(s.category_id) === Number(studentCategoryFilter)
        return matchesSearch && matchesCategory
    })

    return (
        <div>
            <PageHeader
                title="Equipos"
                description="Arma equipos con los estudiantes de la escuela (mínimo 4 integrantes por equipo)."
                actions={<Button onClick={openNewForm}>{showForm ? '✕ Cancelar' : '+ Nuevo Equipo'}</Button>}
            />

            {message && (
                <AlertMessage type={message.type} message={message.text} onClose={() => setMessage(null)} />
            )}

            {showForm && (
                <Card title={editingTeam ? 'Editar Equipo' : 'Nuevo Equipo'}>
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 15px' }}>
                            <div className="ui-field">
                                <label>Nombre del Equipo</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Ej: Los Halcones"
                                    className={!formData.name.trim() && formData.name.length > 0 ? 'field-invalid' : ''}
                                    required
                                />
                                {!formData.name.trim() && formData.name.length > 0 && <small className="field-error-message">El nombre no puede contener solo espacios.</small>}
                            </div>
                            <div className="ui-field">
                                <label htmlFor="team-category">Categoría del equipo (opcional)</label>
                                <select
                                    id="team-category"
                                    value={formData.category_id}
                                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                >
                                    <option value="">Sin categoría</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.description || 'Categoría'} ({category.category_year})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="ui-field">
                                <label>Descripción</label>
                                <input
                                    type="text"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Ej: Equipo de la categoría 2014"
                                />
                            </div>
                        </div>

                        <div className="ui-field">
                            <label>
                                Seleccionar Estudiantes ({formData.studentIds.length} seleccionados — mínimo {MIN_MEMBERS})
                            </label>
                            {formData.studentIds.length < MIN_MEMBERS && <small className="field-error-message">Selecciona al menos {MIN_MEMBERS} estudiantes para crear el equipo.</small>}
                            <input
                                type="text"
                                value={studentSearch}
                                onChange={(e) => setStudentSearch(e.target.value)}
                                placeholder="Buscar por nombre o documento..."
                                style={{ marginBottom: '10px' }}
                            />
                            <div className="ui-field">
                                <label htmlFor="student-category-filter">Filtrar por categoría (opcional)</label>
                                <select
                                    id="student-category-filter"
                                    value={studentCategoryFilter}
                                    onChange={(e) => setStudentCategoryFilter(e.target.value)}
                                >
                                    <option value="">Todas las categorías</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.description || 'Categoría'} ({category.category_year})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="team-student-picker">
                                {filteredStudents.length === 0 ? (
                                    <p style={{ color: 'var(--sporting-text-muted)', fontSize: '13.5px', padding: '10px' }}>
                                        No hay estudiantes que coincidan.
                                    </p>
                                ) : (
                                    filteredStudents.map((s) => {
                                        const studentId = toNumberId(s.user_id)
                                        const checked = formData.studentIds.includes(studentId)
                                        return (
                                            <label key={s.user_id} className={`team-student-item ${checked ? 'is-checked' : ''}`}>
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => toggleStudent(studentId)}
                                                />
                                                <span>
                                                    <strong>{s.name} {s.lastname}</strong>
                                                    <small>
                                                        {s.document} · {s.category_year ? `Categoría ${s.category_year}` : 'Sin categoría'}
                                                    </small>
                                                </span>
                                            </label>
                                        )
                                    })
                                )}
                            </div>
                        </div>

                        <Button type="submit">{editingTeam ? 'Guardar Cambios' : 'Crear Equipo'}</Button>
                    </form>
                </Card>
            )}

            {loading && <p>Cargando equipos...</p>}

            {!loading && (
                teams.length === 0 ? (
                    <p style={{ color: 'var(--sporting-text-muted)', fontStyle: 'italic' }}>
                        Aún no se ha creado ningún equipo.
                    </p>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                        {teams.map((team) => (
                            <div key={team.id} className="ui-card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                                    <h3 className="ui-card-title" style={{ margin: 0 }}>
                                        {team.name}
                                        <small style={{ display: 'block', marginTop: '4px', color: 'var(--sporting-text-muted)', fontWeight: 500 }}>
                                            {team.category_name ? `Categoría ${team.category_name}` : 'Sin categoría'}
                                        </small>
                                    </h3>
                                    <span className="badge-sporting badge-sporting-admin">
                                        {team.studentIds.length} integrantes
                                    </span>
                                </div>
                                {team.description && (
                                    <p style={{ color: 'var(--sporting-text-muted)', fontSize: '13.5px', margin: '0 0 14px 0' }}>
                                        {team.description}
                                    </p>
                                )}

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                                    {Array.from(new Set((team.studentIds || []).map((id) => toNumberId(id)))).map((id) => {
                                        const student = studentsById[id]
                                        return (
                                            <span key={id} className="team-member-chip">
                                                {student ? `${student.name} ${student.lastname}` : 'Estudiante no encontrado'}
                                            </span>
                                        )
                                    })}
                                </div>

                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <Button variant="secondary" onClick={() => openEditForm(team)}>Editar</Button>
                                    <Button variant="danger" onClick={() => handleDelete(team)}>Eliminar</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            )}
        </div>
    )
}

export default TeamsView