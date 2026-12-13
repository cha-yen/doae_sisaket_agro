import React, { useMemo, memo } from 'react';
import { CROP_META, GROUP_COLORS, GROUP_ICONS } from '../../../shared/constants/crops';
import TrendChartCard from './TrendChartCard';
import OverviewChartsGrid from './OverviewChartsGrid';
import DeepDiveChartCard from './DeepDiveChartCard';
import ComparisonChartCard from './ComparisonChartCard';

export { CROP_META, GROUP_COLORS, GROUP_ICONS };

const ChartsSection = memo(function ChartsSection({ data, selectedDistrict, selectedCrop, onSelectCrop, darkMode, isReady = true }) {
  const isAll = selectedDistrict === 'ALL';
  const textColor = darkMode ? '#e2e8f0' : '#1e293b';
  const subTextColor = darkMode ? '#94a3b8' : '#94a3b8';
  const gridLineColor = darkMode ? 'rgba(148,163,184,0.12)' : 'rgba(226,232,240,0.8)';
  const cardCls = darkMode ? 'exec-card-dark text-slate-100 card-lift' : 'exec-card-light text-slate-800 card-lift border border-slate-200/60';

  const importedCrops = useMemo(() => {
    const survey = data?.plantingSurvey;
    if (!survey || typeof survey !== 'object') return [];
    return CROP_META.filter(c => survey[c.name]?.districts && Object.keys(survey[c.name].districts).length > 0);
  }, [data]);

  const { cropTotals, groupTotals } = useMemo(() => {
    if (!data) return { cropTotals: [], groupTotals: {} };
    if (isAll) return { cropTotals: data.cropTotals, groupTotals: data.groupTotals };
    const dObj = data.districts.find(d => d.name === selectedDistrict);
    if (!dObj) return { cropTotals: data.cropTotals, groupTotals: data.groupTotals };
    const cTotals = CROP_META.map(c => {
      const val = dObj.crops[c.name] || { hh: 0, area: 0 };
      return { name: c.name, group: c.group, totalArea: val.area, totalHH: val.hh };
    });
    const gTotals = {};
    cTotals.forEach(c => {
      if (!gTotals[c.group]) gTotals[c.group] = { area: 0, hh: 0 };
      gTotals[c.group].area += c.totalArea;
      gTotals[c.group].hh += c.totalHH;
    });
    return { cropTotals: cTotals, groupTotals: gTotals };
  }, [data, selectedDistrict, isAll]);

  const currentScopeTotals = useMemo(() => {
    if (!cropTotals || cropTotals.length === 0) return { area: 0, hh: 0 };
    const area = cropTotals.reduce((sum, c) => sum + (c.totalArea || 0), 0);
    const hh = cropTotals.reduce((sum, c) => sum + (c.totalHH || 0), 0);
    return { area, hh };
  }, [cropTotals]);

  const displayedCrops = useMemo(() => {
    const active = cropTotals.filter(c => (c.totalArea > 0 || c.totalHH > 0));
    return active.length > 0 ? active : cropTotals;
  }, [cropTotals]);

  return (
    <div className="space-y-6">
      <TrendChartCard
        data={data}
        selectedDistrict={selectedDistrict}
        isAll={isAll}
        cardCls={cardCls}
        textColor={textColor}
        subTextColor={subTextColor}
        gridLineColor={gridLineColor}
        isReady={isReady}
      />
      <OverviewChartsGrid
        displayedCrops={displayedCrops}
        currentScopeTotals={currentScopeTotals}
        groupTotals={groupTotals}
        darkMode={darkMode}
        cardCls={cardCls}
        textColor={textColor}
        subTextColor={subTextColor}
        gridLineColor={gridLineColor}
        isReady={isReady}
      />
      <DeepDiveChartCard
        data={data}
        selectedCrop={selectedCrop}
        onSelectCrop={onSelectCrop}
        darkMode={darkMode}
        cardCls={cardCls}
        textColor={textColor}
        subTextColor={subTextColor}
        gridLineColor={gridLineColor}
        isReady={isReady}
      />
      <ComparisonChartCard
        data={data}
        selectedDistrict={selectedDistrict}
        isAll={isAll}
        importedCrops={importedCrops}
        darkMode={darkMode}
        cardCls={cardCls}
        textColor={textColor}
        subTextColor={subTextColor}
        gridLineColor={gridLineColor}
        isReady={isReady}
      />
    </div>
  );
});

export default ChartsSection;
