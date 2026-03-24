import React from 'react';
import './Info.css';

function Info({ BPS, Designation, Branch, Email, ContactNumber, image }) {
  const rows = [
    { label: 'BPS', value: `BPS-${BPS ?? 'N/A'}` },
    { label: 'Designation', value: Designation || 'Not provided' },
    { label: 'Branch', value: Branch || 'Not provided' },
    { label: 'Contact Number', value: ContactNumber || 'Not provided' },
    { label: 'Email', value: Email || 'Not provided' },
    { label: 'Date of Joining', value: '12-4-2002' },
    { label: 'Date of Retirement', value: '12-4-20056' }
  ];

  return (
    <article className="info-card">
      <div className="info-card__body">
        <div className="info-card__imageWrap">
          <img src={image} alt="member" className="info-card__image" />
        </div>

        <div className="info-card__details">
          {rows.map((row) => (
            <div key={row.label} className="info-card__row">
              <span className="info-card__label">{row.label}</span>
              <span className="info-card__value">{row.value}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

export default Info;
