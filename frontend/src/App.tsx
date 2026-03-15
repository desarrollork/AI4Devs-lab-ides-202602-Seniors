import React, { useState } from 'react';
import './App.css';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: string;
  experience: string;
  cv: File | null;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  cv?: string;
}

const INITIAL_FORM: FormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  education: '',
  experience: '',
  cv: null,
};

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!data.firstName.trim()) errors.firstName = 'El nombre es obligatorio.';
  if (!data.lastName.trim()) errors.lastName = 'El apellido es obligatorio.';
  if (!data.email.trim()) {
    errors.email = 'El email es obligatorio.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'El formato del email no es válido.';
  }
  if (data.cv) {
    const ext = data.cv.name.split('.').pop()?.toLowerCase();
    if (!['pdf', 'docx'].includes(ext || '')) {
      errors.cv = 'Solo se permiten archivos PDF o DOCX.';
    }
  }
  return errors;
}

export default function App() {
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const [showForm, setShowForm] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setForm((prev) => ({ ...prev, cv: file }));
    setErrors((prev) => ({ ...prev, cv: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStatus('loading');
    try {
      const body = new FormData();
      body.append('firstName', form.firstName);
      body.append('lastName', form.lastName);
      body.append('email', form.email);
      body.append('phone', form.phone);
      body.append('address', form.address);
      body.append('education', form.education);
      body.append('experience', form.experience);
      if (form.cv) body.append('cv', form.cv);

      const res = await fetch(`${API_URL}/candidates`, { method: 'POST', body });
      const data = await res.json();

      if (!res.ok) {
        setStatus('error');
        setServerMessage(data.error || 'Error al añadir el candidato.');
      } else {
        setStatus('success');
        setServerMessage(data.message || 'Candidato añadido exitosamente.');
        setForm(INITIAL_FORM);
        setShowForm(false);
      }
    } catch {
      setStatus('error');
      setServerMessage('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    }
  }

  function handleNew() {
    setForm(INITIAL_FORM);
    setErrors({});
    setStatus('idle');
    setServerMessage('');
    setShowForm(true);
  }

  return (
    <div className="ats-container">
      <header className="ats-header">
        <h1>LTI — Applicant Tracking System</h1>
        <p className="ats-subtitle">Gestión de candidatos y procesos de selección</p>
      </header>

      <main className="ats-main">
        {status === 'success' && (
          <div className="alert alert-success" role="alert">
            <span>✓ {serverMessage}</span>
            <button className="btn btn-primary" onClick={handleNew}>
              Añadir otro candidato
            </button>
          </div>
        )}

        {!showForm && status !== 'success' && (
          <div className="dashboard">
            <button className="dashboard-card" onClick={handleNew}>
              <span className="dashboard-icon">＋</span>
              <h2>Añadir candidato</h2>
              <p>Registra un nuevo candidato en el sistema ATS</p>
            </button>
          </div>
        )}

        {showForm && status !== 'success' && (
          <section className="form-section">
            <div className="form-header">
              <h2>Nuevo candidato</h2>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                ✕ Cancelar
              </button>
            </div>

            {status === 'error' && (
              <div className="alert alert-error" role="alert">⚠ {serverMessage}</div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <fieldset>
                <legend>Datos personales</legend>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="firstName">Nombre *</label>
                    <input
                      id="firstName" name="firstName" type="text"
                      value={form.firstName} onChange={handleChange}
                      aria-describedby={errors.firstName ? 'firstName-err' : undefined}
                    />
                    {errors.firstName && <span id="firstName-err" className="field-error">{errors.firstName}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="lastName">Apellido *</label>
                    <input
                      id="lastName" name="lastName" type="text"
                      value={form.lastName} onChange={handleChange}
                      aria-describedby={errors.lastName ? 'lastName-err' : undefined}
                    />
                    {errors.lastName && <span id="lastName-err" className="field-error">{errors.lastName}</span>}
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">Email *</label>
                    <input
                      id="email" name="email" type="email"
                      value={form.email} onChange={handleChange}
                      aria-describedby={errors.email ? 'email-err' : undefined}
                    />
                    {errors.email && <span id="email-err" className="field-error">{errors.email}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone">Teléfono</label>
                    <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-group full-width">
                  <label htmlFor="address">Dirección</label>
                  <input id="address" name="address" type="text" value={form.address} onChange={handleChange} />
                </div>
              </fieldset>

              <fieldset>
                <legend>Formación y experiencia</legend>
                <div className="form-group full-width">
                  <label htmlFor="education">Educación</label>
                  <textarea
                    id="education" name="education" rows={3}
                    value={form.education} onChange={handleChange}
                    placeholder="Ej: Grado en Informática — Universidad Complutense, 2018"
                  />
                </div>
                <div className="form-group full-width">
                  <label htmlFor="experience">Experiencia laboral</label>
                  <textarea
                    id="experience" name="experience" rows={4}
                    value={form.experience} onChange={handleChange}
                    placeholder="Ej: Desarrollador Senior en Empresa X (2020-2024)"
                  />
                </div>
              </fieldset>

              <fieldset>
                <legend>Currículum</legend>
                <div className="form-group full-width">
                  <label htmlFor="cv">CV (PDF o DOCX, máx. 10 MB)</label>
                  <input
                    id="cv" name="cv" type="file" accept=".pdf,.docx"
                    onChange={handleFile}
                    aria-describedby={errors.cv ? 'cv-err' : undefined}
                  />
                  {errors.cv && <span id="cv-err" className="field-error">{errors.cv}</span>}
                </div>
              </fieldset>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
                  {status === 'loading' ? 'Guardando…' : 'Añadir candidato'}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
