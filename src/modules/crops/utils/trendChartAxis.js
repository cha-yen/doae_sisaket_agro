const MAX_VISIBLE_MONTH_LABELS = 6;
const TARGET_AXIS_INSET = 0.03;
const AXIS_PADDING_STEP = 0.125;

export function createTrendXAxis(labels, positions, textColor, labelMargin = 18) {
  const xPositions = Array.isArray(positions) && positions.length === labels.length
    ? positions
    : labels.map((_, index) => index);
  const firstPosition = xPositions[0] ?? 0;
  const lastPosition = xPositions[xPositions.length - 1] ?? firstPosition;
  const span = Math.max(0, lastPosition - firstPosition);
  const desiredPadding = span * TARGET_AXIS_INSET / (1 - 2 * TARGET_AXIS_INSET);
  const interval = span <= 24 ? AXIS_PADDING_STEP : 1;
  const padding = span <= 24
    ? Math.max(AXIS_PADDING_STEP, Math.ceil(desiredPadding / AXIS_PADDING_STEP) * AXIS_PADDING_STEP)
    : Math.max(1, Math.ceil(desiredPadding));
  const shortMonthMap = {
    'มกราคม': 'ม.ค.', 'กุมภาพันธ์': 'ก.พ.', 'มีนาคม': 'มี.ค.', 'เมษายน': 'เม.ย.',
    'พฤษภาคม': 'พ.ค.', 'มิถุนายน': 'มิ.ย.', 'กรกฎาคม': 'ก.ค.', 'สิงหาคม': 'ส.ค.',
    'กันยายน': 'ก.ย.', 'ตุลาคม': 'ต.ค.', 'พฤศจิกายน': 'พ.ย.', 'ธันวาคม': 'ธ.ค.'
  };
  const visibleMonthIndices = labels.length <= MAX_VISIBLE_MONTH_LABELS
    ? new Set(labels.map((_, index) => index))
    : new Set(Array.from({ length: MAX_VISIBLE_MONTH_LABELS }, (_, index) => (
      Math.round(index * (labels.length - 1) / (MAX_VISIBLE_MONTH_LABELS - 1))
    )));
  const labelIndicesByPosition = new Map(xPositions.map((position, index) => [position, index]));
  const formatMonthLabel = value => {
    const position = Math.round(value);
    if (Math.abs(value - position) > 0.000001) return '';
    const index = labelIndicesByPosition.get(position);
    if (index === undefined || !visibleMonthIndices.has(index)) return '';
    const raw = labels[index];
    const [month, year] = String(raw).split(/\s+/);
    return `${shortMonthMap[month] || month} ${year ? year.slice(-2) : ''}`.trim();
  };
  const min = firstPosition - padding;
  const max = lastPosition + padding;

  return [
    {
      type: 'value',
      min,
      max,
      interval,
      splitLine: { show: false },
      axisLabel: {
        hideOverlap: false,
        rotate: 0,
        color: textColor,
        fontFamily: "'Noto Sans Thai', sans-serif",
        fontWeight: 700,
        margin: labelMargin,
        formatter: formatMonthLabel
      },
      axisLine: { show: false },
      axisTick: { show: false }
    },
    {
      type: 'value',
      min,
      max,
      interval,
      show: false,
      axisPointer: { show: false }
    }
  ];
}
