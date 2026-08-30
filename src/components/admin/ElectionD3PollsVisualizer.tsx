import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Layers,
  Sparkles,
  Sliders,
  Calendar,
  Filter,
  Download,
  Info,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Maximize2,
  RefreshCw,
  CheckCircle2,
  Building2,
  Users,
  Percent
} from 'lucide-react';
import { ElectionPollResult } from '../../types';

export interface PollDataItem {
  candidate: string;
  party: string;
  percentage: number;
  color: string;
  marginError: number;
  historic: number[]; // Points for trend [Oct 25, Dec 25, Feb 26, Apr 26, Jun 26, Aug 26]
  mgPercentage: number; // Minas Gerais specific poll
  nationalPercentage: number;
  rejectionRate: number;
}

export interface ScenarioPollData {
  id: string;
  title: string;
  institute: string;
  date: string;
  sampleSize: number;
  marginErrorStr: string;
  marginErrorNum: number;
  description: string;
  items: PollDataItem[];
}

const HISTORIC_DATES = ['Out/25', 'Dez/25', 'Fev/26', 'Abr/26', 'Jun/26', 'Ago/26'];

const DEFAULT_SCENARIOS: ScenarioPollData[] = [
  {
    id: 'cenario_1_principal',
    title: '1º Turno Presidencial (Cenário Principal 2026)',
    institute: 'Quaest / Genial & Média Ponderada BH Notícias',
    date: 'Agosto/2026',
    sampleSize: 3200,
    marginErrorStr: '± 2.0%',
    marginErrorNum: 2.0,
    description: 'Cenário estimulado com os nomes consolidados para a disputa ao Planalto em 2026.',
    items: [
      { candidate: 'Luiz Inácio Lula da Silva', party: 'PT', percentage: 38.5, color: '#DC2626', marginError: 2.0, historic: [41.0, 39.5, 38.0, 37.5, 38.0, 38.5], mgPercentage: 39.0, nationalPercentage: 38.5, rejectionRate: 46.0 },
      { candidate: 'Flávio Bolsonaro', party: 'PL', percentage: 31.8, color: '#2563EB', marginError: 2.0, historic: [24.0, 26.5, 28.0, 29.5, 30.5, 31.8], mgPercentage: 30.5, nationalPercentage: 31.8, rejectionRate: 48.0 },
      { candidate: 'Tarcísio de Freitas', party: 'Republicanos', percentage: 11.2, color: '#059669', marginError: 2.0, historic: [14.0, 13.5, 12.5, 12.0, 11.5, 11.2], mgPercentage: 9.8, nationalPercentage: 11.2, rejectionRate: 32.0 },
      { candidate: 'Romeu Zema', party: 'NOVO', percentage: 7.4, color: '#D97706', marginError: 2.0, historic: [6.0, 6.5, 7.0, 7.2, 7.3, 7.4], mgPercentage: 14.5, nationalPercentage: 7.4, rejectionRate: 28.0 },
      { candidate: 'Ratinho Júnior', party: 'PSD', percentage: 3.5, color: '#0891B2', marginError: 2.0, historic: [3.0, 3.2, 3.5, 3.6, 3.5, 3.5], mgPercentage: 2.5, nationalPercentage: 3.5, rejectionRate: 22.0 },
      { candidate: 'Ciro Gomes', party: 'PDT', percentage: 2.8, color: '#E11D48', marginError: 2.0, historic: [5.5, 4.8, 4.0, 3.5, 3.0, 2.8], mgPercentage: 2.2, nationalPercentage: 2.8, rejectionRate: 52.0 },
      { candidate: 'Simone Tebet', party: 'MDB', percentage: 2.1, color: '#9333EA', marginError: 2.0, historic: [3.5, 3.0, 2.8, 2.5, 2.3, 2.1], mgPercentage: 1.8, nationalPercentage: 2.1, rejectionRate: 35.0 },
      { candidate: 'Brancos / Nulos / Indecisos', party: 'Outros', percentage: 2.7, color: '#6B7280', marginError: 2.0, historic: [3.0, 3.0, 4.2, 4.2, 3.9, 2.7], mgPercentage: 2.7, nationalPercentage: 2.7, rejectionRate: 0.0 }
    ]
  },
  {
    id: 'cenario_2_jair_bolsonaro',
    title: '1º Turno (Cenário Hipotético com Jair Bolsonaro)',
    institute: 'Paraná Pesquisas & AtlasIntel',
    date: 'Julho/2026',
    sampleSize: 2800,
    marginErrorStr: '± 2.2%',
    marginErrorNum: 2.2,
    description: 'Simulação eleitoral testando a presença direta do ex-presidente Jair Bolsonaro na cédula de 2026.',
    items: [
      { candidate: 'Jair Bolsonaro', party: 'PL', percentage: 36.8, color: '#1D4ED8', marginError: 2.2, historic: [34.0, 35.0, 35.5, 36.0, 36.5, 36.8], mgPercentage: 35.2, nationalPercentage: 36.8, rejectionRate: 51.0 },
      { candidate: 'Luiz Inácio Lula da Silva', party: 'PT', percentage: 37.4, color: '#DC2626', marginError: 2.2, historic: [40.0, 39.0, 38.5, 38.0, 37.8, 37.4], mgPercentage: 38.0, nationalPercentage: 37.4, rejectionRate: 47.0 },
      { candidate: 'Romeu Zema', party: 'NOVO', percentage: 8.5, color: '#D97706', marginError: 2.2, historic: [7.0, 7.5, 8.0, 8.2, 8.4, 8.5], mgPercentage: 16.0, nationalPercentage: 8.5, rejectionRate: 26.0 },
      { candidate: 'Ciro Gomes', party: 'PDT', percentage: 4.2, color: '#E11D48', marginError: 2.2, historic: [6.0, 5.5, 5.0, 4.8, 4.5, 4.2], mgPercentage: 3.5, nationalPercentage: 4.2, rejectionRate: 50.0 },
      { candidate: 'Simone Tebet', party: 'MDB', percentage: 3.5, color: '#9333EA', marginError: 2.2, historic: [4.5, 4.0, 3.8, 3.6, 3.5, 3.5], mgPercentage: 3.0, nationalPercentage: 3.5, rejectionRate: 34.0 },
      { candidate: 'Brancos / Nulos / Indecisos', party: 'Outros', percentage: 9.6, color: '#6B7280', marginError: 2.2, historic: [8.5, 9.0, 9.2, 9.4, 9.3, 9.6], mgPercentage: 4.3, nationalPercentage: 9.6, rejectionRate: 0.0 }
    ]
  },
  {
    id: 'cenario_3_segundo_turno_flavio',
    title: 'Projeção 2º Turno: Lula vs Flávio Bolsonaro',
    institute: 'Datafolha / IPEC',
    date: 'Agosto/2026',
    sampleSize: 3000,
    marginErrorStr: '± 2.0%',
    marginErrorNum: 2.0,
    description: 'Confronto direto simulado entre o atual presidente e o senador Flávio Bolsonaro na rodada decisiva.',
    items: [
      { candidate: 'Luiz Inácio Lula da Silva', party: 'PT', percentage: 46.5, color: '#DC2626', marginError: 2.0, historic: [49.0, 48.2, 47.5, 47.0, 46.8, 46.5], mgPercentage: 47.2, nationalPercentage: 46.5, rejectionRate: 46.0 },
      { candidate: 'Flávio Bolsonaro', party: 'PL', percentage: 44.0, color: '#2563EB', marginError: 2.0, historic: [38.0, 40.0, 41.5, 42.8, 43.5, 44.0], mgPercentage: 43.8, nationalPercentage: 44.0, rejectionRate: 48.0 },
      { candidate: 'Brancos / Nulos / Não sabem', party: 'Indecisos', percentage: 9.5, color: '#6B7280', marginError: 2.0, historic: [13.0, 11.8, 11.0, 10.2, 9.7, 9.5], mgPercentage: 9.0, nationalPercentage: 9.5, rejectionRate: 0.0 }
    ]
  },
  {
    id: 'cenario_4_minas_gerais',
    title: 'Recorte Minas Gerais: Presidência no Eleitorado Mineiro',
    institute: 'Instituto Vox / BH Notícias',
    date: 'Agosto/2026',
    sampleSize: 2000,
    marginErrorStr: '± 2.5%',
    marginErrorNum: 2.5,
    description: 'Análise detalhada das intenções de voto para Presidente no segundo maior colégio eleitoral do Brasil (MG).',
    items: [
      { candidate: 'Luiz Inácio Lula da Silva', party: 'PT', percentage: 39.0, color: '#DC2626', marginError: 2.5, historic: [42.0, 40.5, 39.5, 39.0, 39.2, 39.0], mgPercentage: 39.0, nationalPercentage: 38.5, rejectionRate: 45.0 },
      { candidate: 'Flávio Bolsonaro', party: 'PL', percentage: 30.5, color: '#2563EB', marginError: 2.5, historic: [23.0, 25.0, 27.5, 29.0, 30.0, 30.5], mgPercentage: 30.5, nationalPercentage: 31.8, rejectionRate: 47.0 },
      { candidate: 'Romeu Zema', party: 'NOVO', percentage: 14.5, color: '#D97706', marginError: 2.5, historic: [16.0, 15.5, 15.0, 14.8, 14.6, 14.5], mgPercentage: 14.5, nationalPercentage: 7.4, rejectionRate: 24.0 },
      { candidate: 'Tarcísio de Freitas', party: 'Republicanos', percentage: 9.8, color: '#059669', marginError: 2.5, historic: [10.0, 10.2, 10.0, 9.9, 9.8, 9.8], mgPercentage: 9.8, nationalPercentage: 11.2, rejectionRate: 30.0 },
      { candidate: 'Outros / Brancos / Nulos', party: 'Outros', percentage: 6.2, color: '#6B7280', marginError: 2.5, historic: [9.0, 8.8, 8.0, 7.3, 6.4, 6.2], mgPercentage: 6.2, nationalPercentage: 11.1, rejectionRate: 0.0 }
    ]
  },
  {
    id: 'cenario_5_governo_mg',
    title: 'Governo de Minas Gerais 2026 (Palácio Tiradentes)',
    institute: 'Paraná Pesquisas & BH Notícias MG',
    date: 'Agosto/2026',
    sampleSize: 1800,
    marginErrorStr: '± 2.4%',
    marginErrorNum: 2.4,
    description: 'Intenções de voto estimuladas para a sucessão estadual ao Governo de Minas Gerais em 2026.',
    items: [
      { candidate: 'Mateus Simões', party: 'NOVO (Apoio Zema)', percentage: 28.5, color: '#D97706', marginError: 2.4, historic: [20.0, 22.5, 24.0, 26.0, 27.5, 28.5], mgPercentage: 28.5, nationalPercentage: 0, rejectionRate: 22.0 },
      { candidate: 'Rodrigo Pacheco', party: 'PSD', percentage: 25.0, color: '#2563EB', marginError: 2.4, historic: [27.0, 26.5, 26.0, 25.5, 25.0, 25.0], mgPercentage: 25.0, nationalPercentage: 0, rejectionRate: 31.0 },
      { candidate: 'Alexandre Kalil', party: 'Republicanos', percentage: 19.5, color: '#059669', marginError: 2.4, historic: [22.0, 21.0, 20.5, 20.0, 19.8, 19.5], mgPercentage: 19.5, nationalPercentage: 0, rejectionRate: 38.0 },
      { candidate: 'Bruno Engler', party: 'PL', percentage: 15.0, color: '#1D4ED8', marginError: 2.4, historic: [11.0, 12.0, 13.5, 14.0, 14.5, 15.0], mgPercentage: 15.0, nationalPercentage: 0, rejectionRate: 35.0 },
      { candidate: 'Brancos / Nulos / Indecisos', party: 'Indecisos', percentage: 12.0, color: '#6B7280', marginError: 2.4, historic: [20.0, 18.0, 16.0, 14.5, 13.2, 12.0], mgPercentage: 12.0, nationalPercentage: 0, rejectionRate: 0 }
    ]
  },
  {
    id: 'cenario_6_senado_mg',
    title: 'Senado Federal por Minas Gerais 2026 (2 Vagas em Disputa)',
    institute: 'Datafolha / Amagis Minas',
    date: 'Agosto/2026',
    sampleSize: 1800,
    marginErrorStr: '± 2.3%',
    marginErrorNum: 2.3,
    description: 'Projeção para a disputa das duas cadeiras de Minas Gerais no Senado da República em 2026.',
    items: [
      { candidate: 'Nikolas Ferreira', party: 'PL', percentage: 34.2, color: '#1D4ED8', marginError: 2.3, historic: [28.0, 29.5, 31.0, 32.5, 33.5, 34.2], mgPercentage: 34.2, nationalPercentage: 0, rejectionRate: 39.0 },
      { candidate: 'Romeu Zema', party: 'NOVO', percentage: 29.8, color: '#D97706', marginError: 2.3, historic: [32.0, 31.0, 30.5, 30.0, 30.0, 29.8], mgPercentage: 29.8, nationalPercentage: 0, rejectionRate: 25.0 },
      { candidate: 'Reginaldo Lopes', party: 'PT', percentage: 18.5, color: '#DC2626', marginError: 2.3, historic: [16.0, 16.5, 17.0, 17.5, 18.0, 18.5], mgPercentage: 18.5, nationalPercentage: 0, rejectionRate: 33.0 },
      { candidate: 'Duda Salabert', party: 'PDT', percentage: 11.5, color: '#E11D48', marginError: 2.3, historic: [10.0, 10.5, 11.0, 11.2, 11.4, 11.5], mgPercentage: 11.5, nationalPercentage: 0, rejectionRate: 41.0 },
      { candidate: 'Indecisos / Outros', party: 'Outros', percentage: 6.0, color: '#6B7280', marginError: 2.3, historic: [14.0, 12.5, 10.5, 8.8, 7.1, 6.0], mgPercentage: 6.0, nationalPercentage: 0, rejectionRate: 0 }
    ]
  }
];

interface ElectionD3PollsVisualizerProps {
  onGenerateAIAnalysis?: (scenarioTitle: string, dataSummary: string) => void;
  customPolls?: ElectionPollResult[];
}

export const ElectionD3PollsVisualizer: React.FC<ElectionD3PollsVisualizerProps> = ({
  onGenerateAIAnalysis
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('cenario_1_principal');
  const [chartMode, setChartMode] = useState<'bar' | 'trend' | 'donut' | 'mg_vs_br'>('bar');
  const [showErrorMargins, setShowErrorMargins] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState<'percentage' | 'alphabetical'>('percentage');
  const [focusedCandidate, setFocusedCandidate] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Active scenario data
  const currentScenario = useMemo(() => {
    const found = DEFAULT_SCENARIOS.find(s => s.id === selectedScenarioId);
    return found || DEFAULT_SCENARIOS[0];
  }, [selectedScenarioId]);

  // Processed items (sorted/filtered)
  const processedItems = useMemo(() => {
    const list = [...currentScenario.items];
    if (sortBy === 'percentage') {
      list.sort((a, b) => b.percentage - a.percentage);
    } else {
      list.sort((a, b) => a.candidate.localeCompare(b.candidate));
    }
    return list;
  }, [currentScenario, sortBy]);

  // Compute key stats
  const leader = useMemo(() => {
    const sorted = [...currentScenario.items].sort((a, b) => b.percentage - a.percentage);
    return sorted[0];
  }, [currentScenario]);

  const runnerUp = useMemo(() => {
    const sorted = [...currentScenario.items].sort((a, b) => b.percentage - a.percentage);
    return sorted[1];
  }, [currentScenario]);

  const leaderLead = leader && runnerUp ? (leader.percentage - runnerUp.percentage).toFixed(1) : '0.0';

  // D3 Render Effect
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth || 700;
    const height = chartMode === 'trend' ? 380 : chartMode === 'donut' ? 360 : 380;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous drawing

    svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const tooltip = d3.select(tooltipRef.current);

    // ==========================================
    // 1. MODE: BAR CHART (Horizontal / Vertical)
    // ==========================================
    if (chartMode === 'bar') {
      const margin = { top: 30, right: 60, bottom: 40, left: 160 };
      const innerWidth = width - margin.left - margin.right;
      const innerHeight = height - margin.top - margin.bottom;

      const g = svg
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      // Scales
      const maxVal = d3.max(processedItems, (d: PollDataItem) => d.percentage + (showErrorMargins ? d.marginError : 0)) ?? 50;
      const xScale = d3.scaleLinear()
        .domain([0, Math.ceil(maxVal / 5) * 5])
        .range([0, innerWidth]);

      const yScale = d3.scaleBand()
        .domain(processedItems.map(d => d.candidate))
        .range([0, innerHeight])
        .padding(0.28);

      // Grid lines
      g.append('g')
        .attr('class', 'grid')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(
          d3.axisBottom(xScale)
            .ticks(6)
            .tickSize(-innerHeight)
            .tickFormat(() => '')
        )
        .selectAll('line')
        .attr('stroke', '#E5E7EB')
        .attr('stroke-dasharray', '3,3');

      g.select('.grid .domain').remove();

      // X Axis
      const xAxis = g.append('g')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(
          d3.axisBottom(xScale)
            .ticks(6)
            .tickFormat(d => `${d}%`)
        );

      xAxis.selectAll('text')
        .attr('fill', '#6B7280')
        .attr('font-size', '11px')
        .attr('font-weight', '500');
      xAxis.select('.domain').attr('stroke', '#D1D5DB');

      // Y Axis labels
      const yAxis = g.append('g')
        .call(d3.axisLeft(yScale).tickSize(0));

      yAxis.selectAll('text')
        .attr('fill', '#1F2937')
        .attr('font-size', '12px')
        .attr('font-weight', '600')
        .attr('dx', '-8px')
        .text((d: any) => {
          const item = processedItems.find(i => i.candidate === d);
          const shortName = d.length > 20 ? d.slice(0, 18) + '...' : d;
          return `${shortName} (${item?.party || ''})`;
        });

      yAxis.select('.domain').remove();

      // Bars Group
      const barsGroup = g.selectAll<SVGGElement, PollDataItem>('.bar-group')
        .data(processedItems)
        .enter()
        .append('g')
        .attr('class', 'bar-group')
        .style('cursor', 'pointer')
        .on('mouseenter', (event: MouseEvent, d: PollDataItem) => {
          d3.select(event.currentTarget as SVGGElement).select('.main-bar')
            .transition().duration(150)
            .attr('opacity', 1)
            .attr('filter', 'drop-shadow(0 4px 6px rgba(0,0,0,0.15))');

          tooltip
            .style('opacity', '1')
            .style('left', `${event.pageX + 15}px`)
            .style('top', `${event.pageY - 40}px`)
            .html(`
              <div class="p-2.5 space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <strong class="text-xs font-bold text-gray-900">${d.candidate}</strong>
                  <span class="text-[10px] bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded font-mono font-bold">${d.party}</span>
                </div>
                <div class="text-sm font-extrabold text-indigo-700">${d.percentage}%</div>
                <div class="text-[11px] text-gray-500">Margem: [${(d.percentage - d.marginError).toFixed(1)}% a ${(d.percentage + d.marginError).toFixed(1)}%]</div>
                <div class="text-[11px] text-gray-500">Rejeição: <span class="text-red-600 font-semibold">${d.rejectionRate}%</span></div>
                <div class="text-[10px] text-indigo-600 font-semibold pt-1 border-t border-gray-100">MG: ${d.mgPercentage}% | BR: ${d.nationalPercentage}%</div>
              </div>
            `);
        })
        .on('mousemove', (event: MouseEvent) => {
          tooltip
            .style('left', `${event.pageX + 15}px`)
            .style('top', `${event.pageY - 40}px`);
        })
        .on('mouseleave', (event: MouseEvent, d: PollDataItem) => {
          d3.select(event.currentTarget as SVGGElement).select('.main-bar')
            .transition().duration(150)
            .attr('opacity', focusedCandidate && focusedCandidate !== d.candidate ? 0.4 : 0.9)
            .attr('filter', null);
          tooltip.style('opacity', '0');
        });

      // Gradient definitions
      const defs = svg.append('defs');
      processedItems.forEach((d, idx) => {
        const grad = defs.append('linearGradient')
          .attr('id', `bar-grad-${idx}`)
          .attr('x1', '0%')
          .attr('y1', '0%')
          .attr('x2', '100%')
          .attr('y2', '0%');

        grad.append('stop')
          .attr('offset', '0%')
          .attr('stop-color', d.color)
          .attr('stop-opacity', 0.85);

        grad.append('stop')
          .attr('offset', '100%')
          .attr('stop-color', d.color)
          .attr('stop-opacity', 1);
      });

      // Render Background Track
      barsGroup.append('rect')
        .attr('x', 0)
        .attr('y', (d: PollDataItem) => yScale(d.candidate) || 0)
        .attr('width', innerWidth)
        .attr('height', yScale.bandwidth())
        .attr('fill', '#F3F4F6')
        .attr('rx', 4);

      // Render Foreground Bars (Animated)
      barsGroup.append('rect')
        .attr('class', 'main-bar')
        .attr('x', 0)
        .attr('y', (d: PollDataItem) => yScale(d.candidate) || 0)
        .attr('height', yScale.bandwidth())
        .attr('fill', (d: PollDataItem, idx: number) => `url(#bar-grad-${idx})`)
        .attr('rx', 4)
        .attr('opacity', (d: PollDataItem) => (focusedCandidate && focusedCandidate !== d.candidate ? 0.35 : 0.9))
        .attr('width', 0)
        .transition()
        .duration(700)
        .ease(d3.easeCubicOut)
        .attr('width', (d: PollDataItem) => xScale(d.percentage));

      // Error Bars Whiskers (if enabled)
      if (showErrorMargins) {
        const whiskersGroup = barsGroup.append('g').attr('class', 'whisker-group');

        // Horizontal error span line
        whiskersGroup.append('line')
          .attr('y1', (d: PollDataItem) => (yScale(d.candidate) || 0) + yScale.bandwidth() / 2)
          .attr('y2', (d: PollDataItem) => (yScale(d.candidate) || 0) + yScale.bandwidth() / 2)
          .attr('x1', (d: PollDataItem) => xScale(d.percentage))
          .attr('x2', (d: PollDataItem) => xScale(d.percentage))
          .attr('stroke', '#1F2937')
          .attr('stroke-width', 1.5)
          .attr('stroke-opacity', 0.8)
          .transition()
          .duration(700)
          .delay(200)
          .attr('x1', (d: PollDataItem) => xScale(Math.max(0, d.percentage - d.marginError)))
          .attr('x2', (d: PollDataItem) => xScale(d.percentage + d.marginError));

        // Left cap
        whiskersGroup.append('line')
          .attr('x1', (d: PollDataItem) => xScale(Math.max(0, d.percentage - d.marginError)))
          .attr('x2', (d: PollDataItem) => xScale(Math.max(0, d.percentage - d.marginError)))
          .attr('y1', (d: PollDataItem) => (yScale(d.candidate) || 0) + yScale.bandwidth() / 2 - 4)
          .attr('y2', (d: PollDataItem) => (yScale(d.candidate) || 0) + yScale.bandwidth() / 2 + 4)
          .attr('stroke', '#1F2937')
          .attr('stroke-width', 1.5)
          .attr('opacity', 0)
          .transition()
          .duration(500)
          .delay(400)
          .attr('opacity', 0.8);

        // Right cap
        whiskersGroup.append('line')
          .attr('x1', (d: PollDataItem) => xScale(d.percentage + d.marginError))
          .attr('x2', (d: PollDataItem) => xScale(d.percentage + d.marginError))
          .attr('y1', (d: PollDataItem) => (yScale(d.candidate) || 0) + yScale.bandwidth() / 2 - 4)
          .attr('y2', (d: PollDataItem) => (yScale(d.candidate) || 0) + yScale.bandwidth() / 2 + 4)
          .attr('stroke', '#1F2937')
          .attr('stroke-width', 1.5)
          .attr('opacity', 0)
          .transition()
          .duration(500)
          .delay(400)
          .attr('opacity', 0.8);
      }

      // Percentage Labels
      barsGroup.append('text')
        .attr('y', (d: PollDataItem) => (yScale(d.candidate) || 0) + yScale.bandwidth() / 2 + 4)
        .attr('x', (d: PollDataItem) => xScale(d.percentage) + (showErrorMargins ? xScale(d.marginError) + 12 : 8))
        .attr('fill', '#111827')
        .attr('font-size', '12px')
        .attr('font-weight', '700')
        .attr('font-family', 'sans-serif')
        .text((d: PollDataItem) => `${d.percentage.toFixed(1)}%`)
        .attr('opacity', 0)
        .transition()
        .duration(600)
        .delay(300)
        .attr('opacity', 1);
    }

    // ==========================================
    // 2. MODE: HISTORICAL TREND (Multi-line + Area)
    // ==========================================
    else if (chartMode === 'trend') {
      const margin = { top: 30, right: 120, bottom: 40, left: 50 };
      const innerWidth = width - margin.left - margin.right;
      const innerHeight = height - margin.top - margin.bottom;

      const g = svg
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      const xScale = d3.scalePoint()
        .domain(HISTORIC_DATES)
        .range([0, innerWidth])
        .padding(0.1);

      // Find max percentage in history
      const allHistoryVals: number[] = [];
      processedItems.forEach(i => allHistoryVals.push(...i.historic));
      const maxY = Math.ceil((d3.max(allHistoryVals) || 45) / 5) * 5;

      const yScale = d3.scaleLinear()
        .domain([0, maxY])
        .range([innerHeight, 0]);

      // Grid
      g.append('g')
        .attr('class', 'grid')
        .call(
          d3.axisLeft(yScale)
            .ticks(5)
            .tickSize(-innerWidth)
            .tickFormat(() => '')
        )
        .selectAll('line')
        .attr('stroke', '#E5E7EB')
        .attr('stroke-dasharray', '3,3');

      g.select('.grid .domain').remove();

      // Axes
      const xAxis = g.append('g')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(d3.axisBottom(xScale).tickSize(6));

      xAxis.selectAll('text')
        .attr('fill', '#4B5563')
        .attr('font-size', '11px')
        .attr('font-weight', '600');

      const yAxis = g.append('g')
        .call(d3.axisLeft(yScale).ticks(5).tickFormat(d => `${d}%`));

      yAxis.selectAll('text')
        .attr('fill', '#6B7280')
        .attr('font-size', '11px');

      // Line & Area generators
      const lineGen = d3.line<{ date: string; val: number }>()
        .x(d => xScale(d.date) || 0)
        .y(d => yScale(d.val))
        .curve(d3.curveMonotoneX);

      const areaGen = d3.area<{ date: string; val: number }>()
        .x(d => xScale(d.date) || 0)
        .y0(innerHeight)
        .y1(d => yScale(d.val))
        .curve(d3.curveMonotoneX);

      // Render lines for each candidate
      processedItems.forEach((cand, idx) => {
        const isCandidateFocused = !focusedCandidate || focusedCandidate === cand.candidate;
        const lineData = HISTORIC_DATES.map((date, dIdx) => ({
          date,
          val: cand.historic[dIdx] || cand.percentage
        }));

        // Area under curve for top 2 candidates
        if (idx < 2 && isCandidateFocused) {
          g.append('path')
            .datum(lineData)
            .attr('d', areaGen)
            .attr('fill', cand.color)
            .attr('opacity', 0.07);
        }

        // Line Path
        const path = g.append('path')
          .datum(lineData)
          .attr('fill', 'none')
          .attr('stroke', cand.color)
          .attr('stroke-width', isCandidateFocused ? (idx < 2 ? 3.5 : 2.5) : 1)
          .attr('opacity', isCandidateFocused ? 1 : 0.2)
          .attr('d', lineGen);

        // Animated draw effect
        const totalLength = path.node()?.getTotalLength() || 500;
        path
          .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
          .attr('stroke-dashoffset', totalLength)
          .transition()
          .duration(1000)
          .ease(d3.easeCubicOut)
          .attr('stroke-dashoffset', 0);

        // Points (Circles)
        lineData.forEach((point) => {
          g.append('circle')
            .attr('cx', xScale(point.date) || 0)
            .attr('cy', yScale(point.val))
            .attr('r', isCandidateFocused ? 4 : 2)
            .attr('fill', '#FFFFFF')
            .attr('stroke', cand.color)
            .attr('stroke-width', 2.5)
            .attr('opacity', isCandidateFocused ? 1 : 0.2)
            .style('cursor', 'pointer')
            .on('mouseenter', (event: MouseEvent) => {
              tooltip
                .style('opacity', '1')
                .style('left', `${event.pageX + 15}px`)
                .style('top', `${event.pageY - 40}px`)
                .html(`
                  <div class="p-2 space-y-0.5">
                    <div class="text-[11px] font-bold text-gray-900">${cand.candidate} (${cand.party})</div>
                    <div class="text-xs text-indigo-700 font-extrabold">${point.date}: ${point.val}%</div>
                  </div>
                `);
            })
            .on('mouseleave', () => {
              tooltip.style('opacity', '0');
            });
        });

        // End Label
        const lastPoint = lineData[lineData.length - 1];
        g.append('text')
          .attr('x', (xScale(lastPoint.date) || 0) + 8)
          .attr('y', yScale(lastPoint.val) + 4)
          .attr('fill', cand.color)
          .attr('font-size', '11px')
          .attr('font-weight', '700')
          .attr('opacity', isCandidateFocused ? 1 : 0.2)
          .text(`${cand.candidate.split(' ')[0]} (${lastPoint.val}%)`);
      });
    }

    // ==========================================
    // 3. MODE: DONUT CHART (Distribution)
    // ==========================================
    else if (chartMode === 'donut') {
      const radius = Math.min(width, height) / 2 - 30;
      const innerRadius = radius * 0.58;

      const g = svg
        .append('g')
        .attr('transform', `translate(${width / 2},${height / 2})`);

      const pie = d3.pie<PollDataItem>()
        .value(d => d.percentage)
        .sort(null)
        .padAngle(0.02);

      const arc = d3.arc<d3.PieArcDatum<PollDataItem>>()
        .innerRadius(innerRadius)
        .outerRadius(radius)
        .cornerRadius(4);

      const arcHover = d3.arc<d3.PieArcDatum<PollDataItem>>()
        .innerRadius(innerRadius)
        .outerRadius(radius + 8)
        .cornerRadius(6);

      const arcs = g.selectAll('.arc')
        .data(pie(processedItems))
        .enter()
        .append('g')
        .attr('class', 'arc')
        .style('cursor', 'pointer')
        .on('mouseenter', (event: MouseEvent, d: d3.PieArcDatum<PollDataItem>) => {
          d3.select(event.currentTarget as SVGGElement).select('path')
            .transition().duration(200)
            .attr('d', arcHover as any)
            .attr('filter', 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))');

          centerNumber.text(`${d.data.percentage}%`);
          centerLabel.text(d.data.candidate.split(' ')[0]);

          tooltip
            .style('opacity', '1')
            .style('left', `${event.pageX + 15}px`)
            .style('top', `${event.pageY - 40}px`)
            .html(`
              <div class="p-2 space-y-1">
                <div class="text-xs font-bold text-gray-900">${d.data.candidate}</div>
                <div class="text-xs text-indigo-700 font-extrabold">${d.data.percentage}% das intenções</div>
                <div class="text-[11px] text-gray-500">Partido: ${d.data.party}</div>
              </div>
            `);
        })
        .on('mouseleave', (event: MouseEvent) => {
          d3.select(event.currentTarget as SVGGElement).select('path')
            .transition().duration(200)
            .attr('d', arc as any)
            .attr('filter', null);

          centerNumber.text(`${leader?.percentage || 0}%`);
          centerLabel.text(`Líder (${leader?.candidate.split(' ')[0] || ''})`);
          tooltip.style('opacity', '0');
        });

      // Pie Slices
      arcs.append('path')
        .attr('fill', d => d.data.color)
        .attr('opacity', 0.9)
        .transition()
        .duration(800)
        .attrTween('d', function(d) {
          const i = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
          return function(t) {
            return arc(i(t)) || '';
          };
        });

      // Center text
      const centerNumber = g.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '0.1em')
        .attr('fill', '#111827')
        .attr('font-size', '24px')
        .attr('font-weight', '800')
        .text(`${leader?.percentage || 0}%`);

      const centerLabel = g.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '1.7em')
        .attr('fill', '#6B7280')
        .attr('font-size', '11px')
        .attr('font-weight', '600')
        .text(`Líder (${leader?.candidate.split(' ')[0] || ''})`);
    }

    // ==========================================
    // 4. MODE: MINAS GERAIS VS BRASIL (Grouped)
    // ==========================================
    else if (chartMode === 'mg_vs_br') {
      const margin = { top: 30, right: 30, bottom: 60, left: 50 };
      const innerWidth = width - margin.left - margin.right;
      const innerHeight = height - margin.top - margin.bottom;

      const g = svg
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      const top5 = processedItems.slice(0, 5);

      const x0 = d3.scaleBand()
        .domain(top5.map(d => d.candidate))
        .rangeRound([0, innerWidth])
        .paddingInner(0.2);

      const x1 = d3.scaleBand()
        .domain(['Minas Gerais', 'Brasil'])
        .rangeRound([0, x0.bandwidth()])
        .padding(0.08);

      const maxVal = d3.max(top5, (d: PollDataItem) => Math.max(d.mgPercentage, d.nationalPercentage)) || 45;
      const yScale = d3.scaleLinear()
        .domain([0, Math.ceil(maxVal / 5) * 5])
        .range([innerHeight, 0]);

      // Grid
      g.append('g')
        .attr('class', 'grid')
        .call(
          d3.axisLeft(yScale)
            .ticks(5)
            .tickSize(-innerWidth)
            .tickFormat(() => '')
        )
        .selectAll('line')
        .attr('stroke', '#E5E7EB')
        .attr('stroke-dasharray', '3,3');
      g.select('.grid .domain').remove();

      // X Axis
      const xAxis = g.append('g')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(d3.axisBottom(x0).tickFormat((d: any) => {
          const item = processedItems.find(i => i.candidate === d);
          return `${d.split(' ')[0]} (${item?.party || ''})`;
        }));

      xAxis.selectAll('text')
        .attr('fill', '#1F2937')
        .attr('font-size', '11px')
        .attr('font-weight', '600')
        .attr('dy', '1em');

      // Y Axis
      const yAxis = g.append('g')
        .call(d3.axisLeft(yScale).ticks(5).tickFormat(d => `${d}%`));
      yAxis.selectAll('text').attr('fill', '#6B7280').attr('font-size', '11px');

      // Groups
      const candidateGroups = g.selectAll<SVGGElement, PollDataItem>('.cand-group')
        .data(top5)
        .enter()
        .append('g')
        .attr('class', 'cand-group')
        .attr('transform', (d: PollDataItem) => `translate(${x0(d.candidate)},0)`);

      // MG Bar
      candidateGroups.append('rect')
        .attr('x', x1('Minas Gerais') || 0)
        .attr('width', x1.bandwidth())
        .attr('y', innerHeight)
        .attr('height', 0)
        .attr('fill', '#4F46E5') // Indigo for MG
        .attr('rx', 3)
        .transition()
        .duration(700)
        .attr('y', (d: PollDataItem) => yScale(d.mgPercentage))
        .attr('height', (d: PollDataItem) => innerHeight - yScale(d.mgPercentage));

      // MG Value label
      candidateGroups.append('text')
        .attr('x', (x1('Minas Gerais') || 0) + x1.bandwidth() / 2)
        .attr('y', (d: PollDataItem) => yScale(d.mgPercentage) - 5)
        .attr('text-anchor', 'middle')
        .attr('fill', '#4F46E5')
        .attr('font-size', '10px')
        .attr('font-weight', '700')
        .text((d: PollDataItem) => `${d.mgPercentage}%`);

      // BR Bar
      candidateGroups.append('rect')
        .attr('x', x1('Brasil') || 0)
        .attr('width', x1.bandwidth())
        .attr('y', innerHeight)
        .attr('height', 0)
        .attr('fill', '#059669') // Emerald for National
        .attr('rx', 3)
        .transition()
        .duration(700)
        .delay(150)
        .attr('y', (d: PollDataItem) => yScale(d.nationalPercentage))
        .attr('height', (d: PollDataItem) => innerHeight - yScale(d.nationalPercentage));

      // BR Value label
      candidateGroups.append('text')
        .attr('x', (x1('Brasil') || 0) + x1.bandwidth() / 2)
        .attr('y', (d: PollDataItem) => yScale(d.nationalPercentage) - 5)
        .attr('text-anchor', 'middle')
        .attr('fill', '#059669')
        .attr('font-size', '10px')
        .attr('font-weight', '700')
        .text((d: PollDataItem) => `${d.nationalPercentage}%`);
    }

  }, [chartMode, processedItems, showErrorMargins, focusedCandidate, currentScenario, leader]);

  // AI Prompt Trigger
  const handleAIAnalysisClick = () => {
    if (!onGenerateAIAnalysis) return;
    const summary = processedItems.map(i => `${i.candidate} (${i.party}): ${i.percentage}%`).join(', ');
    const context = `Pesquisa ${currentScenario.institute} - ${currentScenario.title} (${currentScenario.date}). Líder: ${leader?.candidate} com ${leader?.percentage}%, seguido por ${runnerUp?.candidate} com ${runnerUp?.percentage}%. Margem de erro ${currentScenario.marginErrorStr}. Detalhamento: ${summary}`;
    onGenerateAIAnalysis(currentScenario.title, context);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-6">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900 flex items-center space-x-2">
                <span>Intenções de Voto • Eleições 2026</span>
                <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-0.5 rounded-full font-bold">D3.js Engine</span>
              </h2>
              <p className="text-xs text-gray-500">
                Visualizador dinâmico com cálculo de margens de erro, séries temporais e comparativo MG vs Brasil.
              </p>
            </div>
          </div>
        </div>

        {/* AI Action & Export */}
        <div className="flex items-center gap-2">
          {onGenerateAIAnalysis && (
            <button
              onClick={handleAIAnalysisClick}
              className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>Gerar Análise IA da Pesquisa</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-3.5 bg-gradient-to-br from-indigo-50/60 to-purple-50/60 rounded-xl border border-indigo-100 space-y-1">
          <span className="text-[11px] font-semibold text-indigo-700 uppercase tracking-wider block">Líder Atual</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg sm:text-xl font-extrabold text-gray-900">{leader?.percentage}%</span>
            <span className="text-xs font-bold text-indigo-600 truncate">{leader?.candidate.split(' ')[0]}</span>
          </div>
          <span className="text-[10px] text-gray-500 block truncate">{leader?.party} • Margem {currentScenario.marginErrorStr}</span>
        </div>

        <div className="p-3.5 bg-gradient-to-br from-blue-50/60 to-sky-50/60 rounded-xl border border-blue-100 space-y-1">
          <span className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider block">Vantagem do Líder</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg sm:text-xl font-extrabold text-blue-900">+{leaderLead} p.p.</span>
          </div>
          <span className="text-[10px] text-gray-500 block truncate">Sobre {runnerUp?.candidate.split(' ')[0]} ({runnerUp?.percentage}%)</span>
        </div>

        <div className="p-3.5 bg-gradient-to-br from-amber-50/60 to-orange-50/60 rounded-xl border border-amber-100 space-y-1">
          <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider block">Amostra & Margem</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg sm:text-xl font-extrabold text-gray-900">{currentScenario.sampleSize.toLocaleString('pt-BR')}</span>
            <span className="text-xs text-gray-500 font-medium">eleitores</span>
          </div>
          <span className="text-[10px] text-gray-500 block">Margem: {currentScenario.marginErrorStr} (95% conf.)</span>
        </div>

        <div className="p-3.5 bg-gradient-to-br from-emerald-50/60 to-teal-50/60 rounded-xl border border-emerald-100 space-y-1">
          <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block">Instituto & Data</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-sm sm:text-base font-extrabold text-gray-900 truncate">{currentScenario.institute.split('/')[0]}</span>
          </div>
          <span className="text-[10px] text-gray-500 block">{currentScenario.date}</span>
        </div>
      </div>

      {/* Controls Bar: Scenario Switcher + D3 View Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-gray-50 p-3 rounded-xl border border-gray-200">
        {/* Scenarios */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 lg:pb-0">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider shrink-0 flex items-center space-x-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Cenário:</span>
          </span>
          {DEFAULT_SCENARIOS.map(scen => (
            <button
              key={scen.id}
              onClick={() => setSelectedScenarioId(scen.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedScenarioId === scen.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {scen.title.split('(')[0]}
            </button>
          ))}
        </div>

        {/* View Modes */}
        <div className="flex items-center space-x-1.5 bg-white p-1 rounded-lg border border-gray-200 self-start lg:self-auto shrink-0">
          <button
            onClick={() => setChartMode('bar')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer ${
              chartMode === 'bar' ? 'bg-indigo-100 text-indigo-800' : 'text-gray-600 hover:text-gray-900'
            }`}
            title="Gráfico de Barras com Margem de Erro"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Barras</span>
          </button>

          <button
            onClick={() => setChartMode('trend')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer ${
              chartMode === 'trend' ? 'bg-indigo-100 text-indigo-800' : 'text-gray-600 hover:text-gray-900'
            }`}
            title="Evolução Temporal 2025/2026"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Evolução</span>
          </button>

          <button
            onClick={() => setChartMode('donut')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer ${
              chartMode === 'donut' ? 'bg-indigo-100 text-indigo-800' : 'text-gray-600 hover:text-gray-900'
            }`}
            title="Distribuição e Proporções"
          >
            <PieChart className="w-3.5 h-3.5" />
            <span>Rosca</span>
          </button>

          <button
            onClick={() => setChartMode('mg_vs_br')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer ${
              chartMode === 'mg_vs_br' ? 'bg-indigo-100 text-indigo-800' : 'text-gray-600 hover:text-gray-900'
            }`}
            title="Comparativo Minas Gerais vs Brasil"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>MG vs BR</span>
          </button>
        </div>
      </div>

      {/* Secondary Toggles (Error Margins, Sort, Legend) */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600">
        <div className="flex items-center space-x-4">
          {chartMode === 'bar' && (
            <label className="flex items-center space-x-1.5 cursor-pointer font-medium select-none">
              <input
                type="checkbox"
                checked={showErrorMargins}
                onChange={e => setShowErrorMargins(e.target.checked)}
                className="w-3.5 h-3.5 text-indigo-600 rounded focus:ring-indigo-500"
              />
              <span>Exibir Margens de Erro (Intervalo de Confiança)</span>
            </label>
          )}

          {chartMode === 'bar' && (
            <div className="flex items-center space-x-1.5">
              <span className="font-semibold text-gray-500">Ordenar por:</span>
              <button
                onClick={() => setSortBy(sortBy === 'percentage' ? 'alphabetical' : 'percentage')}
                className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded font-semibold transition-colors cursor-pointer"
              >
                {sortBy === 'percentage' ? 'Maior %' : 'Ordem Alfabética'}
              </button>
            </div>
          )}
        </div>

        {chartMode === 'mg_vs_br' && (
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1">
              <span className="w-3 h-3 rounded-full bg-[#4F46E5]"></span>
              <strong className="text-gray-900">Minas Gerais</strong>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-3 h-3 rounded-full bg-[#059669]"></span>
              <strong className="text-gray-900">Média Brasil</strong>
            </span>
          </div>
        )}
      </div>

      {/* D3 Canvas Container */}
      <div ref={containerRef} className="relative w-full overflow-hidden bg-white rounded-xl border border-gray-100 p-2 sm:p-4">
        <svg ref={svgRef} className="w-full"></svg>

        {/* Floating Tooltip Element */}
        <div
          ref={tooltipRef}
          className="absolute z-50 pointer-events-none bg-white/95 backdrop-blur-md rounded-xl shadow-xl border border-gray-200 text-gray-900 transition-opacity duration-150 opacity-0"
          style={{ width: 'max-content', maxWidth: '240px' }}
        ></div>
      </div>

      {/* Candidate Focus Selector Buttons (Pills) */}
      <div className="pt-2 border-t border-gray-100 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center space-x-1">
            <Users className="w-3 h-3" />
            <span>Destacar Trajetória de Candidato no Gráfico:</span>
          </span>
          {focusedCandidate && (
            <button
              onClick={() => setFocusedCandidate(null)}
              className="text-[11px] text-indigo-600 font-bold hover:underline cursor-pointer"
            >
              Limpar foco
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {processedItems.map(item => (
            <button
              key={item.candidate}
              onClick={() => setFocusedCandidate(focusedCandidate === item.candidate ? null : item.candidate)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                focusedCandidate === item.candidate
                  ? 'ring-2 ring-indigo-500 shadow-xs'
                  : 'hover:bg-gray-100 opacity-90'
              }`}
              style={{
                backgroundColor: focusedCandidate === item.candidate ? item.color : '#F3F4F6',
                color: focusedCandidate === item.candidate ? '#FFFFFF' : '#374151'
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: focusedCandidate === item.candidate ? '#FFFFFF' : item.color }}
              ></span>
              <span>{item.candidate.split(' ')[0]}</span>
              <span className="text-[10px] opacity-75">({item.percentage}%)</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
