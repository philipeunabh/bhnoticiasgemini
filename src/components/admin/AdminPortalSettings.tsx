import React, { useState, useEffect } from 'react';
import { Settings, Save, Download, Upload, CheckCircle2, AlertCircle, RefreshCw, Database } from 'lucide-react';
import { PortalSettings } from '../../types';
import { api } from '../../lib/api';

export const AdminPortalSettings: React.FC = () => {
  const [settings, setSettings] = useState<PortalSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form
  const [portalName, setPortalName] = useState('BH Notícias');
  const [tagline, setTagline] = useState('Jornalismo factual, em tempo real de Belo Horizonte');
  const [contactEmail, setContactEmail] = useState('redacao@bhnoticias.com.br');
  const [contactPhone, setContactPhone] = useState('(31) 3277-0000');
  const [address, setAddress] = useState('Av. Afonso Pena, 1500 - Centro, Belo Horizonte - MG');

  const loadSettings = () => {
    setLoading(true);
    api.getPortalSettings()
      .then(res => {
        const s = res.settings;
        setSettings(s);
        setPortalName(s.portal_name || 'BH Notícias');
        setTagline(s.tagline || '');
        setContactEmail(s.contact_email || '');
        setContactPhone(s.contact_phone || '');
        setAddress(s.address || '');
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotification(null);

    const payload: Partial<PortalSettings> = {
      portal_name: portalName,
      tagline,
      contact_email: contactEmail,
      contact_phone: contactPhone,
      address
    };

    try {
      await api.updatePortalSettings(payload);
      setNotification({ type: 'success', message: 'Configurações do portal salvas!' });
      loadSettings();
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Erro ao salvar configurações.' });
    } finally {
      setSaving(false);
    }
  };

  const handleExportBackup = async () => {
    try {
      const data = await api.exportDatabaseBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `bh_noticias_backup_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      alert(err.message || 'Erro ao exportar backup.');
    }
  };

  if (loading || !settings) {
    return (
      <div className="py-24 text-center text-gray-500">
        <div className="inline-block w-8 h-8 border-3 border-blue-900 border-t-transparent rounded-full animate-spin mb-2" />
        <p className="text-xs font-semibold">Carregando configurações...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <h1 className="font-brand font-black text-2xl text-gray-900">
          Configurações Gerais do Portal & Backup
        </h1>
        <p className="text-gray-500 text-xs mt-0.5">
          Identidade institucional do BH Notícias, dados de contato e rotinas de backup dos dados.
        </p>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-lg text-xs flex items-center justify-between ${
            notification.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4 text-xs">
        <h2 className="font-brand font-bold text-base text-gray-900 border-b border-gray-100 pb-2">
          Identidade do Portal
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-gray-700 uppercase mb-1">Nome do Veículo *</label>
            <input
              type="text"
              required
              value={portalName}
              onChange={e => setPortalName(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 uppercase mb-1">Slogan Editorial</label>
            <input
              type="text"
              value={tagline}
              onChange={e => setTagline(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-gray-700 uppercase mb-1">E-mail da Redação</label>
            <input
              type="email"
              value={contactEmail}
              onChange={e => setContactEmail(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 uppercase mb-1">Telefone / WhatsApp da Redação</label>
            <input
              type="text"
              value={contactPhone}
              onChange={e => setContactPhone(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-gray-700 uppercase mb-1">Endereço da Sede em BH</label>
          <input
            type="text"
            value={address}
            onChange={e => setAddress(e.target.value)}
            className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-hidden"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider px-6 py-2.5 rounded-md transition-colors cursor-pointer shadow-xs"
        >
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </form>

      {/* Database Backup Box */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
        <div className="flex items-center space-x-2 border-b border-gray-100 pb-2">
          <Database className="w-5 h-5 text-blue-900" />
          <h2 className="font-brand font-bold text-base text-gray-900">
            Backup & Restauração do Banco de Dados
          </h2>
        </div>

        <p className="text-gray-600 text-xs leading-relaxed">
          O banco de dados do BH Notícias armazena todo o acervo de reportagens, histórico de revisões, fontes de automação, anunciantes e assinantes. Exporte uma cópia completa em formato JSON para preservação ou migração de servidor.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportBackup}
            className="flex items-center space-x-1.5 bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Backup Completo (JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
