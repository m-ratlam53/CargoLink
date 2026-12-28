import React from 'react';
import { statusBadgeClass, statusLabel } from '../utils/cargoDisplay';

const StatusBadge = ({ status }) => (
  <span className={`inline-block shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(status)}`}>
    {statusLabel(status)}
  </span>
);

export default StatusBadge;
