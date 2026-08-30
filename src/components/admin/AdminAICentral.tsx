import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  RefreshCw,
  Cpu,
  Sliders,
  Check,
  ShieldAlert
} from 'lucide-react';
import { AISettings } from '../../types';
import { api } from '../../lib/api';

export const AdminAICentral: React.FC = () => {
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message?: string; error?: string } | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [provider, setProvider] = useState<'gemini' | 'openai' | 'claude'>('gemini');
  const [geminiKey, setGeminiKey] = useState('');
  const [geminiModel, setGeminiModel] = useState('gemini-2.5-flash');
  const [editorialPrompt, setEditorialPrompt] = useState('');
  const [autoTags, setAutoTags] = useState(true);
  const [autoSeo, setAutoSeo] = useState(true);

  const loadSettings = () => {
    setLoading(true);
    api.getAISettings()
      .then(res => {
        const s = res.ai_settings;
        setSettings(s);
        setProvider(s.active_provider || 'gemini');
        setGeminiKey(s.gemini?.api_key || '');
        setGeminiModel(s.gemini?.model || 'gemini-2.5-flash');
        setEditorialPrompt(s.editorial_prompt || '');
        setAutoTags(!!s.auto_tag_generation);
        setAutoSeo(!!s.auto_seo);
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

    const payload: Partial<AISettings> = {
      active_provider: provider,
      gemini: {
        api_key: geminiKey,
        model: geminiModel,
        is_active: true
      },
      editorial_prompt: editorialPrompt,
      auto_tag_generation: autoTags,
      auto_seo: autoSeo
    };

    try {
      await api.updateAISettings(payload);
      setNotification({ type: 'success', message: 'Configurações de IA salvas com sucesso!' });
      loadSettings();
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Erro ao salvar configurações de IA.' });
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await api.testAIConnection(provider);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, error: err.message || 'Falha na conexão com o servidor de IA.' });
    } finally {
      setTesting(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="py-24 text-center text-gray-500">
        <div className="inline-block w-8 h-8 border-3 border-blue-900 border-t-transparent rounded-full animate-spin mb-2" />
        <p className="text-xs font-semibold">Carregando configurações de Inteligência Artificial...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-900 flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-brand font-black text-2xl text-gray-900">
              Central de Inteligência Artificial
            </h1>
            <p className="text-gray-500 text-xs">
              Gerencie modelos generativos, chaves de API e prompts editoriais para Belo Horizonte.
            </p>
          </div>
        </div>

        <button
          onClick={handleTestConnection}
          disabled={testing}
          className="flex items-center space-x-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-md font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
          <span>{testing ? 'Testando Conexão...' : 'Testar Conexão com a IA'}</span>
        </button>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-lg text-xs flex items-center justify-between ${
            notification.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            {notification.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      {testResult && (
        <div
          className={`p-4 rounded-lg text-xs flex items-center justify-between ${
            testResult.success ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            {testResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
            <span>{testResult.message || testResult.error}</span>
          </div>
          <button onClick={() => setTestResult(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Provider Selector Cards */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-4">
          <h2 className="font-brand font-bold text-sm text-gray-900 border-b border-gray-100 pb-2">
            Provedor Ativo de IA
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => setProvider('gemini')}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                provider === 'gemini'
                  ? 'border-purple-600 bg-purple-50/50 shadow-2xs'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-brand font-bold text-sm text-gray-900">Google Gemini</span>
                {provider === 'gemini' && <Check className="w-4 h-4 text-purple-600" />}
              </div>
              <p className="text-gray-500 text-xs leading-relaxed">
                Recomendado oficial. Modelos Gemini 2.5 Flash & Pro para reescrita factual em português do Brasil.
              </p>
            </div>

            <div
              onClick={() => setProvider('openai')}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all opacity-75 ${
                provider === 'openai'
                  ? 'border-emerald-600 bg-emerald-50/50 shadow-2xs'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-brand font-bold text-sm text-gray-900">OpenAI (GPT-4o)</span>
                {provider === 'openai' && <Check className="w-4 h-4 text-emerald-600" />}
              </div>
              <p className="text-gray-500 text-xs leading-relaxed">
                Suporte alternativo a modelos GPT-4o e GPT-4o-mini via chave API.
              </p>
            </div>

            <div
              onClick={() => setProvider('claude')}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all opacity-75 ${
                provider === 'claude'
                  ? 'border-amber-600 bg-amber-50/50 shadow-2xs'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-brand font-bold text-sm text-gray-900">Anthropic Claude</span>
                {provider === 'claude' && <Check className="w-4 h-4 text-amber-600" />}
              </div>
              <p className="text-gray-500 text-xs leading-relaxed">
                Suporte a Claude 3.5 Sonnet para redações e análises profundas.
              </p>
            </div>
          </div>
        </div>

        {/* Gemini Provider Config */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-4">
          <h2 className="font-brand font-bold text-sm text-gray-900 border-b border-gray-100 pb-2 flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-purple-700" />
            <span>Configurações do Google Gemini (@google/genai SDK)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Modelo Gemini Principal
              </label>
              <select
                value={geminiModel}
                onChange={e => setGeminiModel(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3.5 py-2 text-xs font-semibold focus:outline-hidden"
              >
                <option value="gemini-3.7-flash">gemini-3.7-flash (Padrão & Inteligência Avançada)</option>
                <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Ultra Rápido & Baixa Latência)</option>
                <option value="gemini-2.5-flash">gemini-2.5-flash (Alta Disponibilidade)</option>
                <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Raciocínio Profundo / Matérias Complexas)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Chave da API (GEMINI_API_KEY)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={geminiKey}
                  onChange={e => setGeminiKey(e.target.value)}
                  placeholder="Configurado no ambiente do servidor (.env)"
                  className="w-full bg-gray-50 border border-gray-300 rounded-md pl-9 pr-3 py-2 text-xs font-mono focus:outline-hidden"
                />
              </div>
              <span className="text-[10px] text-gray-400 mt-1 block">
                * No ambiente AI Studio, a chave é injetada com segurança no servidor backend.
              </span>
            </div>
          </div>
        </div>

        {/* Editorial Prompt Customizer */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <h2 className="font-brand font-bold text-sm text-gray-900 flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-blue-900" />
              <span>Prompt Editorial de Redação & Reescrita</span>
            </h2>
            <span className="text-[11px] text-gray-400">Instruções de sistema para a IA</span>
          </div>

          <textarea
            rows={5}
            value={editorialPrompt}
            onChange={e => setEditorialPrompt(e.target.value)}
            placeholder="Você é o Editor-Chefe do portal BH Notícias. Seu objetivo é reescrever a notícia de forma factual..."
            className="w-full bg-gray-50 border border-gray-300 rounded-md p-3.5 text-xs text-gray-800 font-mono leading-relaxed focus:outline-hidden"
          />
        </div>

        {/* Automation Toggles */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-3">
          <h2 className="font-brand font-bold text-sm text-gray-900 border-b border-gray-100 pb-2">
            Automações Ativas do Robô
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
              <input
                type="checkbox"
                checked={autoTags}
                onChange={e => setAutoTags(e.target.checked)}
                className="rounded-sm text-blue-900 mt-0.5"
              />
              <div>
                <strong className="block text-gray-900 mb-0.5">Geração Automática de Tags</strong>
                <span className="text-gray-500 text-[11px]">Extrai entidades de Belo Horizonte e Minas Gerais como hashtags.</span>
              </div>
            </label>

            <label className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
              <input
                type="checkbox"
                checked={autoSeo}
                onChange={e => setAutoSeo(e.target.checked)}
                className="rounded-sm text-blue-900 mt-0.5"
              />
              <div>
                <strong className="block text-gray-900 mb-0.5">Otimização Automática para Google News & Discover</strong>
                <span className="text-gray-500 text-[11px]">Gera meta titles e meta descriptions com foco em CTR e relevância.</span>
              </div>
            </label>
          </div>
        </div>

        {/* Save button */}
        <button
          type="submit"
          disabled={saving}
          className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider py-3 rounded-md transition-colors cursor-pointer shadow-xs disabled:opacity-50 flex items-center justify-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Salvando Configurações...' : 'Salvar Configurações da Central de IA'}</span>
        </button>
      </form>
    </div>
  );
};
