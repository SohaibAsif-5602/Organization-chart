import React, { useState } from 'react';

const BPS_SCALE_1 = [
  { BPS: 21, color: "#FF66B2" },
  { BPS: 20, color: '#FF66FF' },
  { BPS: 19, color: '#3399FF' },
  { BPS: 18, color: '#C0C0C0' },
  { BPS: 17, color: '#FFFF44' },
  { BPS: 16, color: '#B2FF44' },
  { BPS: 15, color: '#FFB244' },
  { BPS: 14, color: '#66B2FF' },
  { BPS: 13, color: '#FF6666' },
  { BPS: 12, color: '#66FF66' },
  { BPS: 11, color: '#FFCC66' },

];

const BPS_SCALE_2 = [
  { BPS: 10, color: '#FF99FF' },
  { BPS: 9, color: '#66FFCC' },
  { BPS: 8, color: '#FF9966' },
  { BPS: 7, color: '#99FF99' },
  { BPS: 6, color: '#FF6666' },
  { BPS: 5, color: '#66CCFF' },
  { BPS: 4, color: '#FFCCCC' },
  { BPS: 3, color: '#CCFF66' },
  { BPS: 2, color: '#FFCC99' },
  { BPS: 1, color: '#FF99CC' },
  {BPS:"Other",color:'#FF474C'}
];

const BPSScaleChart = () => {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="bps-panel" style={{ padding: '8px 12px', width: '190px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: collapsed ? 0 : '8px' }}>
        <h4 style={{ margin: 0 }}>BPS SCALE</h4>
        <button
          onClick={() => setCollapsed((c) => !c)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            lineHeight: 1,
            padding: '2px 4px',
            color: '#309e0c',
            fontWeight: 'bold',
          }}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '▼' : '▲'}
        </button>
      </div>
      {!collapsed && (
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ flex: 1 }}>
            <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
              {BPS_SCALE_1.map(({ BPS, color }) => (
                <li key={BPS} style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    backgroundColor: color,
                    borderRadius: '3px',
                    marginRight: '6px',
                    flexShrink: 0,
                  }}></div>
                  BPS {BPS}
                </li>
              ))}
            </ul>
          </div>
          <div style={{ flex: 1 }}>
            <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
              {BPS_SCALE_2.map(({ BPS, color }) => (
                <li key={BPS} style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    backgroundColor: color,
                    borderRadius: '3px',
                    marginRight: '6px',
                    flexShrink: 0,
                  }}></div>
                  BPS {BPS}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default BPSScaleChart;
